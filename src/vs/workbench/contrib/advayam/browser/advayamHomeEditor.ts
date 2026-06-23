/*---------------------------------------------------------------------------------------------
 *  Advayam Home Editor
 *--------------------------------------------------------------------------------------------*/

import { EditorPane } from '../../../browser/parts/editor/editorPane.js';
import { Dimension } from '../../../../base/browser/dom.js';
import { ITelemetryService } from '../../../../platform/telemetry/common/telemetry.js';
import { IThemeService } from '../../../../platform/theme/common/themeService.js';
import { IStorageService } from '../../../../platform/storage/common/storage.js';
import { IConfigurationService } from '../../../../platform/configuration/common/configuration.js';
import { IOpenerService } from '../../../../platform/opener/common/opener.js';
import { IWorkspacesService, isRecentWorkspace, IRecentWorkspace, IRecentFolder } from '../../../../platform/workspaces/common/workspaces.js';
import { IHostService } from '../../../services/host/browser/host.js';
import { ILabelService } from '../../../../platform/label/common/label.js';
import { IEditorGroup } from '../../../services/editor/common/editorGroupsService.js';
import { IFileService } from '../../../../platform/files/common/files.js';
import { IFileDialogService } from '../../../../platform/dialogs/common/dialogs.js';
import { IQuickInputService } from '../../../../platform/quickinput/common/quickInput.js';
import { INotificationService } from '../../../../platform/notification/common/notification.js';
import { IWorkspaceContextService } from '../../../../platform/workspace/common/workspace.js';
import { URI } from '../../../../base/common/uri.js';
import { VSBuffer } from '../../../../base/common/buffer.js';
import { ADVAYAM_BOARDS, createPlatformIOIni } from './advayamBoards.js';

import './media/advayamHome.css';

export class AdvayamHomeEditor extends EditorPane {

	public static readonly ID = 'workbench.editor.advayamHome';

	private container!: HTMLElement;

	constructor(
		group: IEditorGroup,
		@ITelemetryService telemetryService: ITelemetryService,
		@IThemeService themeService: IThemeService,
		@IStorageService storageService: IStorageService,
		@IConfigurationService private readonly configurationService: IConfigurationService,
		@IOpenerService private readonly openerService: IOpenerService,
		@IWorkspacesService private readonly workspacesService: IWorkspacesService,
		@IHostService private readonly hostService: IHostService,
		@ILabelService private readonly labelService: ILabelService,
		@IFileService private readonly fileService: IFileService,
		@IFileDialogService private readonly fileDialogService: IFileDialogService,
		@IQuickInputService private readonly quickInputService: IQuickInputService,
		@INotificationService private readonly notificationService: INotificationService,
		@IWorkspaceContextService private readonly workspaceContextService: IWorkspaceContextService
	) {
		super(AdvayamHomeEditor.ID, group, telemetryService, themeService, storageService);
	}

	protected override createEditor(parent: HTMLElement): void {

		this.container = document.createElement('div');
		this.container.classList.add('advayam-home');

		const containerInner = document.createElement('div');
		containerInner.classList.add('advayam-container');

		// 1. Header Section
		const header = document.createElement('div');
		header.classList.add('advayam-header');

		const title = document.createElement('h1');
		title.classList.add('advayam-title');
		title.innerText = 'ADVAYAM';

		const subtitle = document.createElement('div');
		subtitle.classList.add('advayam-subtitle');
		subtitle.innerText = 'Open Source Embedded Development';

		header.appendChild(title);
		header.appendChild(subtitle);
		containerInner.appendChild(header);

		// 2. Quick Actions Section
		const actionSection = document.createElement('div');
		actionSection.classList.add('advayam-section');

		const actionTitle = document.createElement('h2');
		actionTitle.classList.add('advayam-section-title');
		actionTitle.innerText = 'QUICK ACTIONS';
		actionSection.appendChild(actionTitle);

		const actionsGrid = document.createElement('div');
		actionsGrid.classList.add('advayam-actions-grid');

		const actions = [
			{ id: 'newProject', iconClass: 'icon-new-project', text: '[ New Project ]' },
			{ id: 'openExample', iconClass: 'icon-open-example', text: '[ Open Example ]' },
			{ id: 'documentation', iconClass: 'icon-documentation', text: '[ Documentation ]' },
			{ id: 'community', iconClass: 'icon-community', text: '[ Community ]' }
		];

		for (const act of actions) {
			const card = document.createElement('div');
			card.classList.add('advayam-action-card');
			card.id = act.id;

			const iconEl = document.createElement('div');
			iconEl.classList.add('advayam-action-icon', act.iconClass);

			const textEl = document.createElement('div');
			textEl.innerText = act.text;

			card.appendChild(iconEl);
			card.appendChild(textEl);
			actionsGrid.appendChild(card);
		}
		actionSection.appendChild(actionsGrid);

		// 3. Recent Projects Section
		const recentSection = document.createElement('div');
		recentSection.classList.add('advayam-section');

		const recentTitle = document.createElement('h2');
		recentTitle.classList.add('advayam-section-title');
		recentTitle.innerText = 'RECENT PROJECTS';
		recentSection.appendChild(recentTitle);

		const projectsList = document.createElement('div');
		projectsList.classList.add('advayam-projects-list');

		const emptyProjects = document.createElement('div');
		emptyProjects.classList.add('advayam-empty-projects');
		emptyProjects.innerText = 'Loading recent projects...';
		projectsList.appendChild(emptyProjects);

		recentSection.appendChild(projectsList);

		containerInner.appendChild(actionSection);
		containerInner.appendChild(recentSection);

		this.container.appendChild(containerInner);
		parent.appendChild(this.container);

		// Load recent projects
		this.renderRecentProjects(this.container);

		// Register click handlers
		this.registerListeners();
	}

	private registerListeners(): void {
		// Quick action handlers
		this.container.querySelector('#newProject')
			?.addEventListener('click', () => this.createNewProject());

		this.container.querySelector('#openExample')
			?.addEventListener('click', () => this.openExampleProject());

		this.container.querySelector('#documentation')
			?.addEventListener('click', () => {
				this.openerService.open(URI.parse('https://docs.advayam.org'));
			});

		this.container.querySelector('#community')
			?.addEventListener('click', () => {
				this.openerService.open(URI.parse('https://community.advayam.org'));
			});
	}

	private async createNewProject(): Promise<void> {
		let board = this.configurationService.getValue<string>('advayam.board');
		if (!board) {
			const boards = ADVAYAM_BOARDS.map(board => ({ label: board.id, description: board.description }));
			const selected = await this.quickInputService.pick(boards, { placeHolder: 'Select a target board for the project' });
			if (!selected) {
				return;
			}
			board = selected.label;
			await this.configurationService.updateValue('advayam.board', board);
		}

		const projectName = await this.quickInputService.input({
			prompt: 'Enter name for your new project',
			placeHolder: 'my_advayam_project',
			validateInput: async (value) => {
				if (!value || value.trim().length === 0) {
					return 'Project name cannot be empty';
				}
				if (!/^[a-zA-Z0-9_-]+$/.test(value)) {
					return 'Project name can only contain alphanumeric characters, underscores, and hyphens';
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
			// Create project directory
			await this.fileService.createFolder(projectFolderUri);

			// Create source directory
			const srcFolderUri = projectFolderUri.with({ path: projectFolderUri.path + '/src' });
			await this.fileService.createFolder(srcFolderUri);

			// Determine source file content based on board
			let mainCppContent = '';
			if (board.startsWith('ESP32')) {
				mainCppContent = `#include <Arduino.h>

void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
  Serial.begin(115200);
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  delay(1000);
  digitalWrite(LED_BUILTIN, LOW);
  delay(1000);
  Serial.println("Hello from Advayam on ${board}!");
}
`;
			} else if (board === 'RP2040') {
				mainCppContent = `#include <stdio.h>
#include "pico/stdlib.h"

int main() {
    stdio_init_all();
    const uint LED_PIN = PICO_DEFAULT_LED_PIN;
    gpio_init(LED_PIN);
    gpio_set_dir(LED_PIN, GPIO_OUT);

    while (true) {
        gpio_put(LED_PIN, 1);
        sleep_ms(500);
        gpio_put(LED_PIN, 0);
        sleep_ms(500);
        printf("Hello from Advayam on RP2040!\\n");
    }
}
`;
			} else { // STM32H563
				mainCppContent = `#include <stdio.h>

int main(void) {
    // STM32 Initialization
    printf("Hello from Advayam on STM32H563!\\n");
    
    while (1) {
        // Main Loop
    }
}
`;
			}

			// Create main.cpp
			const mainCppUri = srcFolderUri.with({ path: srcFolderUri.path + '/main.cpp' });
			await this.fileService.createFile(mainCppUri, VSBuffer.fromString(mainCppContent));

			const platformioUri = projectFolderUri.with({ path: projectFolderUri.path + '/platformio.ini' });
			await this.fileService.createFile(platformioUri, VSBuffer.fromString(createPlatformIOIni(board)));

			// Create README.md
			const readmeUri = projectFolderUri.with({ path: projectFolderUri.path + '/README.md' });
			const readmeContent = `# ${projectName}

Advayam Embedded project for **${board}**.

## Getting Started

1. Open \`src/main.cpp\` to view and edit your code.
2. Select your target device using the Select Board command or Welcome page.
3. Build and upload your project.
`;
			await this.fileService.createFile(readmeUri, VSBuffer.fromString(readmeContent));

			// Open the project
			await this.hostService.openWindow([{ folderUri: projectFolderUri }], { forceReuseWindow: true });

		} catch (error) {
			this.notificationService.error(`Failed to create project: ${error}`);
		}
	}

	private async openExampleProject(): Promise<void> {
		const examples = [
			{ label: 'Blinky', description: 'Blink the onboard LED periodically' },
			{ label: 'WiFi Scanner', description: 'Scan for available WiFi networks (ESP32/ESP32-S3)' },
			{ label: 'UART Echo', description: 'Serial communication echo' }
		];

		const selectedExample = await this.quickInputService.pick(examples, {
			placeHolder: 'Choose an example to open'
		});

		if (!selectedExample) {
			return;
		}

		const selectedFolders = await this.fileDialogService.showOpenDialog({
			openLabel: 'Select Folder to Save Example',
			canSelectFiles: false,
			canSelectFolders: true,
			canSelectMany: false,
			title: `Save ${selectedExample.label} Example`
		});

		if (!selectedFolders || selectedFolders.length === 0) {
			return;
		}

		const parentFolderUri = selectedFolders[0];
		const projectName = selectedExample.label.toLowerCase().replace(/\s+/g, '_') + '_example';
		const projectFolderUri = parentFolderUri.with({ path: parentFolderUri.path + '/' + projectName });

		try {
			await this.fileService.createFolder(projectFolderUri);
			const srcFolderUri = projectFolderUri.with({ path: projectFolderUri.path + '/src' });
			await this.fileService.createFolder(srcFolderUri);

			let mainContent = '';
			if (selectedExample.label === 'Blinky') {
				mainContent = `#include <Arduino.h>

void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  delay(500);
  digitalWrite(LED_BUILTIN, LOW);
  delay(500);
}
`;
			} else if (selectedExample.label === 'WiFi Scanner') {
				mainContent = `#include <WiFi.h>

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.disconnect();
  delay(100);
  Serial.println("Setup completed");
}

void loop() {
  Serial.println("Scan start");
  int n = WiFi.scanNetworks();
  Serial.println("Scan done");
  if (n == 0) {
    Serial.println("no networks found");
  } else {
    Serial.print(n);
    Serial.println(" networks found");
    for (int i = 0; i < n; ++i) {
      Serial.print(i + 1);
      Serial.print(": ");
      Serial.print(WiFi.SSID(i));
      Serial.print(" (");
      Serial.print(WiFi.RSSI(i));
      Serial.print(")");
      delay(10);
    }
  }
  delay(5000);
}
`;
			} else {
				mainContent = `#include <Arduino.h>

void setup() {
  Serial.begin(115200);
  Serial.println("UART Echo Example Started. Type something...");
}

void loop() {
  if (Serial.available() > 0) {
    char inChar = Serial.read();
    Serial.print("Echo: ");
    Serial.print(inChar);
  }
}
`;
			}

			// Create files
			const mainCppUri = srcFolderUri.with({ path: srcFolderUri.path + '/main.cpp' });
			await this.fileService.createFile(mainCppUri, VSBuffer.fromString(mainContent));

			const board = this.configurationService.getValue<string>('advayam.board') || 'ESP32';
			const platformioUri = projectFolderUri.with({ path: projectFolderUri.path + '/platformio.ini' });
			await this.fileService.createFile(platformioUri, VSBuffer.fromString(createPlatformIOIni(board)));

			const readmeUri = projectFolderUri.with({ path: projectFolderUri.path + '/README.md' });
			const readmeContent = `# ${selectedExample.label} Example

This is the **${selectedExample.label}** example created with Advayam.
`;
			await this.fileService.createFile(readmeUri, VSBuffer.fromString(readmeContent));

			// Open example folder
			await this.hostService.openWindow([{ folderUri: projectFolderUri }], { forceReuseWindow: true });

		} catch (error) {
			this.notificationService.error(`Failed to create example: ${error}`);
		}
	}

	private async renderRecentProjects(parent: HTMLElement): Promise<void> {
		const recentContainer = parent.querySelector('.advayam-projects-list');
		if (!recentContainer) {
			return;
		}

		recentContainer.replaceChildren();

		try {
			const { workspaces } = await this.workspacesService.getRecentlyOpened();
			
			const filtered = workspaces.filter(recent => 
				!this.workspaceContextService.isCurrentWorkspace(isRecentWorkspace(recent) ? recent.workspace : recent.folderUri)
			).slice(0, 5);

			if (filtered.length === 0) {
				const empty = document.createElement('div');
				empty.className = 'advayam-empty-projects';
				empty.innerText = 'No recent projects found';
				recentContainer.appendChild(empty);
				return;
			}

			for (const recent of filtered) {
				const item = document.createElement('div');
				item.className = 'advayam-project-item';
				
				const name = this.getWorkspaceName(recent);
				const path = this.getWorkspacePath(recent);

				const info = document.createElement('div');
				info.className = 'advayam-project-info';

				const nameEl = document.createElement('div');
				nameEl.className = 'advayam-project-name';
				nameEl.innerText = name;

				const pathEl = document.createElement('div');
				pathEl.className = 'advayam-project-path';
				pathEl.innerText = path;
				pathEl.title = path;

				info.appendChild(nameEl);
				info.appendChild(pathEl);
				item.appendChild(info);

				item.addEventListener('click', async () => {
					if (isRecentWorkspace(recent)) {
						await this.hostService.openWindow([{ workspaceUri: recent.workspace.configPath }]);
					} else {
						await this.hostService.openWindow([{ folderUri: recent.folderUri }]);
					}
				});

				recentContainer.appendChild(item);
			}
		} catch (error) {
			console.error('Error loading recent projects:', error);
			const errEl = document.createElement('div');
			errEl.className = 'advayam-empty-projects';
			errEl.innerText = 'Failed to load recent projects';
			recentContainer.appendChild(errEl);
		}
	}

	private getWorkspaceName(recent: IRecentWorkspace | IRecentFolder): string {
		if (recent.label) {
			return recent.label;
		}
		const uri = isRecentWorkspace(recent) ? recent.workspace.configPath : recent.folderUri;
		return uri.path.split('/').pop() || uri.path;
	}

	private getWorkspacePath(recent: IRecentWorkspace | IRecentFolder): string {
		const uri = isRecentWorkspace(recent) ? recent.workspace.configPath : recent.folderUri;
		return this.labelService.getUriLabel(uri, { relative: false });
	}

	override layout(dimension: Dimension): void {
		if (!this.container) {
			return;
		}
		this.container.style.width = `${dimension.width}px`;
		this.container.style.height = `${dimension.height}px`;
	}

	override focus(): void {
		this.container?.focus();
	}
}
