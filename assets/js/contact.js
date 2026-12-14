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
