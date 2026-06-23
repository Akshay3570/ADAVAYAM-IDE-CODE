export interface AdvayamBoardDefinition {
	readonly id: string;
	readonly description: string;
	readonly platformio: {
		readonly env: string;
		readonly platform: string;
		readonly board: string;
		readonly framework: string;
	};
}

export const ADVAYAM_BOARDS: readonly AdvayamBoardDefinition[] = [
	{
		id: 'ESP32',
		description: 'WiFi + Bluetooth',
		platformio: {
			env: 'esp32dev',
			platform: 'espressif32',
			board: 'esp32dev',
			framework: 'arduino'
		}
	},
	{
		id: 'ESP32-S3',
		description: 'WiFi + Bluetooth + USB',
		platformio: {
			env: 'esp32-s3-devkitc-1',
			platform: 'espressif32',
			board: 'esp32-s3-devkitc-1',
			framework: 'arduino'
		}
	},
	{
		id: 'RP2040',
		description: 'Dual-Core Cortex-M0+',
		platformio: {
			env: 'pico',
			platform: 'raspberrypi',
			board: 'pico',
			framework: 'arduino'
		}
	},
	{
		id: 'STM32H563',
		description: 'ARM Cortex-M33',
		platformio: {
			env: 'stm32h563zi',
			platform: 'ststm32',
			board: 'nucleo_h563zi',
			framework: 'arduino'
		}
	}
];

export function getAdvayamBoardDefinition(boardId: string | undefined): AdvayamBoardDefinition {
	return ADVAYAM_BOARDS.find(board => board.id === boardId) ?? ADVAYAM_BOARDS[0];
}

export function createPlatformIOIni(boardId: string | undefined): string {
	const { platformio } = getAdvayamBoardDefinition(boardId);

	return `[env:${platformio.env}]
platform = ${platformio.platform}
board = ${platformio.board}
framework = ${platformio.framework}
`;
}
