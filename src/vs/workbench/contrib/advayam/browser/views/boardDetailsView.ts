// /*---------------------------------------------------------------------------------------------
//  *  Advayam Board Details View Pane
//  *--------------------------------------------------------------------------------------------*/

// import { ViewPane } from '../../../../browser/parts/views/viewPane.js';
// import { IViewletViewOptions } from '../../../../browser/parts/views/viewsViewlet.js';
// import { IInstantiationService } from '../../../../../platform/instantiation/common/instantiation.js';
// import { IThemeService } from '../../../../../platform/theme/common/themeService.js';
// import { IKeybindingService } from '../../../../../platform/keybinding/common/keybinding.js';
// import { IContextMenuService } from '../../../../../platform/contextview/browser/contextView.js';
// import { IConfigurationService } from '../../../../../platform/configuration/common/configuration.js';
// import { IContextKeyService } from '../../../../../platform/contextkey/common/contextkey.js';
// import { IViewDescriptorService } from '../../../../common/views.js';
// import { IOpenerService } from '../../../../../platform/opener/common/opener.js';
// import { IHoverService } from '../../../../../platform/hover/browser/hover.js';
// import { append, $ } from '../../../../../base/browser/dom.js';
// import { createTrustedTypesPolicy } from '../../../../../base/browser/trustedTypes.js';

// const ttPolicy = createTrustedTypesPolicy('boardDetails', { createHTML: (value: string) => value });

// export class BoardDetailsView extends ViewPane {

//     static readonly ID = 'advayam.boardDetailsView';
//     static readonly TITLE = 'Board Details';

//     private specsListEl!: HTMLElement;
//     private pinMapSvgEl!: HTMLElement;
//     private settingsPortEl!: HTMLElement;
//     private settingsSpeedEl!: HTMLElement;
//     private container!: HTMLElement;

//     constructor(
//         options: IViewletViewOptions,
//         @IThemeService themeService: IThemeService,
//         @IViewDescriptorService viewDescriptorService: IViewDescriptorService,
//         @IInstantiationService instantiationService: IInstantiationService,
//         @IKeybindingService keybindingService: IKeybindingService,
//         @IContextMenuService contextMenuService: IContextMenuService,
//         @IConfigurationService configurationService: IConfigurationService,
//         @IContextKeyService contextKeyService: IContextKeyService,
//         @IOpenerService openerService: IOpenerService,
//         @IHoverService hoverService: IHoverService,
//     ) {
//         super(options, keybindingService, contextMenuService, configurationService, contextKeyService, viewDescriptorService, instantiationService, openerService, themeService, hoverService);

//         this._register(this.configurationService.onDidChangeConfiguration(e => {
//             if (e.affectsConfiguration('advayam.board')) {
//                 this.updateUI();
//             }
//         }));
//     }

//     protected override renderBody(container: HTMLElement): void {
//         super.renderBody(container);
//         this.container = container;

//         const pane = append(container, $('.board-details-pane'));

//         // SPECIFICATIONS Section
//         const specsSection = append(pane, $('.board-details-section'));
//         const specsTitle = append(specsSection, $('.board-details-sub-title'));
//         specsTitle.innerText = 'SPECIFICATIONS';
//         this.specsListEl = append(specsSection, $('.board-details-specs-list'));

//         // PIN MAP Section
//         const pinmapSection = append(pane, $('.board-details-section'));
//         const pinmapTitle = append(pinmapSection, $('.board-details-sub-title'));
//         pinmapTitle.innerText = 'PIN MAP';
//         this.pinMapSvgEl = append(pinmapSection, $('.board-details-pinmap-container'));

//         // CONFIGURED SETTINGS Section
//         const configSection = append(pane, $('.board-details-section'));
//         const configTitle = append(configSection, $('.board-details-sub-title'));
//         configTitle.innerText = 'CONFIGURED SETTINGS';
        
//         const settingsList = append(configSection, $('.board-details-settings-list'));
        
//         const portItem = append(settingsList, $('.board-details-setting-item'));
//         append(portItem, $('.board-details-setting-label')).innerText = 'COM Port:';
//         this.settingsPortEl = append(portItem, $('.board-details-setting-val'));

//         const speedItem = append(settingsList, $('.board-details-setting-item'));
//         append(speedItem, $('.board-details-setting-label')).innerText = 'Upload Speed:';
//         this.settingsSpeedEl = append(speedItem, $('.board-details-setting-val'));

//         // Add Custom Board Button
//         const addBtn = append(pane, $('.board-manager-add-btn'));
//         addBtn.innerText = '+ Add Custom Board';

//         // Placeholder message when no board is selected
//         const placeholder = append(pane, $('.board-details-placeholder'));
//         placeholder.innerText = 'Please select a target board to view its specifications and pin configuration.';
//         placeholder.style.padding = '20px 12px';
//         placeholder.style.fontSize = '11px';
//         placeholder.style.color = '#888';
//         placeholder.style.textAlign = 'center';
//         placeholder.style.display = 'none';

//         this.updateUI();
//     }

//     private updateUI(): void {
//         if (!this.specsListEl) {
//             return;
//         }

//         const boardId = this.configurationService.getValue<string>('advayam.board');
//         const sections = this.container.querySelectorAll('.board-details-section');
//         const placeholder = this.container.querySelector('.board-details-placeholder') as HTMLElement;

//         if (!boardId) {
//             for (let i = 0; i < sections.length; i++) {
//                 (sections[i] as HTMLElement).style.display = 'none';
//             }
//             if (placeholder) {
//                 placeholder.style.display = 'block';
//             }
//             return;
//         }

//         for (let i = 0; i < sections.length; i++) {
//             (sections[i] as HTMLElement).style.display = 'flex';
//         }
//         if (placeholder) {
//             placeholder.style.display = 'none';
//         }

//         // 1. Update Specifications
//         this.specsListEl.replaceChildren();
//         const specs = this.getSpecs(boardId);
//         for (const spec of specs) {
//             const item = append(this.specsListEl, $('.board-details-spec-item'));
//             append(item, $('.board-details-spec-label')).innerText = `${spec.label}:`;
//             append(item, $('.board-details-spec-val')).innerText = spec.value;
//         }

//         // 2. Update Pin Map SVG
//         const svgContent = this.getPinMapSvg(boardId);
//         this.pinMapSvgEl.innerHTML = ttPolicy ? ttPolicy.createHTML(svgContent) as any : svgContent;

//         // 3. Update Settings
//         if (boardId === 'ESP32-S3') {
//             this.settingsPortEl.innerText = 'COM5';
//             this.settingsSpeedEl.innerText = '921600 baud';
//         } else if (boardId === 'RP2040') {
//             this.settingsPortEl.innerText = 'COM3';
//             this.settingsSpeedEl.innerText = '115200 baud';
//         } else if (boardId === 'STM32H563') {
//             this.settingsPortEl.innerText = 'COM9';
//             this.settingsSpeedEl.innerText = '115200 baud';
//         } else {
//             this.settingsPortEl.innerText = 'COM4';
//             this.settingsSpeedEl.innerText = '115200 baud';
//         }
//     }

//     private getSpecs(boardId: string): { label: string, value: string }[] {
//         switch (boardId) {
//             case 'ESP32-S3':
//                 return [
//                     { label: 'MCU', value: 'ESP32-S3 Dual Core @ 240MHz' },
//                     { label: 'FLASH', value: '8MB' },
//                     { label: 'RAM', value: '512KB SRAM + 8MB PSRAM' },
//                     { label: 'IO PINS', value: '45 (GPIOs, SPI, I2C, UART, USB)' }
//                 ];
//             case 'RP2040':
//                 return [
//                     { label: 'MCU', value: 'RP2040 Dual Core @ 133MHz' },
//                     { label: 'FLASH', value: '2MB / 16MB' },
//                     { label: 'RAM', value: '264KB SRAM' },
//                     { label: 'IO PINS', value: '30 (GPIOs, SPI, I2C, UART)' }
//                 ];
//             case 'STM32H563':
//                 return [
//                     { label: 'MCU', value: 'STM32H563 ARM Cortex-M33 @ 250MHz' },
//                     { label: 'FLASH', value: '2MB' },
//                     { label: 'RAM', value: '640KB SRAM' },
//                     { label: 'IO PINS', value: '138 (GPIOs, SPI, I2C, UART, CAN)' }
//                 ];
//             case 'ESP32':
//             default:
//                 return [
//                     { label: 'MCU', value: 'ESP32 Dual Core @ 240MHz' },
//                     { label: 'FLASH', value: '4MB' },
//                     { label: 'RAM', value: '520KB SRAM' },
//                     { label: 'IO PINS', value: '38 (GPIOs, SPI, I2C, UART)' }
//                 ];
//         }
//     }

//     private getPinMapSvg(boardId: string): string {
//         interface Pin {
//             label: string;
//             color: string;
//             type: string;
//             textCol?: string;
//         }

//         let boardColor = '#ff7a00'; // Brand orange default
//         let boardLabel = 'ESP32 DevKit';
//         let moduleLabel = 'ESP32-WROOM';
//         let leftPins: Pin[] = [
//             { label: '3V3', color: '#ff3b30', type: 'PWR' },
//             { label: 'EN', color: '#555555', type: 'RST' },
//             { label: 'GPIO36', color: '#ff9500', type: 'ADC' },
//             { label: 'GPIO39', color: '#ff9500', type: 'ADC' },
//             { label: 'GPIO34', color: '#ff9500', type: 'ADC' }
//         ];
//         let rightPins: Pin[] = [
//             { label: 'GND', color: '#111111', type: 'GND', textCol: '#fff' },
//             { label: 'RX0', color: '#4cd964', type: 'UART', textCol: '#000' },
//             { label: 'TX0', color: '#4cd964', type: 'UART', textCol: '#000' },
//             { label: 'GPIO21', color: '#007aff', type: 'I2C' },
//             { label: 'GPIO22', color: '#007aff', type: 'I2C' }
//         ];

//         if (boardId === 'ESP32-S3') {
//             boardColor = '#ff7a00';
//             boardLabel = 'ESP32-S3 DevKit';
//             moduleLabel = 'ESP32-S3-WROOM';
//             leftPins = [
//                 { label: '3V3', color: '#ff3b30', type: 'PWR' },
//                 { label: 'EN', color: '#555555', type: 'RST' },
//                 { label: 'GPIO4', color: '#ff9500', type: 'ADC' },
//                 { label: 'GPIO5', color: '#ff9500', type: 'ADC' },
//                 { label: 'GPIO6', color: '#ff9500', type: 'ADC' }
//             ];
//             rightPins = [
//                 { label: 'GND', color: '#111111', type: 'GND', textCol: '#fff' },
//                 { label: 'RX0', color: '#4cd964', type: 'UART', textCol: '#000' },
//                 { label: 'TX0', color: '#4cd964', type: 'UART', textCol: '#000' },
//                 { label: 'GPIO19', color: '#007aff', type: 'USB' },
//                 { label: 'GPIO20', color: '#007aff', type: 'USB' }
//             ];
//         } else if (boardId === 'RP2040') {
//             boardColor = '#00a2e8'; // Raspberry blue
//             boardLabel = 'Raspberry Pi Pico';
//             moduleLabel = 'RP2-B2';
//             leftPins = [
//                 { label: 'GP0', color: '#ff9500', type: 'GPIO' },
//                 { label: 'GP1', color: '#ff9500', type: 'GPIO' },
//                 { label: 'GND', color: '#111111', type: 'GND', textCol: '#fff' },
//                 { label: 'GP2', color: '#ff9500', type: 'GPIO' },
//                 { label: 'GP3', color: '#ff9500', type: 'GPIO' }
//             ];
//             rightPins = [
//                 { label: 'VBUS', color: '#ff3b30', type: 'PWR' },
//                 { label: 'VSYS', color: '#ff3b30', type: 'PWR' },
//                 { label: 'GND', color: '#111111', type: 'GND', textCol: '#fff' },
//                 { label: '3V3_EN', color: '#555555', type: 'RST' },
//                 { label: '3V3_OUT', color: '#ff3b30', type: 'PWR' }
//             ];
//         } else if (boardId === 'STM32H563') {
//             boardColor = '#00205b'; // ST blue
//             boardLabel = 'NUCLEO-H563ZI';
//             moduleLabel = 'STM32H563';
//             leftPins = [
//                 { label: 'VDD', color: '#ff3b30', type: 'PWR' },
//                 { label: 'NRST', color: '#555555', type: 'RST' },
//                 { label: 'PA0', color: '#ff9500', type: 'ADC' },
//                 { label: 'PA1', color: '#ff9500', type: 'ADC' },
//                 { label: 'PA2', color: '#ff9500', type: 'ADC' }
//             ];
//             rightPins = [
//                 { label: 'GND', color: '#111111', type: 'GND', textCol: '#fff' },
//                 { label: 'PB0', color: '#007aff', type: 'GPIO' },
//                 { label: 'PB1', color: '#007aff', type: 'GPIO' },
//                 { label: 'PC0', color: '#ff9500', type: 'GPIO' },
//                 { label: 'PC1', color: '#ff9500', type: 'GPIO' }
//             ];
//         }

//         let svg = `<svg width="220" height="150" viewBox="0 0 220 150" fill="none" xmlns="http://www.w3.org/2000/svg">
//           <!-- Board body -->
//           <rect x="75" y="5" width="70" height="140" rx="6" fill="#1e1e1e" stroke="${boardColor}" stroke-width="1.5"/>
//           <!-- Chip shield -->
//           <rect x="85" y="15" width="50" height="35" rx="3" fill="#2d2d2d" stroke="#555" stroke-width="1"/>
//           <text x="110" y="36" fill="#888" font-size="7" font-family="monospace" text-anchor="middle" font-weight="bold">${moduleLabel}</text>
//           <text x="110" y="130" fill="#666" font-size="6" font-family="sans-serif" text-anchor="middle">${boardLabel}</text>
//         `;

//         // Render left pins & labels
//         for (let i = 0; i < leftPins.length; i++) {
//             const pin = leftPins[i];
//             const cy = 60 + i * 16;
//             svg += `
//               <circle cx="80" cy="${cy}" r="2" fill="#ffd700"/>
//               <rect x="5" y="${cy-6}" width="42" height="12" rx="3" fill="${pin.color}"/>
//               <text x="26" y="${cy+2}" fill="${pin.textCol || '#fff'}" font-size="7" font-family="sans-serif" text-anchor="middle" font-weight="bold">${pin.label}</text>
//               <line x1="47" y1="${cy}" x2="80" y2="${cy}" stroke="${pin.color}" stroke-width="0.8" stroke-dasharray="1 1"/>
//             `;
//         }

//         // Render right pins & labels
//         for (let i = 0; i < rightPins.length; i++) {
//             const pin = rightPins[i];
//             const cy = 60 + i * 16;
//             svg += `
//               <circle cx="140" cy="${cy}" r="2" fill="#ffd700"/>
//               <rect x="173" y="${cy-6}" width="42" height="12" rx="3" fill="${pin.color}"/>
//               <text x="194" y="${cy+2}" fill="${pin.textCol || '#fff'}" font-size="7" font-family="sans-serif" text-anchor="middle" font-weight="bold">${pin.label}</text>
//               <line x1="140" y1="${cy}" x2="173" y2="${cy}" stroke="${pin.color}" stroke-width="0.8" stroke-dasharray="1 1"/>
//             `;
//         }

//         svg += `</svg>`;
//         return svg;
//     }
// }

/*---------------------------------------------------------------------------------------------
 *  Advayam Board Details View Pane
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
import { append, $, addDisposableListener } from '../../../../../base/browser/dom.js';
import { createTrustedTypesPolicy } from '../../../../../base/browser/trustedTypes.js';

const ttPolicy = createTrustedTypesPolicy('boardDetails', { createHTML: (value: string) => value });

export class BoardDetailsView extends ViewPane {

    static readonly ID = 'advayam.boardDetailsView';
    static readonly TITLE = 'Board Details';

    private specsListEl!: HTMLElement;
    private pinMapSvgEl!: HTMLElement;
    private settingsPortEl!: HTMLElement;
    private settingsSpeedEl!: HTMLElement;
    private container!: HTMLElement;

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
    ) {
        super(options, keybindingService, contextMenuService, configurationService, contextKeyService, viewDescriptorService, instantiationService, openerService, themeService, hoverService);

        this._register(this.configurationService.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration('advayam.board') || e.affectsConfiguration('advayam.port')) {
                this.updateUI();
            }
        }));
    }

    protected override renderBody(container: HTMLElement): void {
        super.renderBody(container);
        this.container = container;

        const pane = append(container, $('.board-details-pane'));

        // SPECIFICATIONS Section
        const specsSection = append(pane, $('.board-details-section'));
        const specsTitle = append(specsSection, $('.board-details-sub-title'));
        specsTitle.innerText = 'SPECIFICATIONS';
        this.specsListEl = append(specsSection, $('.board-details-specs-list'));

        // PIN MAP Section
        const pinmapSection = append(pane, $('.board-details-section'));
        const pinmapTitle = append(pinmapSection, $('.board-details-sub-title'));
        pinmapTitle.innerText = 'PIN MAP';
        this.pinMapSvgEl = append(pinmapSection, $('.board-details-pinmap-container'));

        // CONFIGURED SETTINGS Section
        const configSection = append(pane, $('.board-details-section'));
        const configTitle = append(configSection, $('.board-details-sub-title'));
        configTitle.innerText = 'CONFIGURED SETTINGS';
        
        const settingsList = append(configSection, $('.board-details-settings-list'));
        
        const portItem = append(settingsList, $('.board-details-setting-item'));
        append(portItem, $('.board-details-setting-label')).innerText = 'COM Port:';
        this.settingsPortEl = append(portItem, $('.board-details-setting-val'));

        const speedItem = append(settingsList, $('.board-details-setting-item'));
        append(speedItem, $('.board-details-setting-label')).innerText = 'Upload Speed:';
        this.settingsSpeedEl = append(speedItem, $('.board-details-setting-val'));



        // Placeholder message when no board is selected
        const placeholder = append(pane, $('.board-details-placeholder'));
        placeholder.innerText = 'Please select a target board to view its specifications and pin configuration.';
        placeholder.style.padding = '20px 12px';
        placeholder.style.fontSize = '11px';
        placeholder.style.color = '#888';
        placeholder.style.textAlign = 'center';
        placeholder.style.display = 'none';

        // Add click listener to pin map for full screen expansion
        this._register(addDisposableListener(this.pinMapSvgEl, 'click', () => {
            const boardId = this.configurationService.getValue<string>('advayam.board');
            if (boardId) {
                this.showPinMapModal(boardId);
            }
        }));

        this.updateUI();
    }

    private updateUI(): void {
        if (!this.specsListEl) {
            return;
        }

        const boardId = this.configurationService.getValue<string>('advayam.board');
        const sections = this.container.querySelectorAll('.board-details-section');
        const placeholder = this.container.querySelector('.board-details-placeholder') as HTMLElement;

        if (!boardId) {
            for (let i = 0; i < sections.length; i++) {
                (sections[i] as HTMLElement).style.display = 'none';
            }
            if (placeholder) {
                placeholder.style.display = 'block';
            }
            return;
        }

        for (let i = 0; i < sections.length; i++) {
            (sections[i] as HTMLElement).style.display = 'flex';
        }
        if (placeholder) {
            placeholder.style.display = 'none';
        }

        // 1. Update Specifications
        this.specsListEl.replaceChildren();
        const specs = this.getSpecs(boardId);
        for (const spec of specs) {
            const item = append(this.specsListEl, $('.board-details-spec-item'));
            append(item, $('.board-details-spec-label')).innerText = `${spec.label}:`;
            append(item, $('.board-details-spec-val')).innerText = spec.value;
        }

        // 2. Update Pin Map SVG
        const svgContent = this.getPinMapSvg(boardId);
        this.pinMapSvgEl.innerHTML = ttPolicy ? ttPolicy.createHTML(svgContent) as any : svgContent;

        // 3. Update Settings
        const configuredPort = this.configurationService.getValue<string>('advayam.port');
        if (configuredPort) {
            this.settingsPortEl.innerText = configuredPort;
        } else {
            if (boardId === 'ESP32 S3 DevKit M1') {
                this.settingsPortEl.innerText = 'COM5';
            } else if (boardId === 'Arduino Uno' || boardId === 'Arduino Nano') {
                this.settingsPortEl.innerText = 'COM3';
            } else if (boardId === 'ESP31 MicroPython') {
                this.settingsPortEl.innerText = 'COM7';
            } else if (boardId === 'Raspberry Pi Pico') {
                this.settingsPortEl.innerText = 'COM6';
            } else {
                this.settingsPortEl.innerText = 'COM4';
            }
        }

        if (boardId === 'ESP32 S3 DevKit M1') {
            this.settingsSpeedEl.innerText = '921600 baud';
        } else {
            this.settingsSpeedEl.innerText = '115200 baud';
        }
    }

    private getSpecs(boardId: string): { label: string, value: string }[] {
        switch (boardId) {
            case 'ESP32 S3 DevKit M1':
                return [
                    { label: 'MCU', value: 'ESP32-S3 Dual Core @ 240MHz' },
                    { label: 'FLASH', value: '8MB' },
                    { label: 'RAM', value: '512KB SRAM + 8MB PSRAM' },
                    { label: 'IO PINS', value: '45' }
                ];
            case 'Arduino Uno':
                return [
                    { label: 'MCU', value: 'ATmega328P @ 16MHz' },
                    { label: 'FLASH', value: '32KB' },
                    { label: 'RAM', value: '2KB SRAM' },
                    { label: 'IO PINS', value: '14 Digital, 6 Analog' }
                ];
            case 'Arduino Nano':
                return [
                    { label: 'MCU', value: 'ATmega328P @ 16MHz' },
                    { label: 'FLASH', value: '32KB' },
                    { label: 'RAM', value: '2KB SRAM' },
                    { label: 'IO PINS', value: '14 Digital, 8 Analog' }
                ];
            case 'ESP31 MicroPython':
                return [
                    { label: 'MCU', value: 'Tensilica L106 @ 160MHz' },
                    { label: 'FLASH', value: '4MB' },
                    { label: 'RAM', value: '128KB SRAM' },
                    { label: 'IO PINS', value: '17' }
                ];
            case 'Raspberry Pi Pico':
                return [
                    { label: 'MCU', value: 'RP2040 Dual Core @ 133MHz' },
                    { label: 'FLASH', value: '2MB' },
                    { label: 'RAM', value: '264KB SRAM' },
                    { label: 'IO PINS', value: '30' }
                ];
            case 'ESP32DevKit':
            default:
                return [
                    { label: 'MCU', value: 'ESP32 Dual Core @ 240MHz' },
                    { label: 'FLASH', value: '4MB' },
                    { label: 'RAM', value: '520KB SRAM' },
                    { label: 'IO PINS', value: '38' }
                ];
        }
    }

    private getPinMapSvg(boardId: string): string {
        interface Pin {
            label: string;
            color: string;
            type: string;
            textCol?: string;
        }

        let boardColor = '#FF7500'; // Brand orange default
        let boardLabel = 'ESP32 DevKit';
        let moduleLabel = 'ESP32-WROOM';
        let leftPins: Pin[] = [
            { label: '3V3', color: '#ff3b30', type: 'PWR' },
            { label: 'EN', color: '#555555', type: 'RST' },
            { label: 'GPIO36', color: '#ff9500', type: 'ADC' },
            { label: 'GPIO39', color: '#ff9500', type: 'ADC' },
            { label: 'GPIO34', color: '#ff9500', type: 'ADC' }
        ];
        let rightPins: Pin[] = [
            { label: 'GND', color: '#111111', type: 'GND', textCol: '#fff' },
            { label: 'RX0', color: '#4cd964', type: 'UART', textCol: '#000' },
            { label: 'TX0', color: '#4cd964', type: 'UART', textCol: '#000' },
            { label: 'GPIO21', color: '#007aff', type: 'I2C' },
            { label: 'GPIO22', color: '#007aff', type: 'I2C' }
        ];

        if (boardId === 'ESP32 S3 DevKit M1') {
            boardColor = '#FF7500';
            boardLabel = 'ESP32-S3 DevKit';
            moduleLabel = 'ESP32-S3';
            leftPins = [
                { label: '3V3', color: '#ff3b30', type: 'PWR' },
                { label: 'EN', color: '#555555', type: 'RST' },
                { label: 'GPIO4', color: '#ff9500', type: 'ADC' },
                { label: 'GPIO5', color: '#ff9500', type: 'ADC' },
                { label: 'GPIO6', color: '#ff9500', type: 'ADC' }
            ];
            rightPins = [
                { label: 'GND', color: '#111111', type: 'GND', textCol: '#fff' },
                { label: 'RX0', color: '#4cd964', type: 'UART', textCol: '#000' },
                { label: 'TX0', color: '#4cd964', type: 'UART', textCol: '#000' },
                { label: 'GPIO19', color: '#007aff', type: 'USB' },
                { label: 'GPIO20', color: '#007aff', type: 'USB' }
            ];
        } else if (boardId === 'Arduino Uno') {
            boardColor = '#00878f';
            boardLabel = 'Arduino Uno';
            moduleLabel = 'ATmega328P';
            leftPins = [
                { label: '5V', color: '#ff3b30', type: 'PWR' },
                { label: 'RESET', color: '#555555', type: 'RST' },
                { label: 'A0', color: '#ff9500', type: 'ADC' },
                { label: 'A1', color: '#ff9500', type: 'ADC' },
                { label: 'A2', color: '#ff9500', type: 'ADC' }
            ];
            rightPins = [
                { label: 'GND', color: '#111111', type: 'GND', textCol: '#fff' },
                { label: 'D13', color: '#007aff', type: 'SPI' },
                { label: 'D12', color: '#007aff', type: 'SPI' },
                { label: 'D11', color: '#007aff', type: 'SPI' },
                { label: 'D10', color: '#007aff', type: 'SPI' }
            ];
        } else if (boardId === 'Arduino Nano') {
            boardColor = '#00878f';
            boardLabel = 'Arduino Nano';
            moduleLabel = 'ATmega328P';
            leftPins = [
                { label: 'TX', color: '#4cd964', type: 'UART', textCol: '#000' },
                { label: 'RX', color: '#4cd964', type: 'UART', textCol: '#000' },
                { label: 'RESET', color: '#555555', type: 'RST' },
                { label: 'GND', color: '#111111', type: 'GND', textCol: '#fff' },
                { label: 'D2', color: '#ff9500', type: 'GPIO' }
            ];
            rightPins = [
                { label: 'VIN', color: '#ff3b30', type: 'PWR' },
                { label: 'GND', color: '#111111', type: 'GND', textCol: '#fff' },
                { label: 'RESET', color: '#555555', type: 'RST' },
                { label: '5V', color: '#ff3b30', type: 'PWR' },
                { label: 'A7', color: '#ff9500', type: 'ADC' }
            ];
        } else if (boardId === 'ESP31 MicroPython') {
            boardColor = '#663399';
            boardLabel = 'ESP31 Dev';
            moduleLabel = 'ESP31';
            leftPins = [
                { label: '3V3', color: '#ff3b30', type: 'PWR' },
                { label: 'RST', color: '#555555', type: 'RST' },
                { label: 'GPIO12', color: '#ff9500', type: 'GPIO' },
                { label: 'GPIO13', color: '#ff9500', type: 'GPIO' },
                { label: 'GPIO14', color: '#ff9500', type: 'GPIO' }
            ];
            rightPins = [
                { label: 'GND', color: '#111111', type: 'GND', textCol: '#fff' },
                { label: 'TXD', color: '#4cd964', type: 'UART', textCol: '#000' },
                { label: 'RXD', color: '#4cd964', type: 'UART', textCol: '#000' },
                { label: 'SDA', color: '#007aff', type: 'I2C' },
                { label: 'SCL', color: '#007aff', type: 'I2C' }
            ];
        } else if (boardId === 'Raspberry Pi Pico') {
            boardColor = '#00a2e8';
            boardLabel = 'RPi Pico';
            moduleLabel = 'RP2040';
            leftPins = [
                { label: 'GP0', color: '#ff9500', type: 'GPIO' },
                { label: 'GP1', color: '#ff9500', type: 'GPIO' },
                { label: 'GND', color: '#111111', type: 'GND', textCol: '#fff' },
                { label: 'GP2', color: '#ff9500', type: 'GPIO' },
                { label: 'GP3', color: '#ff9500', type: 'GPIO' }
            ];
            rightPins = [
                { label: 'VBUS', color: '#ff3b30', type: 'PWR' },
                { label: 'VSYS', color: '#ff3b30', type: 'PWR' },
                { label: 'GND', color: '#111111', type: 'GND', textCol: '#fff' },
                { label: '3V3_EN', color: '#555555', type: 'RST' },
                { label: '3V3_OUT', color: '#ff3b30', type: 'PWR' }
            ];
        } else if (boardId === 'ESP32DevKit') {
            boardColor = '#FF7500';
            boardLabel = 'ESP32 DevKit';
            moduleLabel = 'ESP32-WROOM';
            leftPins = [
                { label: '3V3', color: '#ff3b30', type: 'PWR' },
                { label: 'EN', color: '#555555', type: 'RST' },
                { label: 'GPIO36', color: '#ff9500', type: 'ADC' },
                { label: 'GPIO39', color: '#ff9500', type: 'ADC' },
                { label: 'GPIO34', color: '#ff9500', type: 'ADC' }
            ];
            rightPins = [
                { label: 'GND', color: '#111111', type: 'GND', textCol: '#fff' },
                { label: 'RX0', color: '#4cd964', type: 'UART', textCol: '#000' },
                { label: 'TX0', color: '#4cd964', type: 'UART', textCol: '#000' },
                { label: 'GPIO21', color: '#007aff', type: 'I2C' },
                { label: 'GPIO22', color: '#007aff', type: 'I2C' }
            ];
        }

        let svg = `<svg width="220" height="150" viewBox="0 0 220 150" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Board body -->
          <rect x="75" y="5" width="70" height="140" rx="6" fill="#1e1e1e" stroke="${boardColor}" stroke-width="1.5"/>
          <!-- Chip shield -->
          <rect x="85" y="15" width="50" height="35" rx="3" fill="#2d2d2d" stroke="#555" stroke-width="1"/>
          <text x="110" y="36" fill="#888" font-size="7" font-family="monospace" text-anchor="middle" font-weight="bold">${moduleLabel}</text>
          <text x="110" y="130" fill="#666" font-size="6" font-family="sans-serif" text-anchor="middle">${boardLabel}</text>
        `;

        // Render left pins & labels
        for (let i = 0; i < leftPins.length; i++) {
            const pin = leftPins[i];
            const cy = 60 + i * 16;
            svg += `
              <circle cx="80" cy="${cy}" r="2" fill="#ffd700"/>
              <rect x="5" y="${cy-6}" width="42" height="12" rx="3" fill="${pin.color}"/>
              <text x="26" y="${cy+2}" fill="${pin.textCol || '#fff'}" font-size="7" font-family="sans-serif" text-anchor="middle" font-weight="bold">${pin.label}</text>
              <line x1="47" y1="${cy}" x2="80" y2="${cy}" stroke="${pin.color}" stroke-width="0.8" stroke-dasharray="1 1"/>
            `;
        }

        // Render right pins & labels
        for (let i = 0; i < rightPins.length; i++) {
            const pin = rightPins[i];
            const cy = 60 + i * 16;
            svg += `
              <circle cx="140" cy="${cy}" r="2" fill="#ffd700"/>
              <rect x="173" y="${cy-6}" width="42" height="12" rx="3" fill="${pin.color}"/>
              <text x="194" y="${cy+2}" fill="${pin.textCol || '#fff'}" font-size="7" font-family="sans-serif" text-anchor="middle" font-weight="bold">${pin.label}</text>
              <line x1="140" y1="${cy}" x2="173" y2="${cy}" stroke="${pin.color}" stroke-width="0.8" stroke-dasharray="1 1"/>
            `;
        }

        svg += `</svg>`;
        return svg;
    }

    private showPinMapModal(boardId: string): void {
        const overlay = append(document.body, $('.pinmap-modal-overlay'));
        const modalContent = append(overlay, $('.pinmap-modal-content'));
        
        const svgContent = this.getPinMapSvg(boardId);
        modalContent.innerHTML = ttPolicy ? ttPolicy.createHTML(svgContent) as any : svgContent;
        
        const svgEl = modalContent.querySelector('svg');
        if (svgEl) {
            svgEl.setAttribute('width', '100%');
            svgEl.setAttribute('height', '100%');
        }

        // Trigger transition
        setTimeout(() => overlay.classList.add('active'), 0);

        let cleanClose: () => void;
        const clickListener = addDisposableListener(overlay, 'click', () => cleanClose());
        const escListener = addDisposableListener(window, 'keydown', (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                cleanClose();
            }
        });

        cleanClose = () => {
            clickListener.dispose();
            escListener.dispose();
            overlay.classList.remove('active');
            setTimeout(() => overlay.remove(), 250);
        };
    }
}