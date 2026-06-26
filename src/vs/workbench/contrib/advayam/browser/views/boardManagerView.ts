/*---------------------------------------------------------------------------------------------
 *  Advayam Board Manager View Pane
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
import { ICommandService } from '../../../../../platform/commands/common/commands.js';
import { append, $ } from '../../../../../base/browser/dom.js';

export class BoardManagerView extends ViewPane {

    static readonly ID = 'advayam.boardManagerView';
    static readonly TITLE = 'Board Manager';

    private container!: HTMLElement;
    private activeCardName!: HTMLElement;
    private activeCardDesc!: HTMLElement;
    private isConnected: boolean = false;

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
        @ICommandService private readonly commandService: ICommandService,
    ) {
        super(options, keybindingService, contextMenuService, configurationService, contextKeyService, viewDescriptorService, instantiationService, openerService, themeService, hoverService);

        this._register(this.configurationService.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration('advayam.board')) {
                this.updateUI();
            }
        }));
    }

    protected override renderBody(container: HTMLElement): void {
        super.renderBody(container);

        this.container = append(container, $('.board-manager-pane'));

        // Title Row
        const titleRow = append(this.container, $('.board-manager-title-row'));
        const title = append(titleRow, $('.board-manager-title'));
        title.innerText = 'Selected Board';

        // Board Card
        const card = append(this.container, $('.board-manager-card'));
        card.style.cursor = 'pointer';
        card.title = 'Click to change board';
        
        const img = append(card, $('.board-manager-card-img'));
        img.innerText = '📟';

        const info = append(card, $('.board-manager-card-info'));
        this.activeCardName = append(info, $('.board-manager-card-name'));
        this.activeCardDesc = append(info, $('.board-manager-card-desc'));
        
        const badge = append(info, $('.board-manager-card-badge'));
        badge.innerText = 'Active';

        card.addEventListener('click', () => {
            this.commandService.executeCommand('advayam.selectBoard');
        });

        this.updateUI();

        const checkConnection = async () => {
            try {
                const port = await this.commandService.executeCommand<string>('advayam.checkConnection');
                const connected = !!(port && port !== 'No Device');
                if (this.isConnected !== connected) {
                    this.isConnected = connected;
                    this.updateUI();
                }
            } catch (e) {
                if (this.isConnected !== false) {
                    this.isConnected = false;
                    this.updateUI();
                }
            }
        };

        const interval = setInterval(checkConnection, 3000);
        this._register({ dispose: () => clearInterval(interval) });
        checkConnection();
    }

    private updateUI(): void {
        if (!this.container) {
            return;
        }

        const boardId = this.configurationService.getValue<string>('advayam.board');
        const badge = this.container.querySelector('.board-manager-card-badge') as HTMLElement;

        if (!boardId) {
            this.activeCardName.innerText = 'No Board Selected';
            this.activeCardDesc.innerText = 'Click to select a target board';
            if (badge) {
                badge.style.display = 'none';
            }
            return;
        }

        if (badge) {
            badge.style.display = 'block';
            if (this.isConnected) {
                badge.innerText = 'Active';
                badge.classList.remove('disconnected');
            } else {
                badge.innerText = 'Disconnected';
                badge.classList.add('disconnected');
            }
        }

        let boardName = 'ESP32 DevKit V1';
        let boardDesc = 'ESP32 • WiFi • Bluetooth';

        if (boardId === 'ESP32 S3 DevKit M1') {
            boardName = 'ESP32-S3 DevKit M1';
            boardDesc = 'ESP32-S3 • Dual-Core AI • USB';
        } else if (boardId === 'Arduino Uno') {
            boardName = 'Arduino Uno';
            boardDesc = 'ATmega328P • 8-bit MCU';
        } else if (boardId === 'Arduino Nano') {
            boardName = 'Arduino Nano';
            boardDesc = 'ATmega328P • 8-bit MCU';
        } else if (boardId === 'ESP31 MicroPython') {
            boardName = 'ESP31 MicroPython';
            boardDesc = 'ESP31 • MicroPython Firmware';
        } else if (boardId === 'Raspberry Pi Pico') {
            boardName = 'Raspberry Pi Pico';
            boardDesc = 'RP2040 • Dual-Core';
        } else if (boardId === 'ESP32DevKit') {
            boardName = 'ESP32 DevKit V1';
            boardDesc = 'ESP32 • WiFi • Bluetooth';
        }

        this.activeCardName.innerText = boardName;
        this.activeCardDesc.innerText = boardDesc;
    }
}
