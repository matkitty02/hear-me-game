import { h } from '../dom';
import { go, type ScreenId } from '../router';

export function backButton(to: ScreenId = 'title', label = 'Back'): HTMLButtonElement {
  return h('button', { class: 'btn btn-ghost back', type: 'button', onclick: () => go(to) }, `← ${label}`);
}

export function confidenceTag(c: string): HTMLElement | null {
  if (c === '2+' || c === 'seen') return null;
  const label = c === '1' ? 'one source' : 'to confirm';
  return h('span', { class: 'tag tag-confidence', title: 'Check during the rewatch' }, label);
}
