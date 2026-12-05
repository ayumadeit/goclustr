/**
 * Tauri v2 bridge helpers.
 * Safely detects whether the app is running inside a Tauri v2 WebView
 * and falls back cleanly when running in a standard browser.
 */

interface TauriInternals {
  invoke: <T>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
}

declare global {
  interface Window {
    __TAURI_INTERNALS__?: TauriInternals;
  }
}

export function isTauriAvailable(): boolean {
  return typeof window !== 'undefined' && Boolean(window.__TAURI_INTERNALS__?.invoke);
}

export async function invokeTauri<T>(
  command: string,
  args?: Record<string, unknown>
): Promise<T> {
  if (!window.__TAURI_INTERNALS__?.invoke) {
    throw new Error(`Tauri backend is not connected (command: ${command})`);
  }
  return window.__TAURI_INTERNALS__.invoke<T>(command, args);
}

export async function openExternalUrl(url: string): Promise<void> {
  if (isTauriAvailable()) {
    try {
      await invokeTauri('plugin:opener|open_url', { url });
      return;
    } catch {
      // Fallback to browser window.open if opener plugin is not registered
    }
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}

export async function selectFolderDialog(): Promise<string | null> {
  if (isTauriAvailable()) {
    try {
      const selected = await invokeTauri<string | null>('plugin:dialog|open', {
        options: { directory: true, multiple: false },
      });
      return selected;
    } catch {
      return null;
    }
  }
  return null;
}
