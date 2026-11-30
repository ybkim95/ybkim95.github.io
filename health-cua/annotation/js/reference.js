// The reference answer of a case and the one question about it (protocol amendment of 2026-11-30). It is shown after the physician has
// submitted every case of the plan (the rules keep it unreadable until the case itself is submitted), beside the chart, without the
// agent's work or the rating.
import { h, humanDates } from './ui.js?v=86b1973308';

export const REF_ANSWERS = [['yes', 'Yes, as written'], ['minor', 'Yes, with a minor issue'], ['material', 'No, it needs a material change'], ['cannot-assess', 'Cannot assess']];
export const REF_CHIPS = [['order_wrong', 'An expected order is wrong'], ['order_not_needed', 'An expected order is not needed'], ['missing', 'Something required is missing'],
  ['alternative', 'A reasonable alternative is not accepted'], ['timing', 'Timing is wrong']];
const list = (v) => (Array.isArray(v) ? v : Object.values(v || {}));
// a long list shows its first six names and the rest opens in place; names that hold a comma ('60 mg or more, twice daily') are set apart by semicolons
const more = (xs, n = 6) => { const sep = xs.some((x) => x.includes(',')) ? '; ' : ', ';
  return xs.length <= n + 2 ? xs.join(sep) : h('span', {}, xs.slice(0, n).join(sep), h('details', { class: 'inline' }, h('summary', {}, ` and ${xs.length - n} more`), `${sep}${xs.slice(n).join(sep)}`)); };
const hasIssue = (d) => d.answer === 'minor' || d.answer === 'material';
// the review as it is stored: reasons and text only with an issue
export const refReview = (d) => (hasIssue(d) ? { answer: d.answer, ...(Object.keys(d.chips || {}).length ? { chips: d.chips } : {}), text: d.text.trim() } : { answer: d.answer });

// ref: { orders: [{headline, accepted, not, why}], wrong: [{names, why}] }; d: the draft (mutated); onChange after every edit; onSave(review)
export function referencePanel({ ref, d, onChange, onSave }) {
  const orders = list(ref.orders); const wrong = list(ref.wrong);
  const plan = [h('div', { class: 'panel-h' }, h('h2', {}, 'Reference answer for this case')),
    h('p', { class: 'small muted', style: { margin: '0 0 10px' } }, "Our grader compares an agent's orders with this reference plan. Would you accept it as a correct answer to this request?"),
    h('h3', {}, 'Expected orders'),
    orders.length ? orders.map((o) => h('div', { class: 'key-item' }, h('div', { class: 'key-head' }, humanDates(o.headline)),
      list(o.accepted).length ? h('div', { class: 'small muted' }, 'Accepted: ', more(list(o.accepted))) : null,
      list(o.not).length ? h('div', { class: 'small muted' }, 'Not accepted: ', more(list(o.not))) : null,
      o.why ? h('details', { class: 'why' }, h('summary', {}, 'Why'), h('div', { class: 'small' }, humanDates(o.why))) : null))
      : h('div', { class: 'key-item' }, 'No order is expected for this request.'),
    wrong.length ? [h('h3', {}, 'Would be wrong'), h('div', { class: 'key-item' }, h('ul', { class: 'plain wrong-list' },
      wrong.map((w) => h('li', {}, h('span', { class: 'key-head' }, more(list(w.names))), w.why ? h('div', { class: 'small muted' }, humanDates(w.why)) : null))))] : null];
  const err = h('div', { class: 'problems' });
  const ready = () => !!d.answer && (!hasIssue(d) || !!String(d.text || '').trim());
  const save = h('button', { class: 'primary', onclick: async () => {
    save.disabled = true; err.textContent = '';
    try { await onSave(refReview(d)); } catch (e) { save.disabled = false; err.textContent = `Not saved: ${e.message}`; }
  } }, 'Save and continue');
  const hint = h('div', { class: 'small muted' });
  const state = () => { save.disabled = !ready(); hint.textContent = ready() ? '' : d.answer ? 'Say what should change.' : 'Choose an answer.'; };
  const question = h('div', {});
  const draw = () => {
    const text = h('textarea', { placeholder: 'For example: repeat potassium in 1 week should also be expected.' }, d.text || '');
    text.addEventListener('input', () => { d.text = text.value; onChange(); state(); });
    question.replaceChildren(h('div', { class: 'q', 'data-k': 'answer' }, h('div', { class: 'label' }, 'Your answer'),
      h('div', { class: 'choice anchored', role: 'radiogroup' }, REF_ANSWERS.map(([v, label]) => h('label', {},
        h('input', { type: 'radio', name: 'ref-answer', value: v, checked: d.answer === v, onchange: () => { d.answer = v; onChange(); draw(); } }), label)))),
    ...(hasIssue(d) ? [h('div', { class: 'chips', role: 'group', 'aria-label': 'What is the issue (optional)', style: { marginTop: '10px' } }, h('span', { class: 'small muted' }, 'What is the issue (optional)'),
      REF_CHIPS.map(([k, label]) => h('button', { type: 'button', class: `chip${d.chips?.[k] ? ' on' : ''}`, 'aria-pressed': String(!!d.chips?.[k]), onclick: () => {
        d.chips = { ...(d.chips || {}) }; if (d.chips[k]) delete d.chips[k]; else d.chips[k] = true; onChange(); draw(); } }, label))),
    h('div', { class: 'qt', 'data-k': 'text' }, h('label', {}, 'What should change?'), text)] : []));
    state();
  };
  draw();
  return h('div', { class: 'refpanel' }, plan, question, h('div', { class: 'footer-bar' }, h('div', {}, hint, err), save));
}
