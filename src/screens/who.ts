import { h } from '../dom';
import { backButton, confidenceTag } from './common';
import { givenName } from '../content';
import type { Character, Content } from '../types';

export function whoScreen(c: Content): HTMLElement {
  const main = c.characters.filter((ch) => ch.main);
  const others = c.characters.filter((ch) => !ch.main);
  return h(
    'main',
    { class: 'screen screen-who' },
    backButton(),
    h('h2', {}, "Who's who"),
    h('p', { class: 'lede' }, "Haven't seen the film? Start here. No spoilers."),
    h('section', { class: 'cards' }, ...main.map(card)),
    h('h3', { class: 'section-label' }, 'Around them'),
    h('section', { class: 'cards cards-small' }, ...others.map(card)),
  );
}

function card(ch: Character): HTMLElement {
  const given = givenName(ch.name);
  return h(
    'article',
    { class: `card${ch.main ? ' card-main' : ''}` },
    ch.sprite ? sketch(ch, given) : null,
    h(
      'div',
      { class: 'card-body' },
      h('h3', {}, ch.name, ch.nameKo ? h('span', { class: 'ko' }, ` ${ch.nameKo}`) : null),
      h('p', { class: 'role' }, ch.role, ' ', confidenceTag(ch.confidence)),
      h('p', {}, ch.description),
      ch.actor ? h('p', { class: 'actor' }, `Played by ${ch.actor}`) : null,
    ),
  );
}

// Uses the generated sprite once it exists (milestone 6); until then a drawn placeholder frame.
function sketch(ch: Character, label: string): HTMLElement {
  const frame = h('div', { class: 'card-sketch' }, h('span', { class: 'sketch-initial' }, label));
  const img = h('img', {
    src: `${import.meta.env.BASE_URL}sprites/${ch.sprite}-standing.png`,
    alt: `Sketch of ${ch.name}`,
    loading: 'lazy',
  });
  img.addEventListener('load', () => frame.replaceChildren(img));
  return frame;
}
