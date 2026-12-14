const occasionCards = document.querySelectorAll('.occasion');

function showOccasion(activeCard) {
  for (const card of occasionCards) {
    const expanded = card === activeCard;
    card.querySelector('button').setAttribute('aria-expanded', expanded);
    card.querySelector('.occasion-detail').setAttribute('aria-hidden', !expanded);
  }
}

for (const card of occasionCards) {
  const button = card.querySelector('button');
  card.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') showOccasion(card);
  });
  card.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') showOccasion(null);
  });
  button.addEventListener('click', () => {
    showOccasion(button.getAttribute('aria-expanded') === 'true' ? null : card);
  });
  button.addEventListener('keydown', event => {
    if (event.key === 'Escape') showOccasion(null);
  });
}
