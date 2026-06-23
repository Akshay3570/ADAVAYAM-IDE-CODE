console.log('ADVAYAM LOADED');

import { CommandsRegistry } from '../../../../platform/commands/common/commands.js';
import { MenuRegistry, MenuId } from '../../../../platform/actions/common/actions.js';
import { IQuickInputService } from '../../../../platform/quickinput/common/quickInput.js';
import { IConfigurationService } from '../../../../platform/configuration/common/configuration.js';
import { IFileService } from '../../../../platform/files/common/files.js';
import { INotificationService } from '../../../../platform/notification/common/notification.js';
import { ITerminalGroupService, ITerminalService } from '../../terminal/browser/terminal.js';
import { IWorkspaceContextService } from '../../../../platform/workspace/common/workspace.js';
import { IPathService } from '../../../services/path/common/pathService.js';
import { joinPath } from '../../../../base/common/resources.js';
import { detectPlatformIOExecutable, getDetectedPlatformIOExecutable } from './advayamPlatformIO.js';
import { advayamBuildStatusStore } from './advayamBuildStatus.js';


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

CommandsRegistry.registerCommand(
    'advayam.buildProject',
    async accessor => {
        const workspaceContextService = accessor.get(IWorkspaceContextService);
        const fileService = accessor.get(IFileService);
        const pathService = accessor.get(IPathService);
        const notificationService = accessor.get(INotificationService);
        const terminalService = accessor.get(ITerminalService);
        const terminalGroupService = accessor.get(ITerminalGroupService);

        const workspace = workspaceContextService.getWorkspace();
        const workspaceFolder = workspace.folders[0];
        if (!workspaceFolder) {
            notificationService.warn('Open an Advayam project folder before building.');
            return;
        }

        const platformioIni = joinPath(workspaceFolder.uri, 'platformio.ini');
        if (!await fileService.exists(platformioIni)) {
            notificationService.error('platformio.ini was not found in the current project. Create or reopen an Advayam PlatformIO project.');
            return;
        }

        const platformIOExecutable = getDetectedPlatformIOExecutable() ?? await detectPlatformIOExecutable(pathService, fileService);
        if (!platformIOExecutable) {
            notificationService.error('PlatformIO Core not detected. Please install PlatformIO Core to build embedded projects.');
            return;
        }

        advayamBuildStatusStore.setStatus({
            state: 'running',
            workspaceUri: workspaceFolder.uri
        });

        const terminal = await terminalService.createTerminal({
            config: {
                name: 'Advayam Build',
                executable: platformIOExecutable.fsPath,
                args: ['run'],
                cwd: workspaceFolder.uri,
                waitOnExit: true,
                initialText: `Advayam build: ${platformIOExecutable.fsPath} run`
            }
        });

        terminalService.setActiveInstance(terminal);
        await terminalGroupService.showPanel(true);

        terminal.store.add(terminal.onExit(exitCode => {
            const succeeded = exitCode === 0;
            advayamBuildStatusStore.setStatus({
                state: succeeded ? 'success' : 'failed',
                workspaceUri: workspaceFolder.uri,
                completedAt: new Date()
            });

            if (succeeded) {
                notificationService.info('Advayam build completed successfully.');
            } else {
                notificationService.error('Advayam build failed. See the Advayam Build terminal for details.');
            }
        }));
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

MenuRegistry.appendMenuItem(
    MenuId.CommandPalette,
    {
        command: {
            id: 'advayam.buildProject',
            title: 'Advayam: Build Project'
        }
    }
);


console.log('ADVAYAM COMMANDS REGISTERED');
