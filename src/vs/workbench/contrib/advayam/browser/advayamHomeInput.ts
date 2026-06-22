/*---------------------------------------------------------------------------------------------
 *  Advayam Home Input
 *--------------------------------------------------------------------------------------------*/

import { EditorInput } from '../../../common/editor/editorInput.js';
import { IUntypedEditorInput } from '../../../common/editor.js';
import { URI } from '../../../../base/common/uri.js';

export class AdvayamHomeInput extends EditorInput {

	public static readonly ID = 'workbench.editor.advayamHome';

	public static readonly RESOURCE = URI.parse('advayam://home');

	override get typeId(): string {
		return AdvayamHomeInput.ID;
	}

	override get editorId(): string | undefined {
		return 'workbench.editor.advayamHome';
	}

	override getName(): string {
		return 'Advayam';
	}

	override get resource(): URI {
		return AdvayamHomeInput.RESOURCE;
	}

	override matches(other: EditorInput | IUntypedEditorInput): boolean {

		if (!other) {
			return false;
		}

		if (this === other) {
			return true;
		}

		return other instanceof AdvayamHomeInput;
	}
}
