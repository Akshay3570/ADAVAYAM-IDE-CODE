/*---------------------------------------------------------------------------------------------
 *  Advayam Home Editor
 *--------------------------------------------------------------------------------------------*/

import { EditorPane } from '../../../browser/parts/editor/editorPane.js';
import { Dimension } from '../../../../base/browser/dom.js';
import { ITelemetryService } from '../../../../platform/telemetry/common/telemetry.js';
import { IThemeService } from '../../../../platform/theme/common/themeService.js';
import { IStorageService } from '../../../../platform/storage/common/storage.js';
import { IConfigurationService } from '../../../../platform/configuration/common/configuration.js';
import { IHostService } from '../../../services/host/browser/host.js';
import { IEditorGroup } from '../../../services/editor/common/editorGroupsService.js';
import { IFileService } from '../../../../platform/files/common/files.js';
import { IFileDialogService } from '../../../../platform/dialogs/common/dialogs.js';
import { IQuickInputService } from '../../../../platform/quickinput/common/quickInput.js';
import { INotificationService } from '../../../../platform/notification/common/notification.js';
import { ICommandService } from '../../../../platform/commands/common/commands.js';
import { VSBuffer } from '../../../../base/common/buffer.js';
import { ADVAYAM_BOARDS, createPlatformIOIni } from './advayamBoards.js';
import { createTrustedTypesPolicy } from '../../../../base/browser/trustedTypes.js';

import './media/advayamHome.css';

export class AdvayamHomeEditor extends EditorPane {

	public static readonly ID = 'workbench.editor.advayamHome';

	private container!: HTMLElement;
	private viewportEl!: HTMLElement;
	private trackEl!: HTMLElement;
	private dotsContainerEl!: HTMLElement;
	private prevBtnEl!: HTMLElement;
	private nextBtnEl!: HTMLElement;
	private currentIndex = 0;
	private visibleCards = 3;
	private readonly totalSlides = 6;
	private readonly gap = 32;

	constructor(
		group: IEditorGroup,
		@ITelemetryService telemetryService: ITelemetryService,
		@IThemeService themeService: IThemeService,
		@IStorageService storageService: IStorageService,
		@IConfigurationService private readonly configurationService: IConfigurationService,
		@IHostService private readonly hostService: IHostService,
		@IFileService private readonly fileService: IFileService,
		@IFileDialogService private readonly fileDialogService: IFileDialogService,
		@IQuickInputService private readonly quickInputService: IQuickInputService,
		@INotificationService private readonly notificationService: INotificationService,
		@ICommandService private readonly commandService: ICommandService
	) {
		super(AdvayamHomeEditor.ID, group, telemetryService, themeService, storageService);
	}

	protected override createEditor(parent: HTMLElement): void {
		this.container = document.createElement('div');
		this.container.classList.add('advayam-home');
		this.container.tabIndex = 0;

		const containerInner = document.createElement('div');
		containerInner.classList.add('advayam-container');

		// 1. Header Section
		const header = document.createElement('div');
		header.classList.add('advayam-header');

		const title = document.createElement('h1');
		title.classList.add('advayam-title');
		title.innerText = 'WELCOME';

		const subtitle = document.createElement('div');
		subtitle.classList.add('advayam-subtitle');
		subtitle.innerText = 'to Advayam IDE';

		header.appendChild(title);
		header.appendChild(subtitle);
		containerInner.appendChild(header);

		// 2. Carousel Container
		const carouselContainer = document.createElement('div');
		carouselContainer.classList.add('carousel-container');

		// Prev Button
		this.prevBtnEl = document.createElement('button');
		this.prevBtnEl.classList.add('carousel-nav', 'prev');
		this.prevBtnEl.innerText = '❮';
		carouselContainer.appendChild(this.prevBtnEl);

		// Viewport
		this.viewportEl = document.createElement('div');
		this.viewportEl.classList.add('carousel-viewport');

		// Track
		this.trackEl = document.createElement('div');
		this.trackEl.classList.add('carousel-track');

		const ttPolicy = createTrustedTypesPolicy('advayamHome', { createHTML: (value: string) => value });

		const slides = [
			{
				title: 'Intelligent Code Editor',
				icon: '</>',
				desc: 'Write and edit code with smart suggestions, syntax highlighting, and auto-completion.',
				mockup: `
					<div class="mockup-code-editor">
						<div class="mockup-editor-sidebar">
							<div class="sidebar-item active">main.cpp</div>
							<div class="sidebar-item">utils.h</div>
							<div class="sidebar-item">README.md</div>
						</div>
						<div class="mockup-editor-content-wrapper">
							<div class="mockup-editor-tabbar">
								<div class="mockup-editor-tab active">main.cpp</div>
							</div>
							<div class="mockup-editor-content">
								<div class="line-numbers">
									<div class="line-num">1</div>
									<div class="line-num">2</div>
									<div class="line-num">3</div>
									<div class="line-num">4</div>
									<div class="line-num">5</div>
									<div class="line-num">6</div>
								</div>
								<div class="code-lines">
									<div class="code-line"><span class="code-keyword">#include</span> <span class="code-string">&lt;stdio.h&gt;</span></div>
									<div class="code-line">&nbsp;</div>
									<div class="code-line"><span class="code-keyword">int</span> <span class="code-function">main</span>() {</div>
									<div class="code-line">&nbsp;&nbsp;&nbsp;&nbsp;<span class="code-function">printf</span>(<span class="code-string">"Hello, Ad</span></div>
									<div class="code-line">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="code-keyword">return</span> <span class="code-number">0</span>;</div>
									<div class="code-line">}</div>
								</div>
							</div>
						</div>
					</div>
				`
			},
			{
				title: 'Embedded Development',
				icon: '⚙',
				desc: 'Tools and features tailored for embedded systems development and debugging.',
				mockup: `
					<div class="mockup-embedded-dev">
						<div class="microchip-wrapper">
							<div class="microchip-pins-left">
								<span class="pin-line"></span>
								<span class="pin-line"></span>
								<span class="pin-line"></span>
								<span class="pin-line"></span>
							</div>
							<div class="microchip-body">
								<span class="chip-name" style="font-size: 7px; text-align: center; display: block; line-height: 1.1;">ESP32 S3 DevKit M1</span>
							</div>
							<div class="microchip-pins-right">
								<span class="pin-line"></span>
								<span class="pin-line"></span>
								<span class="pin-line"></span>
								<span class="pin-line"></span>
							</div>
						</div>
						<div class="serial-params">
							<div class="param-column">
								<span class="param-label">PORT:</span>
								<span class="param-value">ttyUSB0</span>
							</div>
							<div class="param-column">
								<span class="param-label">SPEED:</span>
								<span class="param-value">115200</span>
							</div>
						</div>
					</div>
				`
			},
			{
				title: 'Debugger & Registers',
				icon: '🐞',
				desc: 'Inspect hardware registers, variables, call stacks and peripherals in real-time.',
				mockup: `
					<div class="mockup-debugger">
						<div class="debugger-tabs">
							<span class="tab-item active">DEBUG</span>
							<span class="tab-item">VARIABLES</span>
							<span class="tab-item">PERIPHERALS</span>
						</div>
						<div class="debugger-cols">
							<div class="debug-col">
								<div class="col-title">CALL STACK</div>
								<div class="stack-item active">main()</div>
								<div class="stack-item">app_init()</div>
								<div class="stack-item">HAL_Delay()</div>
							</div>
							<div class="debug-col">
								<div class="col-title">REGISTERS</div>
								<div class="register-item"><span class="reg-name">R0</span> <span class="reg-val">0x00000000</span></div>
								<div class="register-item"><span class="reg-name">R1</span> <span class="reg-val">0x20000010</span></div>
								<div class="register-item"><span class="reg-name">PC</span> <span class="reg-val">0x08001234</span></div>
							</div>
						</div>
					</div>
				`
			},
			{
				title: 'Seamless Workflow',
				icon: '🛠',
				desc: 'Integrate build, flash, and debug steps into a single, seamless development flow.',
				mockup: `
					<div class="mockup-workflow">
						<div class="workflow-tabs">
							<span class="tab-item active">TERMINAL</span>
							<span class="tab-item">OUTPUT</span>
							<span class="tab-item">PROBLEMS</span>
						</div>
						<div class="workflow-terminal">
							<div class="term-line cmd">&gt; Executing task: platformio run</div>
							<div class="term-line">Processing esp32-s3 (platform: espressif32)</div>
							<div class="term-line">Tool Manager: Installing toolchain-xtensa</div>
							<div class="term-line">Compiling .pio/build/esp32-s3/src/main.o</div>
							<div class="term-line">Linking .pio/build/esp32-s3/firmware.bin</div>
							<div class="term-line success">[SUCCESS] Took 4.25 seconds</div>
						</div>
					</div>
				`
			},
			{
				title: 'AI Chat & Copilot',
				icon: '🤖',
				desc: 'Leverage AI-assisted coding to write better code faster with real-time suggestions.',
				mockup: `
					<div class="mockup-ai-chat">
						<div class="chat-header">Advayam Copilot</div>
						<div class="chat-messages">
							<div class="chat-bubble user">
								<span class="sender">You</span>
								<span class="text">How do I read analog values on ESP32?</span>
							</div>
							<div class="chat-bubble ai">
								<span class="sender">AI Assistant</span>
								<span class="text">Use <span class="inline-code">analogRead(pin)</span>. For example: <br/><span class="code-block">int val = analogRead(36);</span></span>
							</div>
						</div>
					</div>
				`
			},
			{
				title: 'Serial Monitor & Plotter',
				icon: '📈',
				desc: 'Visualize real-time telemetry and data streams directly from your target device.',
				mockup: `
					<div class="mockup-plotter">
						<div class="plotter-logs">
							<div class="log-line">[15:32:01] Temp: 24.5C, Hum: 60%</div>
							<div class="log-line">[15:32:02] Temp: 24.8C, Hum: 61%</div>
							<div class="log-line">[15:32:03] Temp: 25.1C, Hum: 59%</div>
						</div>
						<div class="plotter-chart">
							<svg viewBox="0 0 100 40" class="chart-svg">
								<path d="M 0,25 Q 15,5 30,22 T 60,15 T 90,30 T 100,10" fill="none" stroke="#FF7500" stroke-width="1.5"></path>
								<path d="M 0,25 Q 15,5 30,22 T 60,15 T 90,30 T 100,10 L 100,40 L 0,40 Z" fill="url(#chart-grad)" opacity="0.15"></path>
								<defs>
									<linearGradient id="chart-grad" x1="0%" y1="0%" x2="0%" y2="100%">
										<stop offset="0%" stop-color="#FF7500"></stop>
										<stop offset="100%" stop-color="#FF7500" stop-opacity="0"></stop>
									</linearGradient>
								</defs>
							</svg>
						</div>
					</div>
				`
			}
		];

		const indices = [0, 1, 2, 3, 4, 5];
		for (const idx of indices) {
			const slide = slides[idx];
			const card = document.createElement('div');
			card.classList.add('carousel-card');

			const cardHeader = document.createElement('div');
			cardHeader.classList.add('card-header');

			const cardIconContainer = document.createElement('div');
			cardIconContainer.classList.add('card-icon-container');
			const cardIcon = document.createElement('div');
			cardIcon.classList.add('card-icon');
			cardIcon.innerText = slide.icon;
			cardIconContainer.appendChild(cardIcon);
			cardHeader.appendChild(cardIconContainer);

			const cardTitleContainer = document.createElement('div');
			cardTitleContainer.classList.add('card-title-container');

			const cardTitle = document.createElement('div');
			cardTitle.classList.add('card-title');
			cardTitle.innerText = slide.title;
			cardTitleContainer.appendChild(cardTitle);

			const cardDesc = document.createElement('div');
			cardDesc.classList.add('card-desc');
			cardDesc.innerText = slide.desc;
			cardTitleContainer.appendChild(cardDesc);

			cardHeader.appendChild(cardTitleContainer);
			card.appendChild(cardHeader);

			const mockupContainer = document.createElement('div');
			mockupContainer.classList.add('mockup-container');
			mockupContainer.innerHTML = (ttPolicy ? ttPolicy.createHTML(slide.mockup) : slide.mockup) as string;
			card.appendChild(mockupContainer);

			this.trackEl.appendChild(card);
		}

		this.viewportEl.appendChild(this.trackEl);
		carouselContainer.appendChild(this.viewportEl);

		// Next Button
		this.nextBtnEl = document.createElement('button');
		this.nextBtnEl.classList.add('carousel-nav', 'next');
		this.nextBtnEl.innerText = '❯';
		carouselContainer.appendChild(this.nextBtnEl);

		containerInner.appendChild(carouselContainer);

		// 3. Dots Navigation
		this.dotsContainerEl = document.createElement('div');
		this.dotsContainerEl.classList.add('carousel-dots');
		containerInner.appendChild(this.dotsContainerEl);

		// 4. Onboarding Action
		const getStartedBtn = document.createElement('button');
		getStartedBtn.classList.add('get-started-btn');
		getStartedBtn.innerText = 'GET STARTED';
		containerInner.appendChild(getStartedBtn);

		this.container.appendChild(containerInner);
		parent.appendChild(this.container);

		// Event listeners
		this.prevBtnEl.addEventListener('click', () => this.slidePrev());
		this.nextBtnEl.addEventListener('click', () => this.slideNext());
		getStartedBtn.addEventListener('click', () => {
			this.commandService.executeCommand('advayam.openWizard');
		});
	}

	private slidePrev(): void {
		const maxIndex = this.totalSlides - this.visibleCards;
		if (this.currentIndex > 0) {
			this.slideTo(this.currentIndex - 1);
		} else {
			this.slideTo(maxIndex, true);
		}
	}

	private slideNext(): void {
		const maxIndex = this.totalSlides - this.visibleCards;
		if (this.currentIndex < maxIndex) {
			this.slideTo(this.currentIndex + 1);
		} else {
			this.slideTo(0, true);
		}
	}

	private slideTo(index: number, fast: boolean = false): void {
		const maxIndex = this.totalSlides - this.visibleCards;
		if (index < 0 || index > maxIndex) {
			return;
		}
		this.currentIndex = index;
		if (fast) {
			this.trackEl.style.transition = 'transform 0.18s ease-in-out';
			this.updateCarouselPosition();
			const onTransitionEnd = () => {
				this.trackEl.style.transition = '';
				this.trackEl.removeEventListener('transitionend', onTransitionEnd);
			};
			this.trackEl.addEventListener('transitionend', onTransitionEnd);
		} else {
			this.trackEl.style.transition = '';
			this.updateCarouselPosition();
		}
	}

	private updateCarouselPosition(): void {
		const viewportWidth = this.viewportEl.clientWidth;
		const cardWidth = (viewportWidth - (this.visibleCards - 1) * this.gap) / this.visibleCards;
		const offset = -this.currentIndex * (cardWidth + this.gap);
		this.trackEl.style.transform = `translateX(${offset}px)`;

		// Update dots
		const dots = this.dotsContainerEl.querySelectorAll('.carousel-dot');
		dots.forEach((dot, idx) => {
			if (idx === this.currentIndex) {
				dot.classList.add('active');
			} else {
				dot.classList.remove('active');
			}
		});

		this.prevBtnEl.classList.remove('disabled');
		this.nextBtnEl.classList.remove('disabled');
	}

	private renderDots(totalDots: number): void {
		this.dotsContainerEl.replaceChildren();
		for (let i = 0; i < totalDots; i++) {
			const dot = document.createElement('span');
			dot.classList.add('carousel-dot');
			if (i === this.currentIndex) {
				dot.classList.add('active');
			}
			dot.addEventListener('click', () => this.slideTo(i));
			this.dotsContainerEl.appendChild(dot);
		}
	}

	public async createNewProject(): Promise<void> {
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
			if (board.startsWith('ESP32') || board.startsWith('Arduino') || board.startsWith('ESP31')) {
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
			} else if (board === 'Raspberry Pi Pico' || board === 'RP2040') {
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


	override layout(dimension: Dimension): void {
		if (!this.container) {
			return;
		}
		this.container.style.width = `${dimension.width}px`;
		this.container.style.height = `${dimension.height}px`;

		const oldVisibleCards = this.visibleCards;
		if (dimension.width <= 600) {
			this.visibleCards = 1;
		} else if (dimension.width <= 900) {
			this.visibleCards = 2;
		} else {
			this.visibleCards = 3;
		}

		const maxIndex = this.totalSlides - this.visibleCards;
		if (this.currentIndex > maxIndex) {
			this.currentIndex = maxIndex;
		}

		const totalDots = maxIndex + 1;

		if (this.visibleCards !== oldVisibleCards || !this.dotsContainerEl.hasChildNodes()) {
			this.renderDots(totalDots);
		}

		const viewportWidth = this.viewportEl.clientWidth || (dimension.width - 120);
		const cardWidth = (viewportWidth - (this.visibleCards - 1) * this.gap) / this.visibleCards;
		const cards = this.trackEl.querySelectorAll('.carousel-card');
		cards.forEach(card => {
			(card as HTMLElement).style.width = `${cardWidth}px`;
		});

		this.updateCarouselPosition();
	}

	override focus(): void {
		this.container?.focus();
	}
}
