import { h } from '../dom';
import { backButton, confidenceTag } from './common';
import { characterStillUrl, givenName, spriteUrl } from '../content';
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
    ch.sprite || characterStillUrl(ch.id) ? sketch(ch, given) : null,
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

// The generated sprite if there is one, else the character poster or film still, else a drawn placeholder frame.
function sketch(ch: Character, label: string): HTMLElement {
  const sprite = ch.sprite ? spriteUrl(`${ch.sprite}-standing`) : null;
  const still = characterStillUrl(ch.id);
  return h(
    'div',
    { class: `card-sketch${!sprite && still ? ' card-photo' : ''}` },
    sprite
      ? h('img', { src: sprite, alt: `Sketch of ${ch.name}`, loading: 'lazy' })
      : still
        ? h('img', { src: still, alt: `${ch.name} in Hear Me: Our Summer`, loading: 'lazy' })
        : h('span', { class: 'sketch-initial' }, label),
  );
}
