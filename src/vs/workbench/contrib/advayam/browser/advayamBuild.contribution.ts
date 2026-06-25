import { Disposable } from '../../../../base/common/lifecycle.js';
import { IFileService } from '../../../../platform/files/common/files.js';
import { INotificationService } from '../../../../platform/notification/common/notification.js';
import { IWorkbenchContribution } from '../../../common/contributions.js';
import { IPathService } from '../../../services/path/common/pathService.js';
import { detectPlatformIOExecutable } from './advayamPlatformIO.js';

export class AdvayamBuildContribution extends Disposable implements IWorkbenchContribution {
	constructor(
		@IPathService pathService: IPathService,
		@IFileService fileService: IFileService,
		@INotificationService notificationService: INotificationService
	) {
		super();

		detectPlatformIOExecutable(pathService, fileService).then(executable => {
			if (!executable) {
				notificationService.warn('PlatformIO Core not detected. Please install PlatformIO Core to build embedded projects.');
			}
		});
	}
}
