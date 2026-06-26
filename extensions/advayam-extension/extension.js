const createProject =
require('./generators/createProject');
const { SerialPort } = require('serialport');
const vscode = require('vscode');
const fs = require('fs');
const path = require('path');
const RECENT_PROJECTS_KEY = 'advayam.recentProjects';
let advayamTerminal;

function getAdvayamTerminal()
{
    if(!advayamTerminal)
    {
        advayamTerminal =
        vscode.window.createTerminal(
            'Advayam'
        );
    }

    return advayamTerminal;
}
async function promptReplaceMainFile(templateFile)
{
    const answer =
    await vscode.window.showWarningMessage(
        'Replace current main file with this template?',
        { modal: true },
        'Yes',
        'No'
    );

    if(answer !== 'Yes')
    {
        return;
    }

    try
    {
        const workspace =
            vscode.workspace.workspaceFolders?.[0];

        if(!workspace)
        {
            vscode.window.showErrorMessage(
                'No project opened'
            );

            return;
        }
        let fileExtension = '';
        let targetFile = '';
        let templateFolder = '';

        if(fs.existsSync(
            path.join(
                workspace.uri.fsPath,
                'src',
                'main.cpp'
            )
        ))
        {
            targetFile =
                path.join(
                    workspace.uri.fsPath,
                    'src',
                    'main.cpp'
                );

            templateFolder = 'cpp';
            fileExtension = 'cpp';
        }

        else if(fs.existsSync(
            path.join(
                workspace.uri.fsPath,
                'main.ino'
            )
        ))
        {
            targetFile =
                path.join(
                    workspace.uri.fsPath,
                    'main.ino'
                );
            fileExtension = 'ino';
            templateFolder = 'ino';
        }

        else if(fs.existsSync(
            path.join(
                workspace.uri.fsPath,
                'main.py'
            )
        ))
        {
            targetFile =
                path.join(
                    workspace.uri.fsPath,
                    'main.py'
                );
            fileExtension = 'py';
            templateFolder = 'py';
        }

        else
        {
            vscode.window.showErrorMessage(
                'No supported main file found'
            );

            return;
}

const templatePath =
path.join(
    __dirname,
    'templates',
    templateFolder,
    `${templateFile}.${fileExtension}`
);
        if(!fs.existsSync(templatePath))
        {
            vscode.window.showErrorMessage(
                'Template file not found'
            );

            return;
        }

        const templateCode =
            fs.readFileSync(
                templatePath,
                'utf8'
            );

        fs.writeFileSync(
    targetFile,
    templateCode
);
        const document =
    await vscode.workspace.openTextDocument(
        targetFile
    );

        await vscode.window.showTextDocument(
        document
        );

        vscode.window.showInformationMessage(
            'Template applied successfully'
        );
    }

    catch(error)
    {
        vscode.window.showErrorMessage(
            error.message
        );
    }
}

function activate(context)
{
  const { exec } = require('child_process');

function checkPython() {
    return new Promise((resolve) => {
        exec('where python', (error, stdout) => {
            if (error) {
                resolve(false);
                return;
            }

            if (stdout.includes('Python313')) {
                resolve(true);
            } else {
                resolve(false);
            }
        });
    });
}
function addRecentProject(context, projectPath)
{
    let projects =
        context.globalState.get(
            RECENT_PROJECTS_KEY,
            []
        );

    projects =
        projects.filter(
            p => p !== projectPath
        );

    projects.unshift(projectPath);

    projects = projects.slice(0, 3);

    context.globalState.update(
        RECENT_PROJECTS_KEY,
        projects
    );
}

function getRecentProjects(context)
{
    return context.globalState.get(
        RECENT_PROJECTS_KEY,
        []
    );
}
function checkPlatformIO() {
    return new Promise((resolve) => {
        exec('pio --version', (error) => {
            resolve(!error);
        });
    });
}

function installPlatformIO(terminal) {
    return new Promise((resolve) => {
        terminal.sendText('pip install platformio');
        terminal.sendText('echo "Installing PlatformIO CLI..."');
        
        // Check after 45 seconds if PlatformIO is installed
        setTimeout(async () => {
            const installed = await checkPlatformIO();
            if (installed) {
                vscode.window.showInformationMessage('PlatformIO CLI installed successfully!');
                resolve(true);
            } else {
                // Try alternative installation method
                terminal.sendText('python -m pip install platformio');
                setTimeout(async () => {
                    const retryInstalled = await checkPlatformIO();
                    if (retryInstalled) {
                        vscode.window.showInformationMessage('✅ PlatformIO CLI installed successfully!');
                        resolve(true);
                    } else {
                        vscode.window.showWarningMessage('PlatformIO CLI installation could not be verified.');
                        resolve(false);
                    }
                }, 30000);
            }
        }, 45000);
    });
}

(async () => {
    try {
        const pythonInstalled = await checkPython();

        if (!pythonInstalled) {
            // Install Python
            vscode.window.showInformationMessage(
                'Python is required for Advayam. Installing now...'
            );
            
            const terminal = vscode.window.createTerminal('Advayam Setup');
            terminal.show(true);
            
            terminal.sendText('winget install Python.Python.3.13 --accept-package-agreements --accept-source-agreements');
            // terminal.sendText('echo "Python installation in progress. Please wait..."');
            
            // Wait for Python installation to complete
            await new Promise((resolve) => {
                setTimeout(async () => {
                    const installed = await checkPython();
                    if (installed) {
                        vscode.window.showInformationMessage('Python installed successfully!');
                        resolve();
                    } else {
                        vscode.window.showWarningMessage('Python installation could not be verified.');
                        resolve();
                    }
                }, 30000);
            });
        } else {
            vscode.window.showInformationMessage('Python is already installed.');
        }

        // Check and install PlatformIO
        const pioInstalled = await checkPlatformIO();
        
        if (!pioInstalled) {
            vscode.window.showInformationMessage(
                'PlatformIO CLI is required. Installing now...'
            );
            
            // Get or create terminal
            let terminal = vscode.window.terminals.find(t => t.name === 'Advayam Setup');
            if (!terminal) {
                terminal = vscode.window.createTerminal('Advayam Setup');
            }
            terminal.show(true);
            
            // Install PlatformIO
            await installPlatformIO(terminal);
        } else {
            vscode.window.showInformationMessage('PlatformIO CLI is already installed.');
        }

    } catch (error) {
        vscode.window.showErrorMessage(
            `Advayam setup error: ${error.message}`
        );
        console.error('Setup error:', error);
    }
})();
    
    class SectionItem extends vscode.TreeItem
    {
        constructor(label)
        {
            super(
                label,
                vscode.TreeItemCollapsibleState.Expanded
            );
        }
    }

class InfoItem extends vscode.TreeItem
{
    constructor(label, icon)
    {
        super(
            label,
            vscode.TreeItemCollapsibleState.None
        );

        this.iconPath =
            new vscode.ThemeIcon(icon);
    }
}

class ControlItem extends vscode.TreeItem
{
    constructor(label, command, icon)
    {
        super(
            label,
            vscode.TreeItemCollapsibleState.None
        );

        this.command =
        {
            command,
            title: label
        };

        this.iconPath =
            new vscode.ThemeIcon(icon);
    }
}
class AdvayamProvider
{
    constructor()
    {
        this._onDidChangeTreeData =
            new vscode.EventEmitter();

        this.onDidChangeTreeData =
            this._onDidChangeTreeData.event;
    }

    refresh()
    {
        this._onDidChangeTreeData.fire();
    }
    getTreeItem(item)
    {
        return item;
    }

    getChildren(element)
    {
        if(!element)
        {
            const items =
            [
                new SectionItem('Project'),
                new SectionItem('Actions')
            ];

            const workspace =
                vscode.workspace.workspaceFolders?.[0];

            
            items.push(
                new SectionItem('Templates')
            );

            items.push(
                new SectionItem('Tools')
            );

            return items;
        }

        if(element.label === 'Project')
        {
            const info =
                getProjectInfo();

            if(!info)
            {
                return [
                    new InfoItem(
                        'No Project',
                        'warning'
                    )
                ];
            }

            return [
                new InfoItem(
                    info.board,
                    'device-mobile'
                ),

                new InfoItem(
                    info.framework,
                    'gear'
                ),

                new InfoItem(
                        getConnectedPort(),
                        'plug'
                    )
            ];
        }

        if(element.label === 'Actions')
        {
            return [
                new ControlItem(
                    'Build',
                    'advayam.build',
                    'tools'
                ),

                new ControlItem(
                    'Upload',
                    'advayam.upload',
                    'arrow-up'
                ),

                new ControlItem(
                    'Monitor',
                    'advayam.monitor',
                    'terminal'
                ),

                new ControlItem(
                    'Clean',
                    'advayam.clean',
                    'trash'
                )
            ];
        }

        if(element.label === 'Templates')
        {
            return [
                new ControlItem(
                    'LED Blink',
                    'advayam.templateLedBlink',
                    'lightbulb'
                ),

                new ControlItem(
                    'WiFi Web Server',
                    'advayam.templateWiFiServer',
                    'globe'
                ),

                new ControlItem(
                    'MQTT Client',
                    'advayam.templateMQTT',
                    'broadcast'
                ),

                new ControlItem(
                    'DHT11 Sensor',
                    'advayam.templateDHT11',
                    'pulse'
                ),

                new ControlItem(
                    'OLED Display',
                    'advayam.templateOLED',
                    'device-desktop'
                )
            ];
        }

        if(element.label === 'Tools')
        {
            return [
                new ControlItem(
                    'New Project',
                    'advayam.openWizard',
                    'add'
                ),

                new ControlItem(
                    'Open platformio.ini',
                    'advayam.openPlatformio',
                    'file-code'
                )
            ];
        }

        return [];
    }
}
    const provider =
    new AdvayamProvider();
    setInterval(
        () =>
        {
            provider.refresh();
        },
        3000
    );

    context.subscriptions.push(
        vscode.window.registerTreeDataProvider(
            'advayamControls',
            provider
        )
    );
    async function updateProjectContext()
{
    const workspaceFolders =
        vscode.workspace.workspaceFolders;

    if (!workspaceFolders)
    {
        await vscode.commands.executeCommand(
            'setContext',
            'advayam.isESP32Project',
            true
        );
        return;
    }

    await vscode.commands.executeCommand(
        'setContext',
        'advayam.isESP32Project',
        true
    );
}
    updateProjectContext();
    vscode.workspace.onDidChangeWorkspaceFolders(
        () =>
        {
            updateProjectContext();
            provider.refresh();
        }
    );
    
     const buildCommand =
vscode.commands.registerCommand(
    'advayam.build',
    async () => {
        const terminal =
        getAdvayamTerminal();

        terminal.show();
        terminal.sendText('pio run');
    }
);

const uploadCommand =
vscode.commands.registerCommand(
    'advayam.upload',
    async () => {
        const terminal =
        getAdvayamTerminal();

        terminal.show();
        terminal.sendText(
            'pio run --target upload'
        );
    }
);
const cleanCmd =
vscode.commands.registerCommand(
    'advayam.clean',
    () =>
    {
        const terminal =
        getAdvayamTerminal();

        terminal.show();

        terminal.sendText(
            'pio run --target clean'
        );
    }
);

context.subscriptions.push(
    buildCommand,
    uploadCommand,
    cleanCmd
);

const ledBlinkCmd =
vscode.commands.registerCommand(
    'advayam.templateLedBlink',
    () =>
    {
        promptReplaceMainFile(
            'led'
        );
    }
);
const wifiCmd =
vscode.commands.registerCommand(
    'advayam.templateWiFiServer',
    () =>
    {
        promptReplaceMainFile(
            'wifi'
        );
    }
);

const mqttCmd =
vscode.commands.registerCommand(
    'advayam.templateMQTT',
    () =>
    {
        promptReplaceMainFile(
            'mqttclient'
        );
    }
);

const dhtCmd =
vscode.commands.registerCommand(
    'advayam.templateDHT11',
    () =>
    {
        promptReplaceMainFile(
            'dht11sensor'
        );
    }
);

const oledCmd =
vscode.commands.registerCommand(
    'advayam.templateOLED',
    () =>
    {
        promptReplaceMainFile(
            'oled'
        );
    }
);

context.subscriptions.push(
    ledBlinkCmd,
    wifiCmd,
    mqttCmd,
    dhtCmd,
    oledCmd
);

    const monitorCmd =
    vscode.commands.registerCommand(
        'advayam.monitor',
        () =>
        {
            const terminal =
            getAdvayamTerminal();

            terminal.show();

            terminal.sendText(
                'pio device monitor'
            );
        }
    );
    context.subscriptions.push(monitorCmd);

    const openPlatformioCmd =
    vscode.commands.registerCommand(
        'advayam.openPlatformio',
        async () =>
        {
            const root =
            vscode.workspace.workspaceFolders?.[0];

            if(!root)
            {
                return;
            }

            const file =
            vscode.Uri.file(
                path.join(
                    root.uri.fsPath,
                    'platformio.ini'
                )
            );

            const doc =
            await vscode.workspace.openTextDocument(
                file
            );

            vscode.window.showTextDocument(doc);
        }
    );

    context.subscriptions.push(
        openPlatformioCmd
    );

    function isUsbPort(p) {
        const pnpId = p.pnpId || '';
        const manufacturer = p.manufacturer || '';
        const vendorId = p.vendorId || '';
        const productId = p.productId || '';

        if (vendorId && vendorId.trim() !== '') return true;
        if (productId && productId.trim() !== '') return true;
        if (pnpId.toUpperCase().includes('USB')) return true;

        if (/silicon|cp21|ch34|ftdi|arduino|raspberry|pico|prolific|mbed|ch91/i.test(manufacturer)) return true;

        return false;
    }

    function findMatchingPort(boardId, ports) {
        if (!ports || ports.length === 0) return null;

        const usbPorts = ports.filter(isUsbPort);
        if (usbPorts.length === 0) {
            return null;
        }

        const normBoard = (boardId || '').toLowerCase().replace(/[^a-z0-9]/g, '');

        for (const port of usbPorts) {
            const vid = (port.vendorId || '').toLowerCase();
            const pid = (port.productId || '').toLowerCase();
            const mfr = (port.manufacturer || '').toLowerCase();
            const pnp = (port.pnpId || '').toLowerCase();

            if (normBoard.includes('pico') || normBoard.includes('rp2040')) {
                if (vid === '2e8a' || mfr.includes('raspberry') || mfr.includes('pico') || pnp.includes('2e8a')) {
                    return port;
                }
            }

            if (normBoard.includes('uno')) {
                if (vid === '2341' || mfr.includes('arduino') || pnp.includes('2341')) {
                    return port;
                }
            }

            if (normBoard.includes('nano')) {
                if (vid === '0403' || vid === '1a86' || mfr.includes('ftdi') || mfr.includes('wch') || pnp.includes('0403') || pnp.includes('1a86')) {
                    return port;
                }
            }

            if (normBoard.includes('esp32devkit') || normBoard.includes('esp31')) {
                if (vid === '10c4' || vid === '1a86' || mfr.includes('silicon') || mfr.includes('cp21') || mfr.includes('wch') || pnp.includes('10c4') || pnp.includes('1a86')) {
                    return port;
                }
            }

            if (normBoard.includes('esp32s3')) {
                if (vid === '303a' || vid === '10c4' || vid === '1a86' || mfr.includes('espressif') || mfr.includes('silicon') || mfr.includes('cp21') || mfr.includes('wch') || pnp.includes('303a') || pnp.includes('10c4') || pnp.includes('1a86')) {
                    return port;
                }
            }
        }

        if (usbPorts.length === 1) {
            return usbPorts[0];
        }

        for (const port of usbPorts) {
            const mfr = (port.manufacturer || '').toLowerCase();
            if (normBoard.includes('esp') && (mfr.includes('expressif') || mfr.includes('espressif') || mfr.includes('silicon') || mfr.includes('cp21') || mfr.includes('wch'))) {
                return port;
            }
            if (normBoard.includes('arduino') && (mfr.includes('arduino') || mfr.includes('ftdi') || mfr.includes('wch'))) {
                return port;
            }
        }

        return usbPorts[0];
    }

    const checkConnectionCmd = vscode.commands.registerCommand(
        'advayam.checkConnection',
        async () => {
            try {
                const config = vscode.workspace.getConfiguration('advayam');
                let configuredPort = config.get('port');
                const boardId = config.get('board') || '';
                const ports = await SerialPort.list();

                if (configuredPort) {
                    const isConnected = ports.some(p => p.path === configuredPort);
                    if (isConnected) {
                        return configuredPort;
                    }
                }

                const matchedPort = findMatchingPort(boardId, ports);
                if (matchedPort) {
                    const matchedPath = matchedPort.path;
                    if (matchedPath !== configuredPort) {
                        const target = vscode.workspace.workspaceFolders ? vscode.ConfigurationTarget.Workspace : vscode.ConfigurationTarget.Global;
                        await config.update('port', matchedPath, target);
                    }
                    return matchedPath;
                }

                return 'No Device';
            } catch (error) {
                return 'No Device';
            }
        }
    );
    context.subscriptions.push(checkConnectionCmd);

	const disposable = vscode.commands.registerCommand(
		'advayam.openWizard',
		() =>
		{
			const panel = vscode.window.createWebviewPanel(
				'advayamWizard',
				'Advayam Project Wizard',
				vscode.ViewColumn.One,
				{
					enableScripts: true,
					localResourceRoots: [
						vscode.Uri.joinPath(
							context.extensionUri,
							'webview-ui',
							'dist'
						)
					]
				}
			);
            
			panel.webview.onDidReceiveMessage(
				async (message) =>
				{
                
					switch(message.command)
					{   
                        case 'getPorts':

                        try {

                            const ports = await SerialPort.list();

                            panel.webview.postMessage({

                                command: 'ports',

                                ports: ports.map(port => port.path)

                            });

                        }

                        catch(error) {

                            vscode.window.showErrorMessage(
                                'Unable to fetch ports'
                            );
                        }

                        break;
						case 'selectFolder':

							const folder =
							await vscode.window.showOpenDialog({
								canSelectFolders:true,
								canSelectFiles:false,
								canSelectMany:false,
								openLabel:'Select Project Folder'
							});

							if(folder)
							{
								panel.webview.postMessage({
									command:'folderSelected',
									path:folder[0].fsPath
								});
							}

							break;
                        

                        case 'openExistingProject':

                        const folders =
                        await vscode.window.showOpenDialog({
                            canSelectFolders: true,
                            canSelectFiles: false,
                            canSelectMany: false,
                            openLabel: 'Open Project'
                        });

                        if(folders)
                        {
                            vscode.commands.executeCommand(
                                'vscode.openFolder',
                                folders[0],
                                false
                            );
                        }

                        break;    
                        case 'getRecentProjects':

                        panel.webview.postMessage({
                            command: 'recentProjects',
                            projects:
                            getRecentProjects(context)
                        });

                        break;
                        case 'openRecentProject':

                        vscode.commands.executeCommand(
                            'vscode.openFolder',
                            vscode.Uri.file(
                                message.projectPath
                            ),
                            false
                        );

                        break;
						case 'createProject':
                                console.log(message);
							try
							{   
								const projectPath =
								await createProject(
									message
								);
                                addRecentProject(
                                context,
                                projectPath
                                );
								vscode.window.showInformationMessage(
									'Project Created Successfully'
								);
                                panel.dispose();
								vscode.commands.executeCommand(
                                'vscode.openFolder',
                                vscode.Uri.file(projectPath),
                                false
                                );
                                provider.refresh(); 
                                
							}
							catch(error)
							{
								vscode.window.showErrorMessage(
									error.message
								);
							}
    						break;
                            
					}
				}
			);

			panel.webview.html = getWebviewContent(
				panel.webview,
				context.extensionUri
			);
		}
	);

	context.subscriptions.push(disposable);
}
function getProjectInfo()
{
    const workspace =
        vscode.workspace.workspaceFolders?.[0];

    if(!workspace)
    {
        return null;
    }

    const iniPath =
        path.join(
            workspace.uri.fsPath,
            'platformio.ini'
        );

    if(!fs.existsSync(iniPath))
    {
        return null;
    }

    const content =
        fs.readFileSync(
            iniPath,
            'utf8'
        );

    let board = 'Unknown';
    let framework = 'Unknown';

    const boardMatch =
        content.match(
            /board\s*=\s*(.+)/
        );

    const frameworkMatch =
        content.match(
            /framework\s*=\s*(.+)/
        );

    if(boardMatch)
    {
        board = boardMatch[1].trim();
    }

    if(frameworkMatch)
    {
        framework = frameworkMatch[1].trim();
    }

    return {
        board,
        framework
    };
}
const { execSync } = require('child_process');

function getConnectedPort()
{
    try
    {
        const output =
            execSync(
                'python -m platformio device list',
                { encoding: 'utf8' }
            );

        const match =
            output.match(
                /(COM\d+)/
            );

        if(match)
        {
            return match[1];
        }

        return 'No Device';
    }
    catch(error)
    {
        return 'No Device';
    }
}

function getWebviewContent(webview, extensionUri)
{
	const distPath = vscode.Uri.joinPath(
		extensionUri,
		'webview-ui',
		'dist'
	);

	const indexPath = path.join(
		distPath.fsPath,
		'index.html'
	);

	let html = fs.readFileSync(
		indexPath,
		'utf8'
	);

	const assetsPath = webview.asWebviewUri(
		vscode.Uri.joinPath(
			extensionUri,
			'webview-ui',
			'dist'
		)
	);

	html = html.replaceAll(
		'./assets/',
		`${assetsPath}/assets/`
	);

	html = html.replaceAll(
		'./images/',
		`${assetsPath}/images/`
	);

	return html;
}

function deactivate()
{
}

module.exports = {
	activate,
	deactivate
};