const mobilePattern = /Android|iPhone|iPad|iPod|Mobile/i;

export function isMobileDevice(): boolean {
  return typeof window !== 'undefined' && (
    window.matchMedia('(pointer: coarse)').matches ||
    mobilePattern.test(navigator.userAgent)
  );
}

export async function enterMobileImmersive(): Promise<boolean> {
  if (!isMobileDevice()) return true;

  // Keep the orientation gate inside the fullscreen game root so it remains
  // visible if the browser refuses to lock the phone to landscape.
  const root = document.getElementById('game-root') as (HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void }) | null;
  if (!root) return false;
  const fullscreen = root;
  const request = fullscreen.requestFullscreen?.bind(fullscreen) ?? fullscreen.webkitRequestFullscreen?.bind(fullscreen);
  const standalone = window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((navigator as Navigator & { standalone?: boolean }).standalone);

  if (!document.fullscreenElement && request) {
    try {
      await request();
    } catch {
      return false;
    }
  } else if (!document.fullscreenElement && !standalone) {
    // iOS Safari does not expose a general-purpose page fullscreen API.
    return false;
  }

  document.body.classList.add('mobile-fullscreen');
  const orientation = screen.orientation as ScreenOrientation & { lock?: (value: string) => Promise<void> };
  try {
    await orientation.lock?.('landscape');
  } catch {
    // Fullscreen can still work when the browser does not permit orientation locking.
  }
  return true;
}

export function setupMobileOrientationGate(): void {
  const gate = document.getElementById('mobile-orientation-gate');
  const button = document.getElementById('mobile-orientation-start');
  const hint = document.getElementById('mobile-orientation-hint');
  if (!gate || !button || !isMobileDevice()) return;

  const standalone = window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
  if (standalone || document.fullscreenElement) document.body.classList.add('mobile-fullscreen');
  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement || standalone) document.body.classList.add('mobile-fullscreen');
    else document.body.classList.remove('mobile-fullscreen');
  });

  button.addEventListener('click', async () => {
    button.setAttribute('disabled', 'true');
    button.textContent = 'ATIVANDO MODO DE JOGO...';
    const ready = await enterMobileImmersive();
    if (ready) {
      document.body.classList.add('mobile-fullscreen');
      gate.classList.add('is-requested');
      if (hint) hint.textContent = 'Modo de jogo ativado. Boa jornada!';
    } else {
      button.removeAttribute('disabled');
      const isAppleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent);
      button.textContent = isAppleMobile ? 'ABRIR COMO APLICATIVO' : 'TENTAR TELA CHEIA NOVAMENTE';
      if (hint) hint.textContent = isAppleMobile
        ? 'No Safari, use Compartilhar → Adicionar à Tela de Início para jogar sem as barras do navegador.'
        : 'O navegador bloqueou a tela cheia. Toque novamente ou gire o aparelho.';
    }
  });
}
