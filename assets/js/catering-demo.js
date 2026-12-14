const cateringDemo = document.querySelector('#whatsapp-demo');
document.querySelector('#open-whatsapp-demo').addEventListener('click', () => cateringDemo.showModal());

const menu = [
  ['Tonijn deluxe', 850], ['Broodje Benny’s', 950], ['Grillworst', 700],
  ['Filet americain', 750], ['Benny’s truffelkip', 1300], ['Benny’s rustiek kip', 1150],
  ['Benny’s gezond', 750], ['Kipfilet', 800],
  ['Msemmen Benny’s', 1300], ['Msemmen tonijn', 1400], ['Msemmen grillworst', 1200],
  ['Bot bot Benny’s', 750], ['Bot bot tonijn', 850], ['Bot bot grillworst', 700],
  ['Avocadoshake', 500], ['Iced coffee klein', 550], ['Iced coffee groot', 700],
  ['Iced matcha klein', 600], ['Iced matcha groot', 800]
];
const form = document.querySelector('#catering-raming');
const result = document.querySelector('#demo-bedrag');
const euro = cents => new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' }).format(cents / 100);
const quantities = menu.map(([name, price]) => {
  const label = document.createElement('label');
  const count = document.createElement('input');
  count.type = 'number';
  count.min = '0';
  count.max = '999';
  count.step = '1';
  count.placeholder = '0';
  label.append(name + ' · ' + euro(price), count);
  form.querySelector('#demo-producten').append(label);
  return count;
});

function priceOrder(subtotal, sandwiches) {
  const percentage = sandwiches >= 50 ? 10 : sandwiches >= 20 ? 8 : sandwiches >= 10 ? 5 : 0;
  const discount = Math.round((sandwiches >= 50 ? subtotal.total : subtotal.sandwiches) * percentage / 100);
  return { percentage, discount, freeDelivery: sandwiches >= 50 || subtotal.total >= 15000 };
}

form.addEventListener('input', () => { result.textContent = ''; });
form.addEventListener('submit', event => {
  event.preventDefault();
  const items = quantities.map(input => Number(input.value));
  const sandwiches = items.slice(0, 8).reduce((sum, quantity) => sum + quantity, 0);
  const order = items.map((quantity, i) => quantity * menu[i][1]);
  const sum = values => values.reduce((total, value) => total + value, 0);
  const subtotal = { total: sum(order), sandwiches: sum(order.slice(0, 8)) };
  if (!subtotal.total) {
    result.textContent = 'Voeg minstens één product toe.';
    return;
  }
  const { percentage, discount, freeDelivery } = priceOrder(subtotal, sandwiches);
  const delivery = document.querySelector('#demo-uitvoering').value === 'afhalen'
    ? 'Afhalen.' : freeDelivery ? 'Gratis bezorging.' : 'Eventuele bezorgkosten worden afgestemd.';
  result.textContent = 'Subtotaal ' + euro(subtotal.total) + ' · korting ' + percentage + '% (' +
    euro(discount) + ') · prijsindicatie ' + euro(subtotal.total - discount) + '. ' + delivery;
});
