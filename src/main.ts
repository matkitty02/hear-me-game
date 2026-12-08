import './style.css';
import { loadContent, contentSummary, nextStop } from './content';
import { state } from './game';
import { onRouteChange, type Route, type ScreenId } from './router';
import { titleScreen } from './screens/title';
import { whoScreen } from './screens/who';
import { creditsScreen } from './screens/credits';
import { mapScreen } from './screens/map';
import { sceneScreen } from './screens/scene';
import { revealScreen } from './screens/reveal';
import { galleryScreen } from './screens/gallery';
import { endingScreen } from './screens/ending';
import { mountDebug } from './debug';

const content = loadContent();
if (import.meta.env.DEV) {
  console.info('[content]', contentSummary(content));
  mountDebug(content);
}
const app = document.getElementById('app')!;

const screens: Record<ScreenId, (r: Route) => HTMLElement> = {
  title: () => titleScreen(content),
  who: () => whoScreen(content),
  credits: () => creditsScreen(content),
  map: (r) => mapScreen(content, r.param === 'film' ? 'film' : 'route'),
  scene: (r) => sceneScreen(content, r.param ?? ''),
  reveal: (r) => revealScreen(content, r.param ?? ''),
  gallery: () => galleryScreen(content),
  ending: () => endingScreen(content),
};

onRouteChange((r) => {
  // Only the next stop on the route can be played; anything else goes back to the route.
  if (r.screen === 'scene' && r.param !== nextStop(content, state.completed)?.id) {
    location.replace('#/map');
    return;
  }
  app.replaceChildren(screens[r.screen](r));
  app.dataset.screen = r.screen;
  window.scrollTo(0, 0);
});
