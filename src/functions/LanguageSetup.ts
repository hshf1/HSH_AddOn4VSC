import { existsSync } from 'fs';
import { window } from 'vscode';

import { createFile, createFolder, installExtension, uninstallExtension } from './Utils';

/**
 * Alles, was zum Einrichten einer Sprache (Java, Python) gehört.
 * Pfade und Testprogramm sind Funktionen, weil sie erst beim Aufruf
 * feststehen (der Übungsordner kann sich zur Laufzeit ändern).
 */
export interface Language {
    name: string;
    extension: string;
    folder: () => string;
    testProgFile: () => string;
    testProg: () => string;
    install: () => void;
    uninstall: () => void;
}

export async function setUpLanguage(lang: Language): Promise<void> {
    let createTestProg = false;

    if (!existsSync(lang.testProgFile())) {
        const answer = await window.showInformationMessage(
            `Soll beim Einrichten von ${lang.name} auch ein Testprogramm angelegt werden?`,
            { modal: true, detail: lang.testProgFile() },
            'Ja', 'Nein'
        );

        if (answer === undefined) {
            return;
        }

        createTestProg = answer === 'Ja';
    }

    lang.install();
    createFolder(lang.folder());
    installExtension(lang.extension);

    if (createTestProg) {
        createFile(lang.testProgFile(), lang.testProg());
    }
}

export async function removeLanguage(lang: Language): Promise<void> {
    const answer = await window.showWarningMessage(
        `Soll ${lang.name} wirklich deinstalliert werden?`,
        {
            modal: true,
            detail: `Entfernt werden ${lang.name} und die VS Code-Erweiterung ${lang.extension}. Der Übungsordner bleibt erhalten: ${lang.folder()}`
        },
        'Deinstallieren'
    );

    if (answer !== 'Deinstallieren') {
        return;
    }

    await uninstallExtension(lang.extension);
    lang.uninstall();
}
