// import { Registry } from '../../../../platform/registry/common/platform.js';
// import { Extensions as ConfigurationExtensions } from '../../../../platform/configuration/common/configurationRegistry.js';
// import { EditorExtensions, IEditorFactoryRegistry, IEditorSerializer } from '../../../common/editor.js';
// import { EditorInput } from '../../../common/editor/editorInput.js';
// import { EditorPaneDescriptor, IEditorPaneRegistry } from '../../../browser/editor.js';
// import { SyncDescriptor } from '../../../../platform/instantiation/common/descriptors.js';
// import { AdvayamHomeEditor } from './advayamHomeEditor.js';
// import { AdvayamHomeInput } from './advayamHomeInput.js';
// import { IInstantiationService } from '../../../../platform/instantiation/common/instantiation.js';
// import type { IConfigurationRegistry } from '../../../../platform/configuration/common/configurationRegistry.js';
// import { Extensions as WorkbenchExtensions, IWorkbenchContributionsRegistry } from '../../../common/contributions.js';
// import { LifecyclePhase } from '../../../services/lifecycle/common/lifecycle.js';

// import { ViewContainerLocation, IViewContainersRegistry, Extensions as ViewExtensions, IViewsRegistry } from '../../../common/views.js';
// import { ViewPaneContainer } from '../../../browser/parts/views/viewPaneContainer.js';
// import { registerIcon } from '../../../../platform/theme/common/iconRegistry.js';
// import { Codicon } from '../../../../base/common/codicons.js';
// import { localize2 } from '../../../../nls.js';
// import { BoardManagerView } from './views/boardManagerView.js';
// import { BoardDetailsView } from './views/boardDetailsView.js';
// import { ProjectInfoView, QuickActionsView, RecentProjectsView } from './views/projectInfoView.js';
// import { AdvayamBuildContribution } from './advayamBuild.contribution.js';

// import './media/advayamWorkbench.css';

// console.log('ADVAYAM CONFIG LOADED');

// const configurationRegistry =
//     Registry.as<IConfigurationRegistry>(ConfigurationExtensions.Configuration);

// configurationRegistry.registerConfiguration({
//     id: 'advayam',
//     title: 'Advayam',
//     properties: {
//         'advayam.board': {
//             type: 'string',
//             default: '',
//             description: 'Selected board for Advayam extension'
//         }
//     }
// });

// Registry.as<IEditorPaneRegistry>(EditorExtensions.EditorPane).registerEditorPane(
// 	EditorPaneDescriptor.create(
// 		AdvayamHomeEditor,
// 		AdvayamHomeEditor.ID,
// 		'Advayam'
// 	),
// 	[
// 		new SyncDescriptor(AdvayamHomeInput)
// 	]
// );

// class AdvayamHomeInputSerializer implements IEditorSerializer {
// 	canSerialize(editorInput: EditorInput): boolean {
// 		return true;
// 	}

// 	serialize(editorInput: EditorInput): string | undefined {
// 		return '{}';
// 	}

// 	deserialize(instantiationService: IInstantiationService, serializedEditorInput: string): EditorInput | undefined {
// 		return instantiationService.createInstance(AdvayamHomeInput);
// 	}
// }

// Registry.as<IEditorFactoryRegistry>(EditorExtensions.EditorFactory)
// 	.registerEditorSerializer(AdvayamHomeInput.ID, AdvayamHomeInputSerializer);

// Registry.as<IWorkbenchContributionsRegistry>(WorkbenchExtensions.Workbench)
// 	.registerWorkbenchContribution(AdvayamBuildContribution, LifecyclePhase.Restored);

// // Register Custom View Containers and View Panes

// const boardIcon = registerIcon('board-icon', Codicon.circuitBoard, 'Board view icon');
// const projectIcon = registerIcon('project-icon', Codicon.folder, 'Project view icon');

// const BOARD_MANAGER_CONTAINER = Registry.as<IViewContainersRegistry>(ViewExtensions.ViewContainersRegistry).registerViewContainer({
//     id: 'advayam.boardManagerContainer',
//     title: localize2('advayam.boardManager', 'Board Manager'),
//     icon: boardIcon,
//     order: 1,
//     ctorDescriptor: new SyncDescriptor(ViewPaneContainer, ['advayam.boardManagerContainer', { mergeViewWithContainerWhenSingleView: false }]),
//     storageId: 'advayam.boardManagerContainer.storage',
// }, ViewContainerLocation.Sidebar);

// Registry.as<IViewsRegistry>(ViewExtensions.ViewsRegistry).registerViews([
// 	{
// 		id: BoardManagerView.ID,
// 		name: localize2('advayam.boardManager', 'Board Manager'),
// 		ctorDescriptor: new SyncDescriptor(BoardManagerView),
// 		canToggleVisibility: true,
// 		canMoveView: true
// 	},
// 	{
// 		id: BoardDetailsView.ID,
// 		name: localize2('advayam.boardDetails', 'Board Details'),
// 		ctorDescriptor: new SyncDescriptor(BoardDetailsView),
// 		canToggleVisibility: true,
// 		canMoveView: true
// 	}
// ], BOARD_MANAGER_CONTAINER);

// const PROJECT_INFO_CONTAINER = Registry.as<IViewContainersRegistry>(ViewExtensions.ViewContainersRegistry).registerViewContainer({
//     id: 'advayam.projectInfoContainer',
//     title: localize2('advayam.projectInfo', 'Project Info'),
//     icon: projectIcon,
//     order: 1,
//     ctorDescriptor: new SyncDescriptor(ViewPaneContainer, ['advayam.projectInfoContainer', { mergeViewWithContainerWhenSingleView: false }]),
//     storageId: 'advayam.projectInfoContainer.storage',
// }, ViewContainerLocation.AuxiliaryBar);

// Registry.as<IViewsRegistry>(ViewExtensions.ViewsRegistry).registerViews([
//     {
//         id: ProjectInfoView.ID,
//         name: localize2('advayam.projectInfo', 'Project Info'),
//         ctorDescriptor: new SyncDescriptor(ProjectInfoView),
//         canToggleVisibility: true,
//         canMoveView: true
//     },
//     {
//         id: QuickActionsView.ID,
//         name: localize2('advayam.quickActions', 'Quick Actions'),
//         ctorDescriptor: new SyncDescriptor(QuickActionsView),
//         canToggleVisibility: true,
//         canMoveView: true
//     },
//     {
//         id: RecentProjectsView.ID,
//         name: localize2('advayam.recentProjects', 'Recent Projects'),
//         ctorDescriptor: new SyncDescriptor(RecentProjectsView),
//         canToggleVisibility: true,
//         canMoveView: true
//     }
// ], PROJECT_INFO_CONTAINER);


import { Registry } from '../../../../platform/registry/common/platform.js';
import { Extensions as ConfigurationExtensions } from '../../../../platform/configuration/common/configurationRegistry.js';
import { EditorExtensions, IEditorFactoryRegistry, IEditorSerializer } from '../../../common/editor.js';
import { EditorInput } from '../../../common/editor/editorInput.js';
import { EditorPaneDescriptor, IEditorPaneRegistry } from '../../../browser/editor.js';
import { SyncDescriptor } from '../../../../platform/instantiation/common/descriptors.js';
import { AdvayamHomeEditor } from './advayamHomeEditor.js';
import { AdvayamHomeInput } from './advayamHomeInput.js';
import { IInstantiationService } from '../../../../platform/instantiation/common/instantiation.js';
import type { IConfigurationRegistry } from '../../../../platform/configuration/common/configurationRegistry.js';
import { IContextKeyService } from '../../../../platform/contextkey/common/contextkey.js';
import { IConfigurationService } from '../../../../platform/configuration/common/configuration.js';
import { registerWorkbenchContribution2, WorkbenchPhase } from '../../../common/contributions.js';
import { Disposable } from '../../../../base/common/lifecycle.js';

import { ViewContainerLocation, IViewContainersRegistry, Extensions as ViewExtensions, IViewsRegistry } from '../../../common/views.js';
import { ViewPaneContainer } from '../../../browser/parts/views/viewPaneContainer.js';
import { registerIcon } from '../../../../platform/theme/common/iconRegistry.js';
import { Codicon } from '../../../../base/common/codicons.js';
import { localize2 } from '../../../../nls.js';
import { BoardManagerView } from './views/boardManagerView.js';
import { BoardDetailsView } from './views/boardDetailsView.js';
import { ProjectInfoView, QuickActionsView, RecentProjectsView } from './views/projectInfoView.js';

import { WorkspaceFolderCountContext } from '../../../common/contextkeys.js';
import './media/advayamWorkbench.css';
import './advayamMenuContribution.js';

console.log('ADVAYAM CONFIG LOADED');

const configurationRegistry =
    Registry.as<IConfigurationRegistry>(ConfigurationExtensions.Configuration);

configurationRegistry.registerConfiguration({
    id: 'advayam',
    title: 'Advayam',
    properties: {
        'advayam.board': {
            type: 'string',
            default: '',
            description: 'Selected board for Advayam extension'
        },
        'advayam.port': {
            type: 'string',
            default: '',
            description: 'Selected port for Advayam extension'
        },
        'advayam.availablePorts': {
            type: 'array',
            items: {
                type: 'string'
            },
            default: [
                'COM3',
                'COM4',
                'COM5',
                '/dev/ttyUSB0',
                '/dev/ttyACM0',
                '/dev/cu.usbserial-1410'
            ],
            description: 'Available ports for Advayam extension'
        },
        'advayam.boardPorts': {
            type: 'object',
            default: {},
            description: 'Mapping of selected ports per board'
        }
    }
});

Registry.as<IEditorPaneRegistry>(EditorExtensions.EditorPane).registerEditorPane(
	EditorPaneDescriptor.create(
		AdvayamHomeEditor,
		AdvayamHomeEditor.ID,
		'Advayam'
	),
	[
		new SyncDescriptor(AdvayamHomeInput)
	]
);

class AdvayamHomeInputSerializer implements IEditorSerializer {
	canSerialize(editorInput: EditorInput): boolean {
		return true;
	}

	serialize(editorInput: EditorInput): string | undefined {
		return '{}';
	}

	deserialize(instantiationService: IInstantiationService, serializedEditorInput: string): EditorInput | undefined {
		return instantiationService.createInstance(AdvayamHomeInput);
	}
}

Registry.as<IEditorFactoryRegistry>(EditorExtensions.EditorFactory)
	.registerEditorSerializer(AdvayamHomeInput.ID, AdvayamHomeInputSerializer);

// Register Custom View Containers and View Panes

const boardIcon = registerIcon('board-icon', Codicon.circuitBoard, 'Board view icon');
const projectIcon = registerIcon('project-icon', Codicon.folder, 'Project view icon');

const BOARD_MANAGER_CONTAINER = Registry.as<IViewContainersRegistry>(ViewExtensions.ViewContainersRegistry).registerViewContainer({
    id: 'advayam.boardManagerContainer',
    title: localize2('advayam.boardManager', 'Board Manager'),
    icon: boardIcon,
    order: 1,
    ctorDescriptor: new SyncDescriptor(ViewPaneContainer, ['advayam.boardManagerContainer', { mergeViewWithContainerWhenSingleView: false }]),
    storageId: 'advayam.boardManagerContainer.storage',
}, ViewContainerLocation.Sidebar);

Registry.as<IViewsRegistry>(ViewExtensions.ViewsRegistry).registerViews([
	{
		id: BoardManagerView.ID,
		name: localize2('advayam.boardManager', 'Board Manager'),
		ctorDescriptor: new SyncDescriptor(BoardManagerView),
		canToggleVisibility: true,
		canMoveView: true
	},
	{
		id: ProjectInfoView.ID,
		name: localize2('advayam.projectInfo', 'Project Info'),
		ctorDescriptor: new SyncDescriptor(ProjectInfoView),
		canToggleVisibility: true,
		canMoveView: true,
		when: WorkspaceFolderCountContext.notEqualsTo('0')
	},
	{
		id: BoardDetailsView.ID,
		name: localize2('advayam.boardDetails', 'Board Details'),
		ctorDescriptor: new SyncDescriptor(BoardDetailsView),
		canToggleVisibility: true,
		canMoveView: true
	}
], BOARD_MANAGER_CONTAINER);

const PROJECT_INFO_CONTAINER = Registry.as<IViewContainersRegistry>(ViewExtensions.ViewContainersRegistry).registerViewContainer({
    id: 'advayam.projectInfoContainer',
    title: localize2('advayam.projectInfo', 'Project Info'),
    icon: projectIcon,
    order: 1,
    ctorDescriptor: new SyncDescriptor(ViewPaneContainer, ['advayam.projectInfoContainer', { mergeViewWithContainerWhenSingleView: false }]),
    storageId: 'advayam.projectInfoContainer.storage',
}, ViewContainerLocation.AuxiliaryBar);

Registry.as<IViewsRegistry>(ViewExtensions.ViewsRegistry).registerViews([
    {
        id: QuickActionsView.ID,
        name: localize2('advayam.quickActions', 'Quick Actions'),
        ctorDescriptor: new SyncDescriptor(QuickActionsView),
        canToggleVisibility: true,
        canMoveView: true
    },
    {
        id: RecentProjectsView.ID,
        name: localize2('advayam.recentProjects', 'Recent Projects'),
        ctorDescriptor: new SyncDescriptor(RecentProjectsView),
        canToggleVisibility: true,
        canMoveView: true
    }
], PROJECT_INFO_CONTAINER);

class AdvayamContextKeyController extends Disposable {
	constructor(
		@IContextKeyService private readonly contextKeyService: IContextKeyService,
		@IConfigurationService private readonly configurationService: IConfigurationService,
	) {
		super();
		this.updateKeys();
		this._register(this.configurationService.onDidChangeConfiguration(e => {
			if (e.affectsConfiguration('advayam.board')) {
				const board = this.configurationService.getValue<string>('advayam.board');
				const boardPorts = this.configurationService.getValue<Record<string, string>>('advayam.boardPorts') || {};
				const port = boardPorts[board] || '';
				if (this.configurationService.getValue<string>('advayam.port') !== port) {
					this.configurationService.updateValue('advayam.port', port);
				}
			}
			if (e.affectsConfiguration('advayam.port')) {
				const board = this.configurationService.getValue<string>('advayam.board');
				const port = this.configurationService.getValue<string>('advayam.port');
				if (board) {
					const boardPorts = { ...(this.configurationService.getValue<Record<string, string>>('advayam.boardPorts') || {}) };
					if (boardPorts[board] !== port) {
						boardPorts[board] = port;
						this.configurationService.updateValue('advayam.boardPorts', boardPorts);
					}
				}
			}
			if (e.affectsConfiguration('advayam.availablePorts') || e.affectsConfiguration('advayam.board') || e.affectsConfiguration('advayam.port') || e.affectsConfiguration('advayam.boardPorts')) {
				this.updateKeys();
			}
		}));
	}

	private updateKeys(): void {
		const board = this.configurationService.getValue<string>('advayam.board') || '';
		const boardPorts = this.configurationService.getValue<Record<string, string>>('advayam.boardPorts') || {};
		const allPorts = [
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
		for (const port of allPorts) {
			const keyId = `advayam.portAvailable.${port.replace(/[^a-zA-Z0-9]/g, '_')}`;
			
			// A port is selectable if it is NOT used by any other board
			let usedByOtherBoard = false;
			for (const otherBoardId of Object.keys(boardPorts)) {
				if (otherBoardId !== board && boardPorts[otherBoardId] === port) {
					usedByOtherBoard = true;
					break;
				}
			}
			
			this.contextKeyService.createKey<boolean>(keyId, !usedByOtherBoard);
		}
	}
}

registerWorkbenchContribution2('advayam.contextKeyController', AdvayamContextKeyController, WorkbenchPhase.BlockRestore);

