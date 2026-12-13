import { h } from '../dom';
import { go, type ScreenId } from '../router';

export function backButton(to: ScreenId = 'title', label = 'Back'): HTMLButtonElement {
  return h('button', { class: 'btn btn-ghost back', type: 'button', onclick: () => go(to) }, `← ${label}`);
}
