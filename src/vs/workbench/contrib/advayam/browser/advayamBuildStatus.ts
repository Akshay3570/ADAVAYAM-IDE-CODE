import { Emitter, Event } from '../../../../base/common/event.js';
import { URI } from '../../../../base/common/uri.js';

export type AdvayamBuildState = 'idle' | 'running' | 'success' | 'failed';

export interface AdvayamBuildStatus {
	readonly state: AdvayamBuildState;
	readonly workspaceUri?: URI;
	readonly completedAt?: Date;
}

class AdvayamBuildStatusStore {
	private readonly _onDidChangeStatus = new Emitter<AdvayamBuildStatus>();
	readonly onDidChangeStatus: Event<AdvayamBuildStatus> = this._onDidChangeStatus.event;

	private status: AdvayamBuildStatus = { state: 'idle' };

	getStatus(): AdvayamBuildStatus {
		return this.status;
	}

	setStatus(status: AdvayamBuildStatus): void {
		this.status = status;
		this._onDidChangeStatus.fire(status);
	}
}

export const advayamBuildStatusStore = new AdvayamBuildStatusStore();
