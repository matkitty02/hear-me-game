// The game's state machine. Each screen is a state; moving between them goes through the URL hash,
// so the phone's back button works and a refresh keeps you on the same screen.

export type ScreenId = 'title' | 'who' | 'credits' | 'map' | 'gallery';

const SCREENS: ScreenId[] = ['title', 'who', 'credits', 'map', 'gallery'];

export function currentScreen(): ScreenId {
  const id = location.hash.replace(/^#\/?/, '') as ScreenId;
  return SCREENS.includes(id) ? id : 'title';
}

export function go(id: ScreenId): void {
  const hash = id === 'title' ? '#/' : `#/${id}`;
  if (location.hash === hash) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = hash;
}

export function onScreenChange(render: (id: ScreenId) => void): void {
  window.addEventListener('hashchange', () => render(currentScreen()));
  render(currentScreen());
}
