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

// Menu filters and progressively revealed dishes.
const foods = [...document.querySelectorAll('.food')];
const filters = document.querySelector('.filters');
const more = document.querySelector('#more-dishes');
const countLabel = document.querySelector('#dish-count');
const batchSize = 8;
let matching = foods;
let visibleCount = batchSize;

function showDishes() {
  const visible = new Set(matching.slice(0, visibleCount));
  for (const card of foods) card.hidden = !visible.has(card);
  more.hidden = visible.size === matching.length;
  countLabel.textContent = visible.size + ' of ' + matching.length + ' dishes';
}

filters.addEventListener('click', event => {
  const tab = event.target.closest('button');
  if (!tab || tab.getAttribute('aria-pressed') === 'true') return;
  filters.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
  tab.setAttribute('aria-pressed', 'true');
  matching = foods.filter(card => tab.dataset.category === '0' || card.dataset.group === tab.dataset.category);
  visibleCount = batchSize;
  showDishes();
  for (const card of matching.slice(0, batchSize)) {
    card.animate([{opacity: 0, transform: 'translateY(10px)'}, {opacity: 1, transform: 'none'}],
      {duration: 320, easing: 'ease-out'});
  }
});

more.addEventListener('click', () => {
  const firstNew = matching[visibleCount];
  visibleCount += batchSize;
  showDishes();
  firstNew.querySelector('select, button').focus({preventScroll: true});
  firstNew.scrollIntoView({block: 'start', behavior: 'smooth'});
});
showDishes();

// Rebuild prices from the current menu, never from saved cart data.
const products = new Map();
const prices = value => 'Rs. ' + value;
const storageKey = 'anaya-menu-cart-v1';
const dialog = document.querySelector('#cart');
const cartButton = document.querySelector('#view-cart');
const cartItems = document.querySelector('#cart-items');
const lineTemplate = document.querySelector('#cart-row');
const checkout = document.querySelector('#checkout');

for (const card of foods) {
  const name = card.querySelector('h3').textContent;
  const select = card.querySelector('select');
  const add = card.querySelector('button');
  const variants = select ? [...select.options] : [card];
  variants.forEach((option, index) => {
    const variant = select ? option.textContent : '';
    let label = name;
    if (variant) {
      label = name.replace('Chicken / Beef ', '').replace(/ \([^)]*\/[^)]*\)$/, '') + ' — ' + variant;
    }
    products.set(card.dataset.id + '-' + index, {
      label, price: Number(option.dataset.price), image: card.querySelector('img').src
    });
  });
  function selectProduct() {
    add.dataset.key = card.dataset.id + '-' + (select ? select.selectedIndex : 0);
    const product = products.get(add.dataset.key);
    card.querySelector('strong').textContent = prices(product.price);
    add.setAttribute('aria-label', 'Add ' + product.label + ' to cart');
    add.classList.remove('added');
    add.textContent = 'Add to Cart';
  }
  selectProduct();
  select?.addEventListener('change', selectProduct);
  let feedback;
  add.addEventListener('click', () => {
    changeQuantity(add.dataset.key, 1);
    add.classList.add('added');
    add.textContent = 'Added ✓';
    clearTimeout(feedback);
    feedback = setTimeout(selectProduct, 950);
  });
}

function readCart() {
  try {
    const entries = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return new Map(entries.filter(([key, qty]) =>
      products.has(key) && Number.isSafeInteger(qty) && qty > 0));
  } catch {
    return new Map();
  }
}

let cart = readCart();
function changeQuantity(key, delta) {
  const quantity = (cart.get(key) || 0) + delta;
  if (delta === 0 || quantity <= 0) cart.delete(key);
  else cart.set(key, quantity);
  try { localStorage.setItem(storageKey, JSON.stringify([...cart])); } catch {}
  renderCart();
}

function renderCart() {
  let count = 0;
  let total = 0;
  const lines = ['Hello Ammi! I’d like to order:', ''];
  const previous = new Map([...cartItems.children].map(row => [row.dataset.key, row]));
  for (const [key, quantity] of cart) {
    const {label, price, image} = products.get(key);
    count += quantity;
    total += price * quantity;
    lines.push(quantity + ' × ' + label + ' = ' + prices(price * quantity));
    let row = previous.get(key);
    previous.delete(key);
    if (!row) {
      row = lineTemplate.content.firstElementChild.cloneNode(true);
      row.dataset.key = key;
      row.querySelector('img').src = image;
      row.querySelector('h4').textContent = label;
      for (const button of row.querySelectorAll('button')) {
        const action = {'-1':'Decrease quantity of', '1':'Increase quantity of', '0':'Remove'};
        button.setAttribute('aria-label', action[button.dataset.change] + ' ' + label);
      }
      cartItems.append(row);
    }
    row.querySelector('span').textContent = quantity;
    row.querySelector('strong').textContent = prices(price * quantity);
    row.querySelector('[data-change="-1"]').disabled = quantity === 1;
  }
  previous.forEach(row => row.remove());
  cartButton.hidden = count === 0;
  cartButton.querySelector('#cart-count').textContent = count;
  document.querySelector('#cart-sum').textContent = prices(total);
  document.querySelector('#subtotal').textContent = prices(total);
  lines.push('', 'Subtotal: ' + prices(total), 'Please confirm availability, final prices and delivery charges.');
  checkout.href = 'https://wa.me/923332467645?text=' + encodeURIComponent(lines.join('\n'));
  if (!count && dialog.open) dialog.close();
}

cartItems.addEventListener('click', event => {
  const button = event.target.closest('[data-change]');
  if (button) changeQuantity(button.closest('.cart-line').dataset.key, Number(button.dataset.change));
});
cartButton.addEventListener('click', () => dialog.showModal());
dialog.querySelector('header button').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog && event.clientX < dialog.getBoundingClientRect().left) dialog.close();
});
window.addEventListener('storage', event => {
  if (event.key === storageKey || event.key === null) {
    cart = readCart();
    renderCart();
  }
});
renderCart();
