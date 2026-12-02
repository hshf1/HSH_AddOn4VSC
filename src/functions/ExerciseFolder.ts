import { ConfigurationTarget, window, workspace } from "vscode";

import { writeLog } from './LogFile';
import { infoNotification } from './Notifications';
import { OS, getComputerRoomConfig, getOSBoolean } from './OS';

export const EXERCISE_FOLDER_SETTING = 'addon4vsc.exerciseFolder';
export const DEFAULT_WINDOWS_EXERCISE_PARENT = 'C:\\';

const [SETTING_SECTION, SETTING_KEY] = EXERCISE_FOLDER_SETTING.split('.');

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

/**
 * On private Windows machines: asks once where the exercise folder should be created
 * and stores the choice in the user settings. Does nothing if a choice already exists.
 */
export async function ensureExerciseFolderChoice(): Promise<void> {
    if (!isPrivateWindows() || getExerciseFolderSetting()) {
        return;
    }

    const standardOption = `Standard (${DEFAULT_WINDOWS_EXERCISE_PARENT}HsH_Uebung)`;
    const customOption = 'Benutzerdefiniert…';

    const selection = await window.showInformationMessage(
        'Wo soll der Übungsordner "HsH_Uebung" angelegt werden?',
        {
            modal: true,
            detail: 'Die Auswahl kann später in den VS Code Einstellungen unter "HSH_AddOn4VSC" geändert werden.'
        },
        standardOption,
        customOption
    );

    let parentFolder = DEFAULT_WINDOWS_EXERCISE_PARENT;

    if (selection === customOption) {
        const folderUri = await window.showOpenDialog({
            canSelectFiles: false,
            canSelectFolders: true,
            canSelectMany: false,
            openLabel: 'Hier HsH_Uebung anlegen',
            title: 'Ordner für den Übungsordner auswählen'
        });

        if (folderUri && folderUri[0]) {
            parentFolder = folderUri[0].fsPath;
        } else {
            infoNotification(`Keine Auswahl getroffen, Standardordner ${DEFAULT_WINDOWS_EXERCISE_PARENT}HsH_Uebung wird verwendet.`, true);
        }
    } else if (selection === undefined) {
        infoNotification(`Keine Auswahl getroffen, Standardordner ${DEFAULT_WINDOWS_EXERCISE_PARENT}HsH_Uebung wird verwendet.`, true);
    }

    await workspace.getConfiguration(SETTING_SECTION).update(SETTING_KEY, parentFolder, ConfigurationTarget.Global);
    writeLog(`Übungsordner wird angelegt in: ${parentFolder}`, 'INFO');
}
