import { ExtensionContext, ProgressLocation, debug, window, workspace } from 'vscode';

import { installC } from './compiler/c';
import { installJava } from './compiler/java';
import { installPython } from './compiler/python';
import { initFolder } from './functions/CheckFolder';
import { initLogFile } from './functions/LogFile';
import { initCommands } from './functions/Commands';
import { infoNotification, warningNotification } from './functions/Notifications';
import { checkName } from './functions/FileFolderName';
import { OS, getComputerRoomConfig, getOSBoolean, setOS } from './functions/OS';
import { checkPaths, getPath, initPath } from './functions/Paths';
import { initActivityBar } from './functions/ActivityBar';
import { checkSettingsFile } from './functions/Settings';
import { checkTasksFile } from './functions/Tasks';
import { installExtension } from './functions/Utils';
import { EXERCISE_FOLDER_SETTING, ensureExerciseFolderChoice, getExerciseFolderSetting, isValidExercisePath } from './functions/ExerciseFolder';

// TODO: https://code.visualstudio.com/docs/cpp/config-mingw hier sind vielleicht bessere wege, um die Erweiterung zu verbessern
// TODO: https://github.com/microsoft/vscode-cmake-tools/blob/main/docs/README.md cmake build für mehrere dateien gleichzeitig kompilieren und eigene bib's

export function activate(context: ExtensionContext): void {
    infoNotification(`HSH_AddOn4VSC gestartet!`);

    window.withProgress({
        location: ProgressLocation.Notification,
        title: 'Initialisierung...',
        cancellable: false,
    }, async () => {
        infoNotification(`Initialisierung beginnt!`);
        setOS();
        await ensureExerciseFolderChoice();
        initPath();
        initLogFile();
        initFolder();
        initActivityBar();
        installExtension('formulahendry.code-runner');
        installExtension('ms-vsliveshare.vsliveshare');
        installExtension('ms-vscode.cpptools');
        installExtension('vscjava.vscode-java-pack');
        installExtension('ms-python.python');
        if (getOSBoolean(OS.macOS) || getOSBoolean(OS.linux)) {
            installExtension('vadimcn.vscode-lldb');
        }
        if (!getComputerRoomConfig()) {
            installC();
            installJava();
            installPython();
        }
        checkSettingsFile();
        checkTasksFile();
        checkPaths();
    }).then(() => {
        infoNotification(`Initialisierung beendet!`);
    });

    initCommands(context);

    workspace.onDidSaveTextDocument(checkName);
    debug.onDidChangeBreakpoints(checkName);

     context.subscriptions.push(workspace.onDidChangeConfiguration(event => {
        if (event.affectsConfiguration(EXERCISE_FOLDER_SETTING)) {
            const folder = getExerciseFolderSetting();
            if (folder && !isValidExercisePath(folder)) {
                warningNotification(`"${folder}" enthält Umlaute, Leerzeichen oder Sonderzeichen und wird nicht verwendet.`, true);
            }
            initPath();
            infoNotification(`Übungsordner: ${getPath().hshMainUserFolder}`, true);
        }
     }));
}

export function deactivate(): void {
    infoNotification(`HSH_AddOn4VSC wird ordnungsgemäß beendet!`);
}