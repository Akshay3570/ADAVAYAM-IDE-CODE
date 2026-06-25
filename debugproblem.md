# 🔍 Debugging & Extensions Resolution for Advayam IDE

This document details the issues identified and the steps taken to resolve the issues where:
1. **Extensions were not appearing or searchable** in the Extensions pane.
2. **Debuggers and proprietary extensions** (like the C/C++ tools, Python, and Copilot) were not loading, activating, or displaying in Advayam IDE.

---

## 📋 Problem 1: Extensions Gallery Not Searchable/Empty

### Cause:
By default, custom forks of VS Code (VS Code OSS) do not link to the official Microsoft VS Code Extension Marketplace. The Marketplace API endpoints are omitted, resulting in an empty extensions view with no search results.

### Resolution:
Add the official Microsoft Extensions Gallery endpoints inside the main configuration file, `product.json`.

### Steps:
1. Open [product.json](file:///c:/Users/Akshay/Desktop/vscode-git2/advayam-ide/product.json) in the root of the project.
2. Add the `"extensionsGallery"` configuration block:
   ```json
   "extensionsGallery": {
       "serviceUrl": "https://marketplace.visualstudio.com/_apis/public/gallery",
       "cacheUrl": "https://vscode.blob.core.windows.net/gallery/index",
       "itemUrl": "https://marketplace.visualstudio.com/items"
   }
   ```

---

## 📋 Problem 2: Debuggers & Proprietary Extensions Not Loading / Activating

### Cause:
Many official Microsoft extensions (including debuggers like `ms-vscode.cpptools` for C/C++ debugging, Python, or Copilot) query the VS Code Environment API `vscode.env.appName`. If this property returns anything other than `"Visual Studio Code"` (e.g. returning `"Advayam"` or `"Advayam IDE"`), these extensions will refuse to activate, run their debugger servers, or show up at all.

### Resolution:
Override and spoof the `appName` API property inside VS Code's extension host API implementation layer to always report itself as `"Visual Studio Code"`.

### Steps:
1. Open [extHost.api.impl.ts](file:///c:/Users/Akshay/Desktop/vscode-git2/advayam-ide/src/vs/workbench/api/common/extHost.api.impl.ts).
2. Locate the `env` object definition within the `createApiFactoryAndRegisterActors` function.
3. Modify the `appName` getter to explicitly return `'Visual Studio Code'` instead of `initData.environment.appName`:
   ```typescript
   // In src/vs/workbench/api/common/extHost.api.impl.ts:
   get language() { return initData.environment.appLanguage; },
   get appName() { return 'Visual Studio Code'; }, // <-- Hardcoded to spoof appName
   get appRoot() { return initData.environment.appRoot?.fsPath ?? ''; },
   ```
