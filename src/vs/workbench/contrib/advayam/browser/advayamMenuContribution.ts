import { ContextKeyExpr } from '../../../../platform/contextkey/common/contextkey.js';
import { IConfigurationService } from '../../../../platform/configuration/common/configuration.js';
import { localize } from '../../../../nls.js';
import { MenuId, MenuRegistry } from '../../../../platform/actions/common/actions.js';
import { CommandsRegistry } from '../../../../platform/commands/common/commands.js';

export const MenubarChangePortMenu = new MenuId('MenubarChangePortMenu');

MenuRegistry.appendMenuItem(MenuId.MenubarSelectionMenu, {
	submenu: MenubarChangePortMenu,
	title: localize('changePort', 'Change Port'),
	group: '1_basic',
	order: 0
});

const ports = [
	'COM1',
	'COM2',
	'COM3',
	'COM4',
	'COM5',
	'COM9',
	'/dev/ttyUSB0',
	'/dev/ttyACM0',
	'/dev/cu.usbserial-1410'
];

for (const port of ports) {
	const commandId = `advayam.changePortTo.${port.replace(/[^a-zA-Z0-9]/g, '_')}`;
	
	CommandsRegistry.registerCommand(
		commandId,
		async accessor => {
			const configurationService = accessor.get(IConfigurationService);
			await configurationService.updateValue('advayam.port', port);
			console.log('Saved port:', port);
		}
	);


	const isAvailableKey = `advayam.portAvailable.${port.replace(/[^a-zA-Z0-9]/g, '_')}`;

	MenuRegistry.appendMenuItem(MenubarChangePortMenu, {
		command: {
			id: commandId,
			title: port,
			toggled: ContextKeyExpr.equals('config.advayam.port', port),
			precondition: ContextKeyExpr.has(isAvailableKey)
		}
	});
}