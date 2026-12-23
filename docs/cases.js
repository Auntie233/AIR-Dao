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
  const label = button.textContent;
  const fields = button.dataset.copy.split(' ').map(id => document.getElementById(id));
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(fields.map(field => field.innerText).join('\n\n'));
      button.textContent = '已复制';
    } catch {
      const range = document.createRange();
      range.setStartBefore(fields[0]);
      range.setEndAfter(fields[fields.length - 1]);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = '已选中，请手动复制';
    }
    setTimeout(() => button.textContent = label, 2200);
  };
}
