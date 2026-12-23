const referenceSections = new Set(['contents', 'start', 'agent', 'mcp', 'session', 'platforms', 'tables', 'source', 'kit', 'recipes', 'catalog', 'performance', 'help']);
const choices = document.querySelectorAll('.choices a');
function showCase() {
  if (referenceSections.has(location.hash.slice(1))) {
    location.replace('reference.html' + location.search + location.hash);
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
