# Startup Page Redirection Instructions

This document outlines the steps required to configure the Advayam IDE so that the Welcome Page is shown only once on the first launch (post-installation), and subsequent window/instance startups open the Advayam Project Wizard.

---

## Instructions

### Step 1: Open the target file
Locate and open:
[`src/vs/workbench/contrib/welcomeGettingStarted/browser/startupPage.ts`](file:///c:/Users/Akshay/Desktop/vscode-git2/ADAVAYAM-IDE-CODE-main/src/vs/workbench/contrib/welcomeGettingStarted/browser/startupPage.ts)

### Step 2: Locate `openGettingStarted`
Navigate to the `openGettingStarted` method around line 230:

```typescript
	private async openGettingStarted(showTelemetryNotice?: boolean) {
		const editor = this.editorService.activeEditor;

		// Ensure that the welcome editor won't get opened more than once
		if (editor?.typeId === AdvayamHomeInput.ID || this.editorService.editors.some(e => e.typeId === AdvayamHomeInput.ID)) {
			return;
		}

		this.editorService.openEditor({
			resource: AdvayamHomeInput.RESOURCE,
			options: {
				index: editor ? 0 : undefined,
				pinned: false,
				preserveFocus: this.shouldPreserveFocus()
			},
		});
	}
```

### Step 3: Implement redirect logic
Replace the `openGettingStarted` method with the following code:

```typescript
	private async openGettingStarted(showTelemetryNotice?: boolean) {
		const editor = this.editorService.activeEditor;

		// Check if the Advayam welcome page has already been shown
		const welcomeShown = this.storageService.getBoolean('advayam.welcomePageShown', StorageScope.APPLICATION, false);

		if (!welcomeShown) {
			// First-time run: mark as shown globally and open the welcome editor
			this.storageService.store('advayam.welcomePageShown', true, StorageScope.APPLICATION, StorageTarget.USER);

			if (editor?.typeId === AdvayamHomeInput.ID || this.editorService.editors.some(e => e.typeId === AdvayamHomeInput.ID)) {
				return;
			}

			await this.editorService.openEditor({
				resource: AdvayamHomeInput.RESOURCE,
				options: {
					index: editor ? 0 : undefined,
					pinned: false,
					preserveFocus: this.shouldPreserveFocus()
				},
			});
		} else {
			// Subsequent runs / new windows: open the Advayam Project Wizard instead
			await this.commandService.executeCommand('advayam.openWizard');
		}
	}
```

---

## Technical Details

1. **`StorageScope.APPLICATION`**: Ensures that the flag is persistent globally across all workspace windows, folders, and empty window states.
2. **`StorageTarget.USER`**: Stores the key permanently in the user profile so it persists across updates and IDE restarts.
3. **`this.commandService.executeCommand('advayam.openWizard')`**: Intercepts the startup sequence after the first-time run, presenting the project wizard instead of reloading the Welcome page.
