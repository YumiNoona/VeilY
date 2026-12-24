/**
 * Detects if the current environment is Electron.
 * Checks for the presence of the window.electronAPI object exposed in preload.js.
 */
export const isElectron = (): boolean => {
    return typeof window !== 'undefined' && (!!window.electronAPI || !!window.__TAURI_INTERNALS__);
};

export const getApiUrl = (path: string) =>
    isElectron() ? 'https://veily.venusapp.in' + path : path;
