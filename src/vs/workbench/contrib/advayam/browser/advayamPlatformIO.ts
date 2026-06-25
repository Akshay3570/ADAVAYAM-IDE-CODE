import { joinPath } from '../../../../base/common/resources.js';
import { URI } from '../../../../base/common/uri.js';
import { IFileService } from '../../../../platform/files/common/files.js';
import { IPathService } from '../../../services/path/common/pathService.js';

let detectedPlatformIOExecutable: URI | undefined;

export async function detectPlatformIOExecutable(pathService: IPathService, fileService: IFileService): Promise<URI | undefined> {
	const candidate = joinPath(pathService.userHome({ preferLocal: true }), '.platformio', 'penv', 'Scripts', 'pio.exe');
	if (await fileService.exists(candidate)) {
		detectedPlatformIOExecutable = candidate;
		return candidate;
	}

	detectedPlatformIOExecutable = undefined;
	return undefined;
}

export function getDetectedPlatformIOExecutable(): URI | undefined {
	return detectedPlatformIOExecutable;
}
