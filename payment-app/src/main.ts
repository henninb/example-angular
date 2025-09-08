import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { AppModule } from './app/app.module';
import { environment } from './environments/environment';

const ngMainEvaluatedAt = performance.now();
// Best-effort: show any earlier PX timing captured by index.html
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const pxLoadedFromIndex: number | undefined = (window as any).__pxLoadedAt;
console.log('[NG] main.ts evaluated at', ngMainEvaluatedAt, 'pxLoadedAt(index?) =', pxLoadedFromIndex);

function setBootStatus(message: string, isError = false) {
  let el = document.getElementById('boot-status');
  if (!el) {
    el = document.createElement('div');
    el.id = 'boot-status';
    el.style.position = 'fixed';
    el.style.top = '12px';
    el.style.left = '12px';
    el.style.padding = '8px 12px';
    el.style.borderRadius = '8px';
    el.style.fontFamily = 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
    el.style.fontSize = '14px';
    el.style.boxShadow = '0 2px 10px rgba(0,0,0,0.08)';
    el.style.zIndex = '9999';
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.style.color = isError ? '#991b1b' : '#111827';
  el.style.background = isError ? '#fee2e2' : '#ffffff';
  el.style.border = isError ? '1px solid #fecaca' : '1px solid #e5e7eb';
}

function clearBootStatus() {
  const el = document.getElementById('boot-status');
  if (el && el.parentNode) el.parentNode.removeChild(el);
}

function ensurePx(timeoutMs = 8000): Promise<void> {
  return new Promise((resolve, reject) => {
    const isReady = () => (window as any).PX || (window as any).px;
    if (isReady()) return resolve();

    const selector = 'script[src*="client.px-cloud.net/PXjJ0cYtn9"]';
    const existing = document.querySelector<HTMLScriptElement>(selector);

    const onReady = () => {
      if (timer) clearTimeout(timer);
      console.log('[PX] ensurePx resolved at', performance.now());
      resolve();
    };
    const onError = (reason?: string) => {
      if (timer) clearTimeout(timer);
      console.error('[PX] ensurePx error:', reason || 'unknown');
      reject(new Error(reason || 'PX script failed to load'));
    };

    const timer = window.setTimeout(() => onError('PX script load timed out'), timeoutMs);

    if (existing) {
      existing.addEventListener('load', onReady, { once: true });
      existing.addEventListener('error', () => onError(), { once: true });
      return;
    }

    const s = document.createElement('script');
    s.src = 'https://client.px-cloud.net/PXjJ0cYtn9/main.min.js';
    s.defer = true;
    s.onload = () => onReady();
    s.onerror = () => onError();
    document.head.prepend(s);
  });
}

setBootStatus('Initializing security script…');

// Allow overriding PX timeout via (priority high→low):
// 1) data-timeout on the px <script id="px-script">
// 2) window.PX_TIMEOUT_MS global
// 3) environment.pxTimeoutMs
function resolvePxTimeout(): number {
  const pxEl = document.getElementById('px-script') as HTMLScriptElement | null;
  const attr = pxEl?.dataset?.timeout;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const win = window as any;
  const fromAttr = attr ? Number(attr) : undefined;
  const fromWin = typeof win.PX_TIMEOUT_MS !== 'undefined' ? Number(win.PX_TIMEOUT_MS) : undefined;
  const fromEnv = Number(environment.pxTimeoutMs);
  const chosen = [fromAttr, fromWin, fromEnv, 8000].find(v => typeof v === 'number' && !Number.isNaN(v)) as number;
  console.log('[PX] using timeout(ms):', chosen, { fromAttr, fromWin, fromEnv });
  return chosen;
}

ensurePx(resolvePxTimeout())
  .then(() => {
    clearBootStatus();
    console.log('[NG] bootstrapping Angular at', performance.now());
    platformBrowserDynamic()
      .bootstrapModule(AppModule)
      .then(() => console.log('[NG] Angular bootstrapped at', performance.now()))
      .catch(err => console.error(err));
  })
  .catch(err => {
    console.error(err);
    setBootStatus('Required security script failed to load. Please refresh.', true);
    // Fail-fast: do not bootstrap Angular
  });
