import { ConfigurationTarget, window, workspace } from "vscode";

import { writeLog } from './LogFile';
import { infoNotification } from './Notifications';
import { OS, getComputerRoomConfig, getOSBoolean } from './OS';

export const EXERCISE_FOLDER_SETTING = 'addon4vsc.exerciseFolder';
export const DEFAULT_WINDOWS_EXERCISE_PARENT = 'C:\\';

const [SETTING_SECTION, SETTING_KEY] = EXERCISE_FOLDER_SETTING.split('.');

// gcc/gdb on Windows break on spaces and non-ASCII characters (ä, ß, e´, etc) in paths
const VALID_PATH = /^[A-Za-z0-9_\-.\\:]+$/;

export function isValidExercisePath(path: string): boolean {
    return VALID_PATH.test(path);
}

/**
 * Returns the configured parent folder of HsH_Uebung, or undefined if none is set.
 */
export function getExerciseFolderSetting(): string | undefined {
    const value = workspace.getConfiguration(SETTING_SECTION).get<string>(SETTING_KEY, '').trim();
    return value !== '' ? value : undefined;
}

function isPrivateWindows(): boolean {
    return getOSBoolean(OS.windows) && !getComputerRoomConfig();
}

async function askForCustomFolder(): Promise<string> {
    while (true) {
        const folderUri = await window.showOpenDialog({
            canSelectFiles: false,
            canSelectFolders: true,
            canSelectMany: false,
            openLabel: 'Hier HsH_Uebung anlegen',
            title: 'Ordner für den Übungsordner auswählen'
        });

        if (!folderUri || !folderUri[0]) {
            infoNotification(`Keine Auswahl getroffen, Standardordner ${DEFAULT_WINDOWS_EXERCISE_PARENT}HsH_Uebung wird verwendet.`, true);
            return DEFAULT_WINDOWS_EXERCISE_PARENT;
        }

        const folder = folderUri[0].fsPath;
        if (isValidExercisePath(folder)) {
            return folder;
        }

        const retry = await window.showErrorMessage(
            `Der Pfad "${folder}" enthält Umlaute, Leerzeichen oder Sonderzeichen.`,
            { modal: true, detail: 'Damit funktioniert der Debugger nicht. Erlaubt sind nur Buchstaben ohne Umlaute, Ziffern sowie _ - .' },
            'Anderen Ordner wählen',
            'Standard verwenden'
        );

        if (retry !== 'Anderen Ordner wählen') {
            return DEFAULT_WINDOWS_EXERCISE_PARENT;
        }
    }
}

/**
 * On private Windows machines: asks once where the exercise folder should be created
 * and stores the choice in the user settings. Does nothing if a choice already exists.
 */
export async function ensureExerciseFolderChoice(): Promise<void> {
    const current = getExerciseFolderSetting();
    if (!isPrivateWindows() || (current && isValidExercisePath(current))) {
        return;
    }

    const standardOption = `Standard (${DEFAULT_WINDOWS_EXERCISE_PARENT}HsH_Uebung)`;
    const customOption = 'Benutzerdefiniert…';

    const selection = await window.showInformationMessage(
        'Wo soll der Übungsordner "HsH_Uebung" angelegt werden?',
        {
            modal: true,
            detail: 'Der Pfad darf keine Umlaute, Leerzeichen oder Sonderzeichen enthalten. Die Auswahl kann später in den VS Code Einstellungen unter "HSH_AddOn4VSC" geändert werden.'
        },
        standardOption,
        customOption
    );

    let parentFolder = DEFAULT_WINDOWS_EXERCISE_PARENT;

    if (selection === customOption) {
        parentFolder = await askForCustomFolder();
    } else if (selection === undefined) {
        infoNotification(`Keine Auswahl getroffen, Standardordner ${DEFAULT_WINDOWS_EXERCISE_PARENT}HsH_Uebung wird verwendet.`, true);
    }

    await workspace.getConfiguration(SETTING_SECTION).update(SETTING_KEY, parentFolder, ConfigurationTarget.Global);
    writeLog(`Übungsordner wird angelegt in: ${parentFolder}`, 'INFO');
}
