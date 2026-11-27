// Deal Patrol — search, filters, sorting and rendering.
// Reads the deal list from deals.js, renders one row per deal, and keeps the
// current search and filters in the page URL so a filtered view can be shared.

const VERDICT_LABELS = {
  'new-low': 'New low',
  strong: 'Strong price',
  routine: 'Routine sale',
};

const SORT_LABELS = {
  pct: 'biggest discount first',
  save: 'biggest dollar saving first',
  price: 'lowest price first',
  newlow: 'new lows first',
};

const CATEGORY_CODES = {
  tv: 'TV',
  audio: 'AU',
  computing: 'PC',
  gaming: 'GM',
  home: 'HM',
  kitchen: 'KT',
  toys: 'TY',
  fashion: 'FA',
};

const state = {
  q: '',
  category: 'all',
  store: 'all',
  min: 0,
  sort: 'pct',
  newlows: false,
};

function formatMoney(amount) {
  return '$' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function discountPct(deal) {
  return Math.round((1 - deal.sale / deal.was) * 100);
}

function savingDollars(deal) {
  return deal.was - deal.sale;
}

function verdictLabel(verdict) {
  return VERDICT_LABELS[verdict] || verdict;
}

function readStateFromURL() {
  const params = new URLSearchParams(window.location.search);
  state.q = params.get('q') || '';
  state.category = params.get('cat') || 'all';
  state.store = params.get('store') || 'all';
  state.min = Number(params.get('min') || 0);
  state.sort = params.get('sort') || 'pct';
  state.newlows = params.get('newlows') === '1';
}

function writeStateToURL() {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.category !== 'all') params.set('cat', state.category);
  if (state.store !== 'all') params.set('store', state.store);
  if (state.min > 0) params.set('min', String(state.min));
  if (state.sort !== 'pct') params.set('sort', state.sort);
  if (state.newlows) params.set('newlows', '1');
  const query = params.toString();
  const next = query ? window.location.pathname + '?' + query : window.location.pathname;
  window.history.replaceState(null, '', next);
}

function sortDeals(list) {
  const copy = list.slice();
  if (state.sort === 'save') {
    copy.sort((a, b) => savingDollars(b) - savingDollars(a));
  } else if (state.sort === 'price') {
    copy.sort((a, b) => a.sale - b.sale);
  } else if (state.sort === 'newlow') {
    const rank = { 'new-low': 0, strong: 1, routine: 2 };
    copy.sort((a, b) => (rank[a.verdict] - rank[b.verdict]) || (discountPct(b) - discountPct(a)));
  } else {
    copy.sort((a, b) => (discountPct(b) - discountPct(a)) || (savingDollars(b) - savingDollars(a)));
  }
  return copy;
}

function applyFilters() {
  const needle = state.q.trim().toLowerCase();
  const filtered = DEALS.filter((deal) => {
    if (state.category !== 'all' && deal.category !== state.category) return false;
    if (state.store !== 'all' && deal.store !== state.store) return false;
    if (discountPct(deal) < state.min) return false;
    if (state.newlows && deal.verdict !== 'new-low') return false;
    if (needle) {
      const haystack = [deal.name, deal.detail, deal.store, CATEGORIES[deal.category], deal.source]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(needle)) return false;
    }
    return true;
  });
  return sortDeals(filtered);
}

function dealRow(deal) {
  const row = document.createElement('article');
  row.className = 'deal';
  row.dataset.id = deal.id;

  const tile = document.createElement('div');
  tile.className = 'tile cat-' + deal.category;
  tile.textContent = CATEGORY_CODES[deal.category] || '••';
  row.appendChild(tile);

  const main = document.createElement('div');
  main.className = 'deal-main';

  const name = document.createElement('h2');
  name.className = 'deal-name';
  name.textContent = deal.name;
  main.appendChild(name);

  const detail = document.createElement('p');
  detail.className = 'deal-detail';
  detail.textContent = deal.detail;
  main.appendChild(detail);

  const meta = document.createElement('p');
  meta.className = 'deal-meta';
  meta.textContent = deal.store + ' · ' + CATEGORIES[deal.category] + ' · Checked ' + deal.checked + ' · Source: ' + deal.source;
  main.appendChild(meta);

  const evidence = document.createElement('p');
  evidence.className = 'deal-evidence';
  const chip = document.createElement('span');
  chip.className = 'verdict verdict-' + deal.verdict;
  chip.textContent = verdictLabel(deal.verdict);
  evidence.appendChild(chip);
  evidence.appendChild(document.createTextNode(' ' + deal.evidence));
  main.appendChild(evidence);

  if (deal.note) {
    const note = document.createElement('p');
    note.className = 'deal-note';
    note.textContent = deal.note;
    main.appendChild(note);
  }
  if (deal.alsoAt) {
    const also = document.createElement('p');
    also.className = 'deal-also';
    also.textContent = deal.alsoAt;
    main.appendChild(also);
  }

  row.appendChild(main);

  const price = document.createElement('div');
  price.className = 'deal-price';
  const sale = document.createElement('span');
  sale.className = 'deal-sale';
  sale.textContent = formatMoney(deal.sale);
  price.appendChild(sale);
  const was = document.createElement('span');
  was.className = 'deal-was';
  was.textContent = 'was ' + formatMoney(deal.was);
  price.appendChild(was);
  const save = document.createElement('span');
  save.className = 'deal-save';
  save.textContent = 'Save ' + formatMoney(savingDollars(deal));
  price.appendChild(save);
  row.appendChild(price);

  const pct = document.createElement('span');
  pct.className = 'deal-pct';
  pct.textContent = '−' + discountPct(deal) + '%';
  row.appendChild(pct);

  const link = document.createElement('a');
  link.className = 'deal-link';
  link.href = deal.url;
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = 'View at ' + deal.store + ' →';
  row.appendChild(link);

  return row;
}

function renderDeals() {
  const list = applyFilters();
  const container = document.getElementById('deal-list');
  container.replaceChildren(...list.map(dealRow));
  document.getElementById('no-results').hidden = list.length !== 0;
  const count = document.getElementById('count');
  const active = [];
  if (state.q.trim()) active.push('search “' + state.q.trim() + '”');
  if (state.category !== 'all') active.push(CATEGORIES[state.category]);
  if (state.store !== 'all') active.push(state.store);
  if (state.min > 0) active.push(state.min + '% off or more');
  if (state.newlows) active.push('new lows only');
  const shown = list.length === 1 ? '1 deal' : list.length + ' deals';
  count.textContent = list.length === DEALS.length
    ? 'Showing all ' + DEALS.length + ' deals, sorted by ' + SORT_LABELS[state.sort] + '.'
    : 'Showing ' + shown + ' of ' + DEALS.length + ' deals' + (active.length ? ' · ' + active.join(' · ') : '') + '.';
}

function renderStats() {
  const totalSave = DEALS.reduce((sum, deal) => sum + savingDollars(deal), 0);
  const avgPct = Math.round(DEALS.reduce((sum, deal) => sum + discountPct(deal), 0) / DEALS.length);
  const newLows = DEALS.filter((deal) => deal.verdict === 'new-low').length;
  document.getElementById('stat-deals').textContent = String(DEALS.length);
  document.getElementById('stat-save').textContent = formatMoney(totalSave);
  document.getElementById('stat-avg').textContent = avgPct + '%';
  document.getElementById('stat-newlows').textContent = String(newLows);
}

function fillSelects() {
  const categorySelect = document.getElementById('category');
  Object.keys(CATEGORIES).forEach((key) => {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = CATEGORIES[key];
    categorySelect.appendChild(option);
  });
  const storeSelect = document.getElementById('store');
  const stores = [...new Set(DEALS.map((deal) => deal.store))].sort();
  stores.forEach((storeName) => {
    const option = document.createElement('option');
    option.value = storeName;
    option.textContent = storeName;
    storeSelect.appendChild(option);
  });
}

function syncControls() {
  document.getElementById('search').value = state.q;
  document.getElementById('category').value = state.category;
  document.getElementById('store').value = state.store;
  document.getElementById('mindiscount').value = String(state.min);
  document.getElementById('sort').value = state.sort;
  document.getElementById('newlows').checked = state.newlows;
}

function bindControls() {
  document.getElementById('search').addEventListener('input', (event) => {
    state.q = event.target.value;
    writeStateToURL();
    renderDeals();
  });
  document.getElementById('category').addEventListener('change', (event) => {
    state.category = event.target.value;
    writeStateToURL();
    renderDeals();
  });
  document.getElementById('store').addEventListener('change', (event) => {
    state.store = event.target.value;
    writeStateToURL();
    renderDeals();
  });
  document.getElementById('mindiscount').addEventListener('change', (event) => {
    state.min = Number(event.target.value);
    writeStateToURL();
    renderDeals();
  });
  document.getElementById('sort').addEventListener('change', (event) => {
    state.sort = event.target.value;
    writeStateToURL();
    renderDeals();
  });
  document.getElementById('newlows').addEventListener('change', (event) => {
    state.newlows = event.target.checked;
    writeStateToURL();
    renderDeals();
  });
  document.getElementById('reset').addEventListener('click', () => {
    state.q = '';
    state.category = 'all';
    state.store = 'all';
    state.min = 0;
    state.sort = 'pct';
    state.newlows = false;
    writeStateToURL();
    syncControls();
    renderDeals();
  });
}

function init() {
  fillSelects();
  readStateFromURL();
  syncControls();
  renderStats();
  bindControls();
  renderDeals();
}

init();
