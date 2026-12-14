function revealContact() {
  document.querySelectorAll('.contact-copy > *').forEach((element, index) => {
    element.animate(
      [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }],
      { duration: 620, delay: index * 85, easing: 'cubic-bezier(.2,.7,.25,1)', fill: 'backwards' }
    );
  });
}

if (document.body.inert) {
  document.addEventListener('intro-finished', revealContact, { once: true });
} else {
  revealContact();
}

const revealContactDetails = new IntersectionObserver(entries => {
  entries.filter(entry => entry.isIntersecting).forEach(({ target }, index) => {
    revealContactDetails.unobserve(target);
    target.animate(
      [{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }],
      { duration: 560, delay: index * 75, easing: 'cubic-bezier(.2,.7,.25,1)', fill: 'backwards' }
    );
  });
}, { threshold: .1 });

document.querySelectorAll('.reach-options a, .delivery-art, .delivery-copy')
  .forEach(item => revealContactDetails.observe(item));

document.querySelectorAll('.order-welcome, .order-paper, .kitchen-photos a, .faq-intro, .faq-questions')
  .forEach(item => revealContactDetails.observe(item));
