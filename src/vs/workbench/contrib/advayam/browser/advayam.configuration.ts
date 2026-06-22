console.log('ADVAYAM LOADED');

import { CommandsRegistry } from '../../../../platform/commands/common/commands.js';
import { MenuRegistry, MenuId } from '../../../../platform/actions/common/actions.js';
import { IQuickInputService } from '../../../../platform/quickinput/common/quickInput.js';
import { IConfigurationService } from '../../../../platform/configuration/common/configuration.js';


CommandsRegistry.registerCommand(
    'advayam.selectBoard',
    async accessor => {

        const quickInputService =
            accessor.get(IQuickInputService);

        const configurationService =
            accessor.get(IConfigurationService);

        const selectedBoard =
            await quickInputService.pick(
                [
                    {
                        label: 'ESP32',
                        description: 'WiFi + Bluetooth'
                    },
                    {
                        label: 'ESP32-S3',
                        description: 'WiFi + Bluetooth + USB'
                    },
                    {
                        label: 'RP2040',
                        description: 'Dual-Core Cortex-M0+'
                    },
                    {
                        label: 'STM32H563',
                        description: 'ARM Cortex-M33'
                    }
                ],
                {
                    placeHolder: 'Select an Advayam board'
                }
            );

        if (!selectedBoard) {
            return;
        }

        await configurationService.updateValue(
            'advayam.board',
            selectedBoard.label
        );

        console.log(
            'Saved board:',
            selectedBoard.label
        );
    }
);

CommandsRegistry.registerCommand(
    'advayam.showBoard',
    accessor => {

        const configurationService =
            accessor.get(IConfigurationService);

        const board =
            configurationService.getValue<string>(
                'advayam.board'
            );

        console.log(
            'Current board:',
            board
        );
    }
);

MenuRegistry.appendMenuItem(
    MenuId.CommandPalette,
    {
        command: {
            id: 'advayam.selectBoard',
            title: 'Advayam: Select Board'
        }
    }
);

MenuRegistry.appendMenuItem(
    MenuId.CommandPalette,
    {
        command: {
            id: 'advayam.showBoard',
            title: 'Advayam: Show Selected Board'
        }
    }
);

console.log('ADVAYAM COMMANDS REGISTERED');
