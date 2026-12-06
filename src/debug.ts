// Dev builds only: shows the meters and flags, and lets you nudge them to test all three endings.
import { h } from './dom';
import { state, save, maxScores, selectEnding } from './game';
import { storyStops } from './content';
import { go } from './router';
import type { Content } from './types';

export function mountDebug(c: Content): void {
  const out = h('pre', {});
  const nudge = (m: 'yeoreum' | 'gaeul', d: number) => () => {
    state[m] += d;
    save();
    render();
  };
  const toggleShout = () => {
    const i = state.flags.indexOf('shouted_once');
    if (i >= 0) state.flags.splice(i, 1);
    else state.flags.push('shouted_once');
    save();
    render();
  };
  const btn = (label: string, fn: () => void) => h('button', { type: 'button', onclick: fn }, label);
  const panel = h(
    'details',
    { class: 'debug' },
    h('summary', {}, 'debug'),
    out,
    h(
      'div',
      {},
      btn('Y−', nudge('yeoreum', -1)),
      btn('Y+', nudge('yeoreum', 1)),
      btn('G−', nudge('gaeul', -1)),
      btn('G+', nudge('gaeul', 1)),
      btn('shouted', toggleShout),
      btn('play ending', () => {
        state.completed = storyStops(c).map((s) => s.id);
        state.current = null;
        state.ending = selectEnding(c);
        save();
        go('ending');
      }),
    ),
  );
  function render() {
    const max = maxScores(c);
    out.textContent = [
      `yeoreum ${state.yeoreum} / ${max.yeoreum}`,
      `gaeul   ${state.gaeul} / ${max.gaeul}`,
      `ending  ${selectEnding(c)}`,
      `flags   ${state.flags.join(', ') || '-'}`,
      `stop    ${state.current ? `${state.current.stop} #${state.current.beat}` : '-'}`,
    ].join('\n');
  }
  panel.addEventListener('toggle', render);
  window.addEventListener('hashchange', render);
  document.body.append(panel);
  render();
}
