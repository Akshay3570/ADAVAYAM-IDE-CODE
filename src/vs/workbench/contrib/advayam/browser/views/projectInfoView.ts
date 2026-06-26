/*---------------------------------------------------------------------------------------------
 *  Advayam Right Sidebar Views (Project Info, Quick Actions, Recent Projects)
 *--------------------------------------------------------------------------------------------*/

import { ViewPane } from '../../../../browser/parts/views/viewPane.js';
import { IViewletViewOptions } from '../../../../browser/parts/views/viewsViewlet.js';
import { IInstantiationService } from '../../../../../platform/instantiation/common/instantiation.js';
import { IThemeService } from '../../../../../platform/theme/common/themeService.js';
import { IKeybindingService } from '../../../../../platform/keybinding/common/keybinding.js';
import { IContextMenuService } from '../../../../../platform/contextview/browser/contextView.js';
import { IConfigurationService } from '../../../../../platform/configuration/common/configuration.js';
import { IContextKeyService } from '../../../../../platform/contextkey/common/contextkey.js';
import { IViewDescriptorService } from '../../../../common/views.js';
import { IOpenerService } from '../../../../../platform/opener/common/opener.js';
import { IHoverService } from '../../../../../platform/hover/browser/hover.js';
import { IWorkspaceContextService } from '../../../../../platform/workspace/common/workspace.js';
import { ILabelService } from '../../../../../platform/label/common/label.js';
import { IFileDialogService } from '../../../../../platform/dialogs/common/dialogs.js';
import { IWorkspacesService, isRecentWorkspace } from '../../../../../platform/workspaces/common/workspaces.js';
import { IHostService } from '../../../../services/host/browser/host.js';
import { IFileService } from '../../../../../platform/files/common/files.js';
import { IQuickInputService } from '../../../../../platform/quickinput/common/quickInput.js';
import { INotificationService } from '../../../../../platform/notification/common/notification.js';
import { URI } from '../../../../../base/common/uri.js';
import { VSBuffer } from '../../../../../base/common/buffer.js';
import { joinPath } from '../../../../../base/common/resources.js';
import { append, $ } from '../../../../../base/browser/dom.js';
import { createPlatformIOIni } from '../advayamBoards.js';

// 1. Project Info View Pane
export class ProjectInfoView extends ViewPane {
    static readonly ID = 'advayam.projectInfoView';
    static readonly TITLE = 'Project Info';

    private containerEl!: HTMLElement;

    constructor(
        options: IViewletViewOptions,
        @IThemeService themeService: IThemeService,
        @IViewDescriptorService viewDescriptorService: IViewDescriptorService,
        @IInstantiationService instantiationService: IInstantiationService,
        @IKeybindingService keybindingService: IKeybindingService,
        @IContextMenuService contextMenuService: IContextMenuService,
        @IConfigurationService configurationService: IConfigurationService,
        @IContextKeyService contextKeyService: IContextKeyService,
        @IOpenerService openerService: IOpenerService,
        @IHoverService hoverService: IHoverService,
        @IWorkspaceContextService private readonly workspaceContextService: IWorkspaceContextService,
        @IFileService private readonly fileService: IFileService
    ) {
        super(options, keybindingService, contextMenuService, configurationService, contextKeyService, viewDescriptorService, instantiationService, openerService, themeService, hoverService);

        this._register(this.workspaceContextService.onDidChangeWorkspaceFolders(() => this.updateUI()));
        this._register(this.workspaceContextService.onDidChangeWorkbenchState(() => this.updateUI()));
        this._register(this.fileService.onDidFilesChange(e => {
            const workspace = this.workspaceContextService.getWorkspace();
            if (workspace.folders.length > 0) {
                const folder = workspace.folders[0];
                const advayamIniUri = joinPath(folder.uri, 'advayam.ini');
                if (e.contains(advayamIniUri)) {
                    this.updateUI();
                }
            }
        }));
    }

    protected override renderBody(container: HTMLElement): void {
        super.renderBody(container);

        this.containerEl = append(container, $('.project-info-pane'));
        this.updateUI();
    }

    private async updateUI(): Promise<void> {
        if (!this.containerEl) {
            return;
        }

        const workspace = this.workspaceContextService.getWorkspace();
        const hasWorkspace = workspace.folders.length > 0;

        if (!hasWorkspace) {
            this.containerEl.textContent = '';
            const emptyEl = append(this.containerEl, $('.project-info-empty'));
            emptyEl.innerText = 'No Open Project';
            return;
        }

        const folder = workspace.folders[0];
        const advayamIniUri = joinPath(folder.uri, 'advayam.ini');

        try {
            if (await this.fileService.exists(advayamIniUri)) {
                const fileContent = await this.fileService.readFile(advayamIniUri);
                const contentStr = fileContent.value.toString();
                const records = this.parseIni(contentStr);

                this.containerEl.textContent = '';
                for (const [key, val] of Object.entries(records)) {
                    const item = append(this.containerEl, $('.project-info-item'));
                    const label = append(item, $('.project-info-label'));
                    label.innerText = key.replace(/_/g, ' ').toUpperCase();
                    
                    const valEl = append(item, $('.project-info-val'));
                    valEl.innerText = val;
                }
            } else {
                this.containerEl.textContent = '';
                const emptyEl = append(this.containerEl, $('.project-info-empty'));
                emptyEl.innerText = 'advayam.ini not found';
            }
        } catch (e) {
            this.containerEl.textContent = '';
            const errorEl = append(this.containerEl, $('.project-info-empty'));
            errorEl.innerText = 'Error loading project info';
        }
    }

    private parseIni(content: string): Record<string, string> {
        const result: Record<string, string> = {};
        const lines = content.split(/\r?\n/);
        for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith(';') || trimmed.startsWith('#') || trimmed.startsWith('[')) {
                continue;
            }
            const idx = trimmed.indexOf('=');
            if (idx !== -1) {
                const key = trimmed.substring(0, idx).trim();
                const val = trimmed.substring(idx + 1).trim();
                if (key) {
                    result[key] = val;
                }
            }
        }
        return result;
    }
}

// 2. Quick Actions View Pane
export class QuickActionsView extends ViewPane {
    static readonly ID = 'advayam.quickActionsView';
    static readonly TITLE = 'Quick Actions';

    constructor(
        options: IViewletViewOptions,
        @IThemeService themeService: IThemeService,
        @IViewDescriptorService viewDescriptorService: IViewDescriptorService,
        @IInstantiationService instantiationService: IInstantiationService,
        @IKeybindingService keybindingService: IKeybindingService,
        @IContextMenuService contextMenuService: IContextMenuService,
        @IConfigurationService configurationService: IConfigurationService,
        @IContextKeyService contextKeyService: IContextKeyService,
        @IOpenerService openerService: IOpenerService,
        @IHoverService hoverService: IHoverService,
        @IFileDialogService private readonly fileDialogService: IFileDialogService,
        @IHostService private readonly hostService: IHostService,
        @IFileService private readonly fileService: IFileService,
        @IQuickInputService private readonly quickInputService: IQuickInputService,
        @INotificationService private readonly notificationService: INotificationService
    ) {
        super(options, keybindingService, contextMenuService, configurationService, contextKeyService, viewDescriptorService, instantiationService, openerService, themeService, hoverService);
    }

    protected override renderBody(container: HTMLElement): void {
        super.renderBody(container);

        const pane = append(container, $('.quick-actions-pane'));

        const actions = [
            { label: '➕ New Project', click: () => this.createNewProject() },
            { label: '📁 Open Project', click: () => this.openProject() },
            { label: '📖 Examples', click: () => this.openExample() },
            { label: '🕮 Documentation', click: () => this.openerService.open(URI.parse('https://docs.advayam.org')) }
        ];

        for (const act of actions) {
            const btn = append(pane, $('.quick-action-btn'));
            btn.innerText = act.label;
            btn.addEventListener('click', act.click);
        }
    }

    private async openProject(): Promise<void> {
        const selected = await this.fileDialogService.showOpenDialog({
            openLabel: 'Open Project',
            canSelectFiles: false,
            canSelectFolders: true,
            canSelectMany: false,
            title: 'Open Advayam Project Folder'
        });
        if (selected && selected.length > 0) {
            await this.hostService.openWindow([{ folderUri: selected[0] }], { forceReuseWindow: true });
        }
    }

    private async createNewProject(): Promise<void> {
        const board = this.configurationService.getValue<string>('advayam.board') || 'ESP32DevKit';
        const projectName = await this.quickInputService.input({
            prompt: 'Enter name for your new project',
            placeHolder: 'my_advayam_project',
            validateInput: async (value) => {
                if (!value || value.trim().length === 0) {
                    return 'Project name cannot be empty';
                }
                return undefined;
            }
        });

        if (!projectName) {
            return;
        }

        const selectedFolders = await this.fileDialogService.showOpenDialog({
            openLabel: 'Select Project Location',
            canSelectFiles: false,
            canSelectFolders: true,
            canSelectMany: false,
            title: 'Choose Location for New Project'
        });

        if (!selectedFolders || selectedFolders.length === 0) {
            return;
        }

        const parentFolderUri = selectedFolders[0];
        const projectFolderUri = parentFolderUri.with({ path: parentFolderUri.path + '/' + projectName });

        try {
            await this.fileService.createFolder(projectFolderUri);
            const srcFolderUri = projectFolderUri.with({ path: projectFolderUri.path + '/src' });
            await this.fileService.createFolder(srcFolderUri);

            const mainCppContent = `#include <Arduino.h>\n\nvoid setup() {\n  Serial.begin(115200);\n}\n\nvoid loop() {\n  Serial.println("Hello from Advayam!");\n  delay(1000);\n}\n`;
            const mainCppUri = srcFolderUri.with({ path: srcFolderUri.path + '/main.cpp' });
            await this.fileService.createFile(mainCppUri, VSBuffer.fromString(mainCppContent));

            const readmeContent = `# ${projectName}\nCreated with Advayam IDE for ${board}.\n`;
            const readmeUri = projectFolderUri.with({ path: projectFolderUri.path + '/README.md' });
            await this.fileService.createFile(readmeUri, VSBuffer.fromString(readmeContent));

            const platformioUri = projectFolderUri.with({ path: projectFolderUri.path + '/platformio.ini' });
            await this.fileService.createFile(platformioUri, VSBuffer.fromString(createPlatformIOIni(board)));

            await this.hostService.openWindow([{ folderUri: projectFolderUri }], { forceReuseWindow: true });
        } catch (error) {
            this.notificationService.error(`Failed to create project: ${error}`);
        }
    }

    private async openExample(): Promise<void> {
        const examples = [
            { label: 'Blinky', desc: 'Blink the onboard LED periodically' },
            { label: 'WiFi Scanner', desc: 'Scan for available WiFi networks' }
        ];

        const selected = await this.quickInputService.pick(examples, { placeHolder: 'Select an example' });
        if (!selected) return;

        const selectedFolders = await this.fileDialogService.showOpenDialog({
            openLabel: 'Select Folder to Save Example',
            canSelectFiles: false,
            canSelectFolders: true,
            canSelectMany: false
        });

        if (selectedFolders && selectedFolders.length > 0) {
            const projectFolderUri = selectedFolders[0].with({ path: selectedFolders[0].path + '/' + selected.label.toLowerCase().replace(/\s+/g, '_') + '_example' });
            try {
                await this.fileService.createFolder(projectFolderUri);
                const srcFolderUri = projectFolderUri.with({ path: projectFolderUri.path + '/src' });
                await this.fileService.createFolder(srcFolderUri);

                const mainCppContent = selected.label === 'Blinky' ? 
                    `#include <Arduino.h>\n\nvoid setup() {\n  pinMode(LED_BUILTIN, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(LED_BUILTIN, HIGH);\n  delay(500);\n  digitalWrite(LED_BUILTIN, LOW);\n  delay(500);\n}\n` :
                    `#include <WiFi.h>\n\nvoid setup() {\n  Serial.begin(115200);\n  WiFi.mode(WIFI_STA);\n  WiFi.disconnect();\n}\n\nvoid loop() {\n  int n = WiFi.scanNetworks();\n  Serial.println("Scan done");\n  delay(5000);\n}\n`;
                
                await this.fileService.createFile(srcFolderUri.with({ path: srcFolderUri.path + '/main.cpp' }), VSBuffer.fromString(mainCppContent));
                const board = this.configurationService.getValue<string>('advayam.board') || 'ESP32DevKit';
                await this.fileService.createFile(projectFolderUri.with({ path: projectFolderUri.path + '/platformio.ini' }), VSBuffer.fromString(createPlatformIOIni(board)));
                await this.hostService.openWindow([{ folderUri: projectFolderUri }], { forceReuseWindow: true });
            } catch (error) {
                this.notificationService.error(`Failed to save example: ${error}`);
            }
        }
    }
}

// 3. Recent Projects View Pane
export class RecentProjectsView extends ViewPane {
    static readonly ID = 'advayam.recentProjectsView';
    static readonly TITLE = 'Recent Projects';

    constructor(
        options: IViewletViewOptions,
        @IThemeService themeService: IThemeService,
        @IViewDescriptorService viewDescriptorService: IViewDescriptorService,
        @IInstantiationService instantiationService: IInstantiationService,
        @IKeybindingService keybindingService: IKeybindingService,
        @IContextMenuService contextMenuService: IContextMenuService,
        @IConfigurationService configurationService: IConfigurationService,
        @IContextKeyService contextKeyService: IContextKeyService,
        @IOpenerService openerService: IOpenerService,
        @IHoverService hoverService: IHoverService,
        @IWorkspacesService private readonly workspacesService: IWorkspacesService,
        @ILabelService private readonly labelService: ILabelService,
        @IHostService private readonly hostService: IHostService
    ) {
        super(options, keybindingService, contextMenuService, configurationService, contextKeyService, viewDescriptorService, instantiationService, openerService, themeService, hoverService);
    }

    protected override renderBody(container: HTMLElement): void {
        super.renderBody(container);

        const pane = append(container, $('.recent-projects-pane'));
        this.renderRecent(pane);
    }

    private async renderRecent(parent: HTMLElement): Promise<void> {
        try {
            const { workspaces } = await this.workspacesService.getRecentlyOpened();
            const filtered = workspaces.slice(0, 3);

            if (filtered.length === 0) {
                const empty = append(parent, $('div'));
                empty.innerText = 'No recent projects found';
                empty.style.color = '#555';
                empty.style.fontSize = '10px';
                return;
            }

            for (const r of filtered) {
                const item = append(parent, $('.recent-project-link'));
                const name = r.label || (isRecentWorkspace(r) ? r.workspace.configPath.path : r.folderUri.path).split('/').pop() || '';
                
                const nameEl = append(item, $('.recent-project-link-name'));
                nameEl.innerText = name;
                
                const pathEl = append(item, $('.recent-project-link-path'));
                pathEl.innerText = this.labelService.getUriLabel(isRecentWorkspace(r) ? r.workspace.configPath : r.folderUri, { relative: false });

                item.addEventListener('click', async () => {
                    if (isRecentWorkspace(r)) {
                        await this.hostService.openWindow([{ workspaceUri: r.workspace.configPath }]);
                    } else {
                        await this.hostService.openWindow([{ folderUri: r.folderUri }]);
                    }
                });
            }
        } catch (error) {
            console.error('Error rendering recent projects in viewlet:', error);
        }
    }
}
