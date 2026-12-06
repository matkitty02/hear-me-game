// The game's state machine. Each screen is a state; moving between them goes through the URL hash,
// so the browser back button works and a refresh keeps you on the same screen.

export type ScreenId = 'title' | 'who' | 'credits' | 'map' | 'gallery' | 'scene' | 'reveal' | 'ending';

const SCREENS: ScreenId[] = ['title', 'who', 'credits', 'map', 'gallery', 'scene', 'reveal', 'ending'];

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

// Cleanup for the screen being left (e.g. a window key listener). Run before each new screen renders.
let leaving: (() => void)[] = [];
export function onLeave(fn: () => void): void {
  leaving.push(fn);
}

export function onRouteChange(render: (r: Route) => void): void {
  const run = () => {
    leaving.forEach((fn) => fn());
    leaving = [];
    render(currentRoute());
  };
  window.addEventListener('hashchange', run);
  run();
}
