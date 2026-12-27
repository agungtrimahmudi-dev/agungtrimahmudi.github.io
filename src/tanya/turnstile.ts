const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const SESSION_KEY = 'tanya-agung-session';

interface TurnstileApi {
  render: (
    el: HTMLElement,
    opts: {
      sitekey: string;
      appearance?: 'always' | 'execute' | 'interaction-only';
      execution?: 'render' | 'execute';
      callback?: (token: string) => void;
      'error-callback'?: () => void;
      'expired-callback'?: () => void;
    },
  ) => string;
  execute: (widgetId: string) => void;
  reset: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let scriptPromise: Promise<void> | null = null;
let widgetId: string | null = null;
let pending: { resolve: (token: string) => void; reject: () => void } | null = null;

export function readStoredSession(): string {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return '';
    const data = JSON.parse(raw) as { token?: string; expiresAt?: number };
    if (!data.token || !data.expiresAt || data.expiresAt <= Date.now()) {
      sessionStorage.removeItem(SESSION_KEY);
      return '';
    }
    return data.token;
  } catch {
    return '';
  }
}

export function storeSession(token: string, expiresAt: number): void {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify({ token, expiresAt }));
}

function loadTurnstileScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('turnstile_script')), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('turnstile_script'));
    document.head.appendChild(script);
  });
  return scriptPromise;
}

export async function ensureTurnstile(siteKey: string, mount: HTMLElement): Promise<void> {
  if (!siteKey) return;
  await loadTurnstileScript();
  if (!window.turnstile || widgetId) return;
  widgetId = window.turnstile.render(mount, {
    sitekey: siteKey,
    appearance: 'interaction-only',
    execution: 'execute',
    callback: (token) => {
      pending?.resolve(token);
      pending = null;
    },
    'error-callback': () => {
      pending?.reject();
      pending = null;
    },
    'expired-callback': () => {
      pending?.reject();
      pending = null;
    },
  });
}

export async function getTurnstileToken(siteKey: string): Promise<string> {
  if (!siteKey || !window.turnstile || !widgetId) return '';
  return new Promise((resolve, reject) => {
    pending = { resolve, reject };
    try {
      window.turnstile?.execute(widgetId!);
    } catch {
      pending = null;
      reject(new Error('turnstile_execute'));
    }
    window.setTimeout(() => {
      if (pending) {
        pending.reject();
        pending = null;
      }
    }, 12_000);
  });
}
