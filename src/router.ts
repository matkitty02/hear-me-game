// The game's state machine. Each screen is a state; moving between them goes through the URL hash,
// so the browser back button works and a refresh keeps you on the same screen.

export type ScreenId = 'title' | 'who' | 'credits' | 'map' | 'gallery' | 'scene';

const SCREENS: ScreenId[] = ['title', 'who', 'credits', 'map', 'gallery', 'scene'];

export interface Route {
  screen: ScreenId;
  param?: string;
}

export function currentRoute(): Route {
  const [id, param] = location.hash.replace(/^#\/?/, '').split('/');
  return SCREENS.includes(id as ScreenId) ? { screen: id as ScreenId, param } : { screen: 'title' };
}

export function go(id: ScreenId, param?: string): void {
  const hash = id === 'title' ? '#/' : `#/${id}${param ? `/${param}` : ''}`;
  if (location.hash === hash) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = hash;
}

export function onRouteChange(render: (r: Route) => void): void {
  window.addEventListener('hashchange', () => render(currentRoute()));
  render(currentRoute());
}
