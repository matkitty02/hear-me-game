import './style.css';
import { loadContent, contentSummary } from './content';
import { onScreenChange, type ScreenId } from './router';
import { titleScreen } from './screens/title';
import { whoScreen } from './screens/who';
import { creditsScreen } from './screens/credits';
import { laterScreen } from './screens/later';

const content = loadContent();
if (import.meta.env.DEV) console.info('[content]', contentSummary(content));
const app = document.getElementById('app')!;

const screens: Record<ScreenId, () => HTMLElement> = {
  title: () => titleScreen(content),
  who: () => whoScreen(content),
  credits: () => creditsScreen(content),
  map: () => laterScreen('Map', 3),
  gallery: () => laterScreen('Gallery', 4),
};

onScreenChange((id) => {
  app.replaceChildren(screens[id]());
  app.dataset.screen = id;
  window.scrollTo(0, 0);
});
