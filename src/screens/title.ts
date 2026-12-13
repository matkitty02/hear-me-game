import { h } from '../dom';
import { go } from '../router';
import { hasSave } from '../game';
import type { Content } from '../types';

export function titleScreen(c: Content): HTMLElement {
  return h(
    'main',
    { class: 'screen screen-title' },
    h(
      'div',
      { class: 'title-card' },
      h('p', { class: 'eyebrow' }, `${c.credits.film.titleKo} · a delivery route through Seoul`),
      h('h1', { class: 'title' }, h('em', {}, 'Hear Me'), h('br'), 'Delivery Route'),
      h('p', { class: 'premise' }, 'Summer in Seoul, a scooter full of lunchboxes, and a love story told in sign language.'),
      h(
        'div',
        { class: 'about' },
        h(
          'p',
          {},
          "You are Yong-jun. You have a philosophy degree, no plan, and a delivery route for your parents' lunchbox shop. ",
          'On one delivery you meet Yeo-reum, who spends her days making her younger sister Ga-eul\'s swimming dream possible. ',
          'You learned sign language as a kid, so you sign to her.',
        ),
      ),
      h(
        'nav',
        { class: 'menu' },
        h('button', { class: 'btn btn-primary', type: 'button', onclick: () => go('map') }, hasSave() ? 'Continue' : 'Start'),
        h('button', { class: 'btn', type: 'button', onclick: () => go('gallery') }, 'Gallery'),
        h('button', { class: 'btn', type: 'button', onclick: () => go('who') }, "Who's who"),
      ),
      projectAbout(),
      h('button', { class: 'link-btn', type: 'button', onclick: () => go('credits') }, 'Credits and sources'),
    ),
  );
}


/** "About this project": Matina's fieldwork notes and the game idea, closed by default. */
function projectAbout(): HTMLElement {
  return h(
    'details',
    { class: 'project' },
    h('summary', {}, 'About this project'),
    h('h2', {}, 'Searching for the places'),
    h(
      'p',
      {},
      'I visited the filming locations on foot with my mom, who had come to see me, so I got to show her around at the same time. ',
      "Almost every place was hard to find. Often I couldn't tell where the scene had been shot, and at some places I was standing in the right spot but couldn't get the same view as the film, which was a little unfortunate for the project. ",
      'Still, I got to see a real residential neighbourhood, and later Mangwon Market too.',
    ),
    h(
      'p',
      {},
      'Recording the sound was one of the nicest parts. I had to stay quiet, and that made me notice everything around me. ',
      'Locals were probably wondering what we were doing in their neighbourhood, and I got some looks while taking pictures, so I had to step out of my comfort zone.',
    ),
    h('h2', {}, 'The game'),
    h(
      'p',
      {},
      "You play Yong-jun on his delivery route. The 15 stops are real filming locations of ",
      h('em', {}, 'Hear Me: Our Summer'),
      ' (청설, 2024), and you ride them in the order the scenes come in the film, so the route retells the story. ',
      'At each stop a scene plays over a still from the film. Your choices change how much Yeo-reum and Ga-eul trust you, and they remember what you did, so later lines change because of it.',
    ),
    h(
      'p',
      {},
      "After the last stop one of three endings plays: one follows the film's own ending, and two are my own (",
      h('em', {}, 'Written on the Lid'),
      ' and ',
      h('em', {}, 'Out of Season'),
      '). A closing card, "Who heard what", then shows what the film was quietly hiding.',
    ),
    h(
      'p',
      {},
      "The Gallery puts each film still next to my photo of the same place today. The map also shows filming places the route doesn't reach. ",
      'The background sound in each scene is from my own recordings on site, and it fades low when Ga-eul speaks.',
    ),
  );
}
