function revealStory() {
  const lines = document.querySelectorAll('.story-copy > *');
  lines.forEach((line, index) => {
    line.animate(
      [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 650, delay: index * 85, easing: 'cubic-bezier(.2,.7,.25,1)', fill: 'backwards' }
    );
  });
}

if (document.body.inert) {
  document.addEventListener('intro-finished', revealStory, { once: true });
} else {
  revealStory();
}

const familyStory = document.querySelector('.family-spread');
const revealFamily = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  revealFamily.disconnect();
  const picture = familyStory.querySelector('img');
  if (picture.complete) {
    picture.animate([{ transform: 'scale(1.07)' }, { transform: 'scale(1)' }],
      { duration: 1250, easing: 'ease-out' });
  }
  familyStory.querySelectorAll('.family-text > *').forEach((line, index) => {
    line.animate(
      [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
      { duration: 560, delay: index * 65, easing: 'ease-out', fill: 'backwards' }
    );
  });
}, { threshold: .08 });
revealFamily.observe(familyStory);

const revealValues = new IntersectionObserver(entries => {
  const visible = entries.filter(entry => entry.isIntersecting);
  visible.forEach(({ target }, index) => {
    revealValues.unobserve(target);
    target.animate(
      [{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }],
      { duration: 580, delay: index * 85, easing: 'cubic-bezier(.2,.7,.25,1)', fill: 'backwards' }
    );
  });
}, { threshold: .1 });

document.querySelectorAll('.values-grid li').forEach(card => revealValues.observe(card));

const showLetter = new IntersectionObserver(([entry], observer) => {
  if (!entry.isIntersecting) return;
  observer.disconnect();
  entry.target.animate(
    [{ opacity: 0, transform: 'translateY(24px) rotate(2deg)' }, { opacity: 1, transform: 'none' }],
    { duration: 780, easing: 'cubic-bezier(.2,.7,.25,1)' }
  );
  entry.target.querySelector('.letter-closing span').animate(
    [{ clipPath: 'inset(-25% 110% -30% -15%)' }, { clipPath: 'inset(-25% -30% -30% -15%)' }],
    { delay: 450, duration: 850, easing: 'ease-in-out', fill: 'backwards' }
  );
}, { threshold: .15 });
showLetter.observe(document.querySelector('.letter-paper'));
