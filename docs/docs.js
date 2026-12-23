if (navigator.clipboard) {
  for (const box of document.querySelectorAll('figure')) {
    if (box.querySelector('[data-copy]')) continue;
    const code = box.querySelector('pre');
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.textContent = '复制';
    copy.setAttribute('aria-live', 'polite');
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(code.textContent);
        copy.textContent = '已复制';
      } catch {
        window.getSelection().selectAllChildren(code);
        copy.textContent = '已选中，请手动复制';
      }
    };
    box.querySelector('figcaption').append(copy);
  }
}
const links = [...document.querySelectorAll('aside a')];
const sections = links.map(link => document.querySelector(link.hash));
let previous;
function highlight() {
  let current = 0;
  for (let i = 1; i < sections.length; i++) {
    if (sections[i].getBoundingClientRect().top > 115) break;
    current = i;
  }
  if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 1) current = links.length - 1;
  if (previous === links[current]) return;
  if (previous) previous.removeAttribute('aria-current');
  previous = links[current];
  previous.setAttribute('aria-current', 'location');
}
addEventListener('scroll', highlight, {passive: true});
addEventListener('resize', highlight);
highlight();
