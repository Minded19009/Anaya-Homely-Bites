const dish = document.querySelector('#dish');
const quantity = document.querySelector('#weight');
const preferredDate = document.querySelector('#date');
const today = new Date();
const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000);
preferredDate.min = localDate.toISOString().slice(0,10);

document.querySelectorAll('.pick').forEach(link => {
  link.addEventListener('click', () => { dish.value = link.dataset.dish; });
});
document.querySelector('#enquiry').addEventListener('submit', event => {
  event.preventDefault();
  const lines = ['Hello Anaya Homely Bites! I’d like to enquire about a bulk order.', 'Dish: ' + dish.value];
  if (quantity.value) lines.push('Requested quantity: ' + quantity.value + ' kg');
  if (preferredDate.value) lines.push('Preferred date: ' + preferredDate.value);
  lines.push('Please confirm availability and pricing.');
  const chat = new URL(event.currentTarget.action);
  chat.searchParams.set('text', lines.join('\n'));
  window.location.assign(chat.href);
});

// Keep native disclosures usable before JavaScript loads.
const faqRows = [];
document.querySelectorAll('details[name="ordering-faq"]').forEach((detail, index) => {
  const row = document.createElement('div');
  row.className = 'faq-row';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'faq-trigger';
  button.textContent = detail.querySelector('summary').textContent;
  const icon = document.createElement('span');
  icon.className = 'faq-icon';
  icon.setAttribute('aria-hidden', 'true');
  button.append(icon);
  const panel = document.createElement('div');
  panel.className = 'faq-body';
  panel.id = 'answer-' + index;
  button.setAttribute('aria-controls', panel.id);
  const inner = document.createElement('div');
  inner.append(detail.querySelector('p'));
  panel.append(inner);
  row.append(button, panel);
  detail.replaceWith(row);
  function setExpanded(expanded) {
    button.setAttribute('aria-expanded', String(expanded));
    panel.setAttribute('aria-hidden', String(!expanded));
    row.classList.toggle('expanded', expanded);
  }
  setExpanded(false);
  faqRows.push(setExpanded);
  button.addEventListener('click', () => {
    const opening = button.getAttribute('aria-expanded') === 'false';
    faqRows.forEach((update, other) => update(opening && other === index));
  });
});

const weightOptions = document.querySelector('#weight-options');
const weights = [...weightOptions.querySelectorAll('button')];
function markQuantity() {
  weights.forEach(button => button.setAttribute('aria-pressed',
    String(Number(quantity.value) === Number(button.dataset.kg))));
}
weights.forEach(button => button.addEventListener('click', () => {
  quantity.value = button.dataset.kg;
  markQuantity();
}));
quantity.addEventListener('input', markQuantity);
markQuantity();
weightOptions.hidden = false;
