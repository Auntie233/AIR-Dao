const language = document.getElementById('language');
const labels = [...document.querySelectorAll('[data-label-en]')].map(el => [el, el.getAttribute('aria-label')]);
const translated = [...document.querySelectorAll('[data-en]')].map(el => [el, el.tagName === 'META' ? el.content : el.textContent]);
const timers = new Map();
let english;
function renderLanguage() {
  const en = new URLSearchParams(location.search).get('lang') === 'en';
  if (english === en) return;
  english = en;
  document.documentElement.lang = en ? 'en' : 'zh-CN';
  language.textContent = en ? '中文' : 'EN';
  language.lang = en ? 'zh-CN' : 'en';
  language.hidden = false;
  for (const [el, zh] of translated) {
    const text = en ? el.dataset.en : zh;
    if (el.tagName === 'META') el.content = text;
    else el.textContent = text;
  }
  for (const [el, zh] of labels) el.setAttribute('aria-label', en ? el.dataset.labelEn : zh);
  for (const link of document.querySelectorAll('a[href^="/"]')) {
    if (link.pathname === '/' || link.pathname === '/docs/') link.setAttribute('href', link.pathname + (en ? '?lang=en' : '') + link.hash);
  }
  for (const button of document.querySelectorAll('[data-copy]')) {
    clearTimeout(timers.get(button));
    button.dataset.label = button.textContent;
  }
}
language.onclick = () => {
  const url = new URL(location.href);
  if (english) url.searchParams.delete('lang');
  else url.searchParams.set('lang', 'en');
  history.replaceState(history.state, '', url);
  renderLanguage();
};
renderLanguage();
window.addEventListener('popstate', renderLanguage);

const referenceSections = new Set(['contents', 'start', 'agent', 'mcp', 'session', 'tables', 'source', 'kit', 'recipes', 'catalog', 'performance', 'help']);
const choices = document.querySelectorAll('.choices a');
function showCase() {
  if (referenceSections.has(location.hash.slice(1))) {
    location.replace('reference.html' + location.hash);
    return;
  }
  const active = Array.from(choices).find(link => link.hash === location.hash) || choices[0];
  for (const link of choices) {
    document.querySelector(link.hash).hidden = link !== active;
    if (link === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
showCase();
window.addEventListener('hashchange', showCase);
for (const link of choices) {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    showCase();
  });
}
window.addEventListener('popstate', showCase);
for (const button of document.querySelectorAll('[data-copy]')) {
  button.hidden = false;
  const fields = button.dataset.copy.split(' ').map(id => document.getElementById(id));
  button.onclick = async () => {
    const en = english;
    try {
      await navigator.clipboard.writeText(fields.map(field => field.innerText).join('\n\n'));
      if (en !== english) return;
      button.textContent = en ? 'Copied' : '已复制';
    } catch {
      if (en !== english) return;
      const range = document.createRange();
      range.setStartBefore(fields[0]);
      range.setEndAfter(fields[fields.length - 1]);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = en ? 'Selected, copy manually' : '已选中，请手动复制';
    }
    clearTimeout(timers.get(button));
    timers.set(button, setTimeout(() => button.textContent = button.dataset.label, 2200));
  };
}
