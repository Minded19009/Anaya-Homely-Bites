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
  const entries={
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


// Keep each review pass exactly one set wide, including the gap at its end.
(() => {
  const section = document.querySelector('.table-reviews');
  const track = section.querySelector('.review-track');
  const original = track.firstElementChild;
  const viewport = section.querySelector('.review-window');

  const dishGroup = document.querySelector('.dish-ribbon-group');
  let animation;
  let duration = 0;
  let setWidth = 0;
  let pointer = null;
  let lastX = 0;
  let hovered = false;

  function syncMotion() {
    if (!animation) return;
    if (hovered || pointer !== null) animation.pause();
    else animation.play();
  }

  function sizeTrack() {
    const width = original.getBoundingClientRect().width;
    const speed = dishGroup.getBoundingClientRect().width / 32 * .8;
    if (!width || !speed) return;
    const copies = Math.ceil(viewport.clientWidth / width) + 1;
    while (track.childElementCount < copies) {
      const duplicate = original.cloneNode(true);
      duplicate.setAttribute('aria-hidden', 'true');
      track.append(duplicate);
    }
    while (track.childElementCount > copies) track.lastElementChild.remove();
    const nextDuration = 1000 * width / speed;
    if (width === setWidth && nextDuration === duration) return;
    const progress = animation ? (animation.currentTime % duration) / duration : 0;
    animation?.cancel();
    setWidth = width;
    duration = nextDuration;
    animation = track.animate(
      [{ transform: 'translateX(0)' }, { transform: 'translateX(' + (-width) + 'px)' }],
      { duration, iterations: Infinity, easing: 'linear' }
    );
    animation.currentTime = progress * duration;
    section.classList.add('is-moving');
    syncMotion();
  }

  viewport.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') { hovered = true; syncMotion(); }
  });
  viewport.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') { hovered = false; syncMotion(); }
  });
  viewport.addEventListener('pointerdown', event => {
    if (!animation || event.pointerType === 'mouse' || !event.isPrimary || pointer !== null) return;
    pointer = event.pointerId;
    hovered = false;
    lastX = event.clientX;
    viewport.setPointerCapture(pointer);
    syncMotion();
  });
  viewport.addEventListener('pointermove', event => {
    if (event.pointerId !== pointer) return;
    const delta = lastX - event.clientX;
    lastX = event.clientX;
    const time = animation.currentTime + delta * duration / setWidth;
    animation.currentTime = ((time % duration) + duration) % duration;
  });
  function finishDrag(event) {
    if (event.pointerId !== pointer) return;
    pointer = null;
    syncMotion();
  }
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => viewport.addEventListener(type, finishDrag));

  sizeTrack();
  const observer = new ResizeObserver(sizeTrack);
  [viewport, original, dishGroup].forEach(element => observer.observe(element));
})();

// Switching answers updates both panels together, even during a transition.
(() => {
  const questions = document.querySelector('.faq-questions');
  const buttons = questions.querySelectorAll('.faq-question');
  questions.addEventListener('click', event => {
    const selected = event.target.closest('.faq-question');
    if (!selected) return;
    const expand = selected.getAttribute('aria-expanded') === 'false';
    buttons.forEach(button => {
      const open = button === selected && expand;
      button.setAttribute('aria-expanded', String(open));
      document.getElementById(button.getAttribute('aria-controls')).inert = !open;
    });
  });
})();
