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
new ResizeObserver(highlight).observe(document.querySelector('article'));
