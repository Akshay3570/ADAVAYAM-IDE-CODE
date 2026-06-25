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
		id: 'ESP32DevKit',
		description: 'ESP32 DevKit V1 - Dual-Core WiFi/BT',
		platformio: {
			env: 'esp32dev',
			platform: 'espressif32',
			board: 'esp32dev',
			framework: 'arduino'
		}
	},
	{
		id: 'ESP32 S3 DevKit M1',
		description: 'ESP32-S3 DevKit - Dual-Core AI/USB',
		platformio: {
			env: 'esp32-s3-devkitc-1',
			platform: 'espressif32',
			board: 'esp32-s3-devkitc-1',
			framework: 'arduino'
		}
	},
	{
		id: 'Arduino Uno',
		description: 'Arduino Uno - ATmega328P',
		platformio: {
			env: 'uno',
			platform: 'atmelavr',
			board: 'uno',
			framework: 'arduino'
		}
	},
	{
		id: 'Arduino Nano',
		description: 'Arduino Nano - ATmega328P',
		platformio: {
			env: 'nanoatmega328',
			platform: 'atmelavr',
			board: 'nanoatmega328',
			framework: 'arduino'
		}
	},
	{
		id: 'ESP31 MicroPython',
		description: 'ESP31 - MicroPython Firmware',
		platformio: {
			env: 'esp12e',
			platform: 'espressif8266',
			board: 'esp12e',
			framework: 'arduino'
		}
	},
	{
		id: 'Raspberry Pi Pico',
		description: 'Raspberry Pi Pico - RP2040',
		platformio: {
			env: 'pico',
			platform: 'raspberrypi',
			board: 'pico',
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
