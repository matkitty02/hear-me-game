import { h } from '../dom';
import { backButton } from './common';

/** "About this project": Matina's fieldwork notes and the game idea. */
export function aboutScreen(): HTMLElement {
  return h(
    'main',
    { class: 'screen screen-about' },
    backButton(),
    h('h2', {}, 'About this project'),
    h('h3', { class: 'section-label' }, 'Searching for the places'),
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
    h('h3', { class: 'section-label' }, 'The game'),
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
