import { execSync } from "child_process";

import { errorNotification, infoNotification, withProgressNotification } from "../functions/Notifications";
import { OS, getOSString } from "../functions/OS";
import { installChoco } from "./chocolatey";
import { Language } from "../functions/LanguageSetup";
import { getPath } from "../functions/Paths";
import { getPythonTestProg } from "../constants/TestProgFiles";

export const pythonLanguage: Language = {
    name: 'Python',
    extension: 'ms-python.python',
    folder: () => getPath().pythonUebungsFolder,
    testProgFile: () => getPath().pythonTestProgFile,
    testProg: () => getPythonTestProg(),
    install: () => installPython(),
    uninstall: () => uninstallPython()
};

export function installPython(): void {
    let callback: (() => void) | undefined = undefined;

    switch (getOSString()) {
        case OS.windows:
            withProgressNotification(`Installiere / Überprüfe Chocolatey...`, false, installChoco);
            callback = installPythonWindows;
            break;
        case OS.macOS:
            callback = installPythonMacOS;
            break;
        case OS.linux:
            callback = installPythonLinux;
            break;
        default:
            break;
    }

    if (callback !== undefined) {
        withProgressNotification(`Installiere / Überprüfe Python-Interpreter...`, false, callback);
    }
}

export function uninstallPython(): void {
    let callback: (() => void) | undefined = undefined;

    switch (getOSString()) {
        case OS.windows:
            callback = uninstallPythonWindows;
            break;
        case OS.macOS:
            callback = uninstallPythonMacOS;
            break;
        case OS.linux:
            callback = uninstallPythonLinux;
            break;
        default:
            break;
    }

    if (callback !== undefined) {
        withProgressNotification(`Deinstalliere Python-Interpreter...`, false, callback);
    }
}

function installPythonWindows(): void {
    try {
        execSync(`python --version`);
        infoNotification(`Python-Interpreter ist bereits installiert!`, true);
    }
    catch (error) {
        try {
            execSync(`python3 --version`);
            infoNotification(`Python-Interpreter ist bereits installiert!`, true);
        } catch (error) {
            try {
                execSync(`powershell -Command "Start-Process cmd -Wait -Verb runAs -ArgumentList '/k choco install python3 -y -f && EXIT /B'"`);
                infoNotification(`Python-Interpreter Installation wurde erfolgreich durchgeführt`, true);
            } catch (error) {
                errorNotification(`Python-Interpreter Installation wurde nicht erfolgreich durchgeführt`, true);
            }
        }
    }
}

function uninstallPythonWindows(): void {
    try {
        execSync(`python3 --version`);
        execSync(`powershell -Command "Start-Process cmd -Wait -Verb runAs -ArgumentList '/k choco uninstall python3 -y -f && EXIT /B'"`);
        infoNotification(`Python-Interpreter Deinstallation wurde erfolgreich durchgeführt`, true);
    } catch (error) {
        errorNotification(`Python-Interpreter Deinstallation wurde nicht erfolgreich durchgeführt`, true);
    }
}

function installPythonMacOS(): void {
    try {
        execSync(`python3 --version`);
        infoNotification(`Python-Interpreter ist bereits installiert!`, true);
    } catch (error) {
        try {
            execSync(`brew install python3`);
            infoNotification(`Python-Interpreter Installation wurde erfolgreich durchgeführt`, true);
        } catch (error) {
            errorNotification(`Python-Interpreter Installation wurde nicht erfolgreich durchgeführt`, true);
        }
    }
}

function uninstallPythonMacOS(): void {
    try {
        execSync(`python3 --version`);
        execSync(`brew uninstall --ignore-dependencies python3`);
        infoNotification(`Python-Interpreter Deinstallation wurde erfolgreich durchgeführt`, true);
    } catch (error) {
        errorNotification(`Python-Interpreter Deinstallation wurde nicht erfolgreich durchgeführt`, true);
    }
}

function installPythonLinux(): void {
    try {
        execSync(`python3 --version`);
        infoNotification(`Python-Interpreter bereits installiert!`, true);
    } catch (error) {
        try {
            execSync(`sudo apt install python3 -y`);
            infoNotification(`Python-Interpreter Installation wurde erfolgreich durchgeführt`, true);
        } catch (error) {
            errorNotification(`Python-Interpreter Installation wurde nicht erfolgreich durchgeführt`, true);
        }
    }
}

function uninstallPythonLinux(): void {
    try {
        execSync(`python3 --version`);
        execSync(`sudo apt remove python3 -y`);
        infoNotification(`Python-Interpreter Deinstallation wurde erfolgreich durchgeführt`, true);
    } catch (error) {
        errorNotification(`Python-Interpreter Deinstallation wurde nicht erfolgreich durchgeführt`, true);
    }
}