// Reserve the overlay header’s actual height when centering the hero copy.
const heroLayout = document.querySelector('.table-layout');
const header = document.querySelector('.bar');
function measureHeader() {
  heroLayout.style.setProperty('--header-height', header.getBoundingClientRect().height + 'px');
}
measureHeader();
new ResizeObserver(measureHeader).observe(header);

// Temporary destinations for the navigation-only review.
(() => {
  const chat='https://wa.me/923332467645';
  const entries={
    ordering:['Order by the kilo','Send your dish, preferred quantity and gathering date. Ammi’s kitchen will confirm availability and pricing.','Enquire on WhatsApp',chat],
    reviews:['Reviews','Visit our customer highlight on Instagram.','View customer stories','https://www.instagram.com/stories/highlights/17937014454313559/'],
    contact:['Contact','Speak to Anaya Homely Bites in Karachi on 0333-2467645.','Call the kitchen','tel:+923332467645']
  };
  const view=document.querySelector('#destination');
  function route(){
    if (document.body.inert) return;
    const entry=entries[location.hash.slice(1)];
    if(!entry){if(view.open)view.close();return;}
    document.querySelector('#destination-title').textContent=entry[0];
    document.querySelector('#destination-copy').textContent=entry[1];
    const link=document.querySelector('#destination-link');
    link.textContent=entry[2];link.href=entry[3];
    if(!view.open)view.showModal();
  }
  view.querySelector('button').addEventListener('click',()=>view.close());
  view.addEventListener('close',()=>{if(entries[location.hash.slice(1)])history.replaceState(null,'',location.href.split('#')[0]);});
  document.addEventListener('intro-finished', route);
  window.addEventListener('hashchange',route);
  route();
})();

// Reveal the film once playback starts. The poster covers missing or blocked media.
const heroFilm = document.querySelector('.table-film');
heroFilm.addEventListener('playing', () => heroFilm.classList.add('is-ready'));
heroFilm.addEventListener('error', () => heroFilm.classList.remove('is-ready'));
if (!heroFilm.paused && heroFilm.readyState >= 2) heroFilm.classList.add('is-ready');
