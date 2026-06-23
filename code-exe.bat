@echo off
echo ========================================================
echo Building and Packaging ADVAYAM IDE Standalone Win32-x64
echo ========================================================

:: Compile client files
echo [1/4] Compiling frontend assets...
call npm run compile-client
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Compile client failed!
    exit /b %ERRORLEVEL%
)

:: Package Windows x64 binary structure
echo [2/4] Bundling packaged VSCode win32-x64 structure...
call npm run gulp vscode-win32-x64
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Gulp vscode-win32-x64 packaging failed!
    exit /b %ERRORLEVEL%
)

:: Populate tools folder with inno updater
echo [3/4] Building Inno Setup updater tool...
call npm run gulp vscode-win32-x64-inno-updater
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Gulp vscode-win32-x64-inno-updater failed!
    exit /b %ERRORLEVEL%
)

:: Create Inno Setup user-level installer
echo [4/4] Building Inno Setup user installer wizard...
call npm run gulp vscode-win32-x64-user-setup
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Gulp vscode-win32-x64-user-setup failed!
    exit /b %ERRORLEVEL%
)

echo ========================================================
echo ADVAYAM IDE Build & Packaging Completed Successfully!
echo ========================================================
