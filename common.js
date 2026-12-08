// Shared by the list page (index.html) and the admin page (admin.html).

const firebaseConfig = {
  apiKey: "AIzaSyBgz0JBDmtW-GZt1d0ea-AgWnGUvbHKUkw",
  authDomain: "grocery-backend-a1dc8.firebaseapp.com",
  databaseURL: "https://grocery-backend-a1dc8-default-rtdb.firebaseio.com",
  projectId: "grocery-backend-a1dc8",
  storageBucket: "grocery-backend-a1dc8.appspot.com",
  messagingSenderId: "701141752604",
  appId: "1:701141752604:web:eeb51444deb7eb759f78d9"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.database();

// Adding ?test to the address uses a separate copy of the data under "dev/",
// so changes can be tried without touching the real list.
const TEST = new URLSearchParams(location.search).has('test');
const ROOT = TEST ? 'dev/' : '';
const CATALOG = ROOT + 'Grocery Items';
const CART = ROOT + 'Cart/userID_1';

// Store walking order. Any section not listed here shows up just before Uncategorized.
const ORDER = ['Produce', 'Bread', 'Seafood', 'Meat', 'Packaged Goods', 'Canned Goods', 'Frozen', 'Dairy', 'Drinks', 'Uncategorized'];
const OTHER = 'Uncategorized';

function sortSections(names) {
  const rank = (n) => {
    const i = ORDER.indexOf(n);
    if (i >= 0) return n === OTHER ? 1000 : i;
    return 500; // unknown sections: after the known ones, before Uncategorized
  };
  return [...new Set(names)].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}

const byName = (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
const norm = (s) => String(s || '').trim().toLowerCase();

// Turns the catalog snapshot into { items: [{key, name, section}], sections: [...] }.
function readCatalog(val) {
  const items = [];
  for (const [section, list] of Object.entries(val || {})) {
    for (const [key, name] of Object.entries(list || {})) {
      if (typeof name === 'string' && name.trim()) items.push({ key, name: name.trim(), section });
    }
  }
  items.sort(byName);
  return { items, sections: sortSections([...ORDER, ...items.map(i => i.section)]) };
}

function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== null && v !== false) e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k !== null && k !== undefined && k !== false) e.append(k);
  return e;
}

function toast(msg, action) {
  const box = document.getElementById('toast');
  box.replaceChildren(el('span', {}, msg));
  if (action) box.append(el('button', { type: 'button', onclick: () => { action.run(); box.classList.remove('show'); } }, action.label));
  box.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => box.classList.remove('show'), action ? 6000 : 2500);
}

if (TEST) document.addEventListener('DOMContentLoaded', () => {
  document.body.prepend(el('div', { class: 'testbar' }, 'TEST MODE: changes here do not touch the real list'));
});
