import { h } from '../dom';
import { backButton } from './common';

/** Stand-in for screens from later milestones. */
export function laterScreen(name: string, milestone: number): HTMLElement {
  return h(
    'main',
    { class: 'screen screen-later' },
    backButton(),
    h('div', { class: 'paper later' }, h('h2', {}, name), h('p', {}, `Coming in milestone ${milestone}.`)),
  );
}
