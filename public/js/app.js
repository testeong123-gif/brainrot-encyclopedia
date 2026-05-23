const API = {
  async get(url) {
    const res = await fetch(url);
    return res.json();
  }
};

let brainrots = [];
let mutations = { normal: [], event: [] };
let activeRarity = 'all';
let searchQuery = '';

const rarityOrder = ['Common','Rare','Epic','Legendary','Mythic','Godly','Secret','Divine','Hacked','OG','Celestial','Eternal','Exclusive'];

const rarityEmojis = {
  Common: '🪨', Rare: '🍃', Epic: '💎', Legendary: '👑', Mythic: '🌟',
  Godly: '🔥', Secret: '❓', Divine: '✨', Hacked: '💀', OG: '🏛️',
  Celestial: '🌌', Eternal: '♾️', Exclusive: '⭐'
};

function formatPrice(val) {
  if (val === null || val === undefined) return '—';
  if (val >= 1000000000000) return '$' + (val / 1000000000000).toFixed(2) + 'T/s';
  if (val >= 1000000000) return '$' + (val / 1000000000).toFixed(2) + 'B/s';
  if (val >= 1000000) return '$' + (val / 1000000).toFixed(val % 1000000 === 0 ? 0 : 1) + 'M/s';
  if (val >= 1000) return '$' + (val / 1000).toFixed(val % 1000 === 0 ? 0 : 1) + 'K/s';
  return '$' + val + '/s';
}

function parsePrice(val) {
  if (val === null || val === undefined) return null;
  return val;
}

function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + id).classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.querySelector(`.nav-btn[data-page="${id}"]`).classList.add('active');
}

function getRarityColor(rarity) {
  const map = {
    Common: 'var(--r-common)', Rare: 'var(--r-rare)', Epic: 'var(--r-epic)',
    Legendary: 'var(--r-legendary)', Mythic: 'var(--r-mythic)', Godly: 'var(--r-godly)',
    Secret: 'var(--r-secret)', Divine: 'var(--r-divine)', Hacked: 'var(--r-hacked)',
    OG: 'var(--r-og)', Celestial: 'var(--r-celestial)', Eternal: 'var(--r-eternal)',
    Exclusive: 'var(--r-exclusive)'
  };
  return map[rarity] || '#fff';
}

// NAVEGACAO
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    showPage(btn.dataset.page);
    if (btn.dataset.page === 'catalog') renderCatalog();
    if (btn.dataset.page === 'mutations') renderMutationsPage();
    if (btn.dataset.page === 'calculator') renderCalculator();
  });
});

// INIT
async function init() {
  const [brainRes, mutRes] = await Promise.all([
    API.get('/api/brainrots'),
    API.get('/api/mutations')
  ]);
  brainrots = brainRes.brainrots;
  mutations = mutRes;

  renderRarityFilters();
  renderCatalog();
  renderCalculator();
  renderAboutStats();
}

// RARITY FILTERS
function renderRarityFilters() {
  const container = document.getElementById('rarity-filters');
  const counts = {};
  brainrots.forEach(b => { counts[b.rarity] = (counts[b.rarity] || 0) + 1; });

  let html = `<button class="rarity-btn ${activeRarity === 'all' ? 'active' : ''}" data-rarity="all">Todos (${brainrots.length})</button>`;
  rarityOrder.forEach(r => {
    if (counts[r]) {
      html += `<button class="rarity-btn ${activeRarity === r ? 'active' : ''}" data-rarity="${r}">${rarityEmojis[r] || ''} ${r} (${counts[r]})</button>`;
    }
  });
  container.innerHTML = html;

  container.querySelectorAll('.rarity-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeRarity = btn.dataset.rarity;
      renderRarityFilters();
      renderCatalog();
    });
  });
}

// CATALOG
function renderCatalog() {
  const grid = document.getElementById('brainrot-grid');
  const searchEl = document.getElementById('search-input');
  searchQuery = searchEl.value.toLowerCase().trim();

  let filtered = brainrots;
  if (activeRarity !== 'all') {
    filtered = filtered.filter(b => b.rarity === activeRarity);
  }
  if (searchQuery) {
    filtered = filtered.filter(b => b.name.toLowerCase().includes(searchQuery));
  }

  document.getElementById('stats-count').textContent = `Mostrando ${filtered.length} de ${brainrots.length} brainrots`;

  if (filtered.length === 0) {
    grid.innerHTML = '<div class="empty-state">Nenhum brainrot encontrado 🧠</div>';
    return;
  }

  const emojis = ['🧠','🤖','👾','🎭','🦊','🐸','🐙','🦄','🐲','👻','🤡','🎪','🃏','🎯','🎲','🧩','🎮','🕹️','💻','📱'];
  const seedEmoji = (name, idx) => {
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = ((hash << 5) - hash) + name.charCodeAt(i);
    return emojis[Math.abs(hash) % emojis.length];
  };

  grid.innerHTML = filtered.map((b, i) => {
    const emoji = seedEmoji(b.name, b.id);
    return `<div class="brainrot-card border-${b.rarity}" data-id="${b.id}">
      <span class="card-index">#${b.id}</span>
      <span class="card-emoji">${emoji}</span>
      <div class="card-name">${b.name}</div>
      <div class="card-rarity badge-${b.rarity}">${b.rarity}</div>
      <div class="card-price">${formatPrice(b.base_price)}</div>
    </div>`;
  }).join('');

  grid.querySelectorAll('.brainrot-card').forEach(card => {
    card.addEventListener('click', () => {
      const id = parseInt(card.dataset.id);
      const brainrot = brainrots.find(b => b.id === id);
      if (brainrot) openModal(brainrot);
    });
  });
}

// SEARCH
document.getElementById('search-input').addEventListener('input', renderCatalog);

// MODAL
async function openModal(brainrot) {
  const modal = document.getElementById('brainrot-modal');
  modal.style.display = 'flex';

  const emojis = ['🧠','🤖','👾','🎭','🦊','🐸','🐙','🦄','🐲','👻','🤡','🎪','🃏','🎯','🎲','🧩','🎮','🕹️','💻','📱'];
  let hash = 0;
  for (let i = 0; i < brainrot.name.length; i++) hash = ((hash << 5) - hash) + brainrot.name.charCodeAt(i);
  const emoji = emojis[Math.abs(hash) % emojis.length];

  document.getElementById('modal-emoji').textContent = emoji;
  document.getElementById('modal-name').textContent = brainrot.name;
  const rarityEl = document.getElementById('modal-rarity');
  rarityEl.textContent = brainrot.rarity;
  rarityEl.className = 'modal-rarity badge-' + brainrot.rarity;
  document.getElementById('modal-price').textContent = formatPrice(brainrot.base_price);

  const tbody = document.getElementById('mutations-tbody');
  const allMuts = [...mutations.normal, ...mutations.event];

  if (brainrot.base_price === null) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--text-secondary);padding:20px;">Brainrot exclusivo — preço não disponível</td></tr>`;
  } else {
    tbody.innerHTML = allMuts.map(m => {
      const price = m.multiplier !== null ? brainrot.base_price * m.multiplier : null;
      return `<tr>
        <td class="mutation-name" style="color:${m.type === 'event' ? '#ff2d55' : 'var(--accent)'}">${m.name}</td>
        <td class="mutation-mult">${m.multiplier !== null ? '×' + m.multiplier : '?'}</td>
        <td class="mutation-price">${price !== null ? formatPrice(price) : '—'}</td>
        <td><span class="mutation-type type-${m.type}">${m.type === 'normal' ? 'Normal' : 'Evento'}</span></td>
        <td style="font-size:12px;color:var(--text-secondary)">${m.chance || '—'}</td>
      </tr>`;
    }).join('');
  }
}

// CLOSE MODAL
document.getElementById('modal-close').addEventListener('click', () => {
  document.getElementById('brainrot-modal').style.display = 'none';
});
document.getElementById('brainrot-modal').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) {
    document.getElementById('brainrot-modal').style.display = 'none';
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') document.getElementById('brainrot-modal').style.display = 'none';
});

// MUTATIONS PAGE
function renderMutationsPage() {
  const container = document.getElementById('mutations-content');

  const normalHtml = mutations.normal.map(m => `
    <div class="mutation-card">
      <div class="mut-name">${m.name}</div>
      <div class="mut-mult">×${m.multiplier}</div>
      <div class="mut-chance">${m.chance}</div>
      <div class="mut-desc">${m.description}</div>
    </div>
  `).join('');

  const eventHtml = mutations.event.map(m => `
    <div class="mutation-card">
      <div class="mut-name">${m.name}</div>
      <div class="mut-mult" style="color:#ff2d55">${m.multiplier !== null ? '×' + m.multiplier : '?'}</div>
      <div class="mut-chance">${m.chance}</div>
      <div class="mut-desc">${m.description}</div>
    </div>
  `).join('');

  container.innerHTML = `
    <div class="mutation-group">
      <h3>🟡 Mutações Normais <span style="font-size:13px;color:var(--text-secondary)">(sempre disponíveis)</span></h3>
      <div class="mutation-cards">${normalHtml}</div>
    </div>
    <div class="mutation-group">
      <h3>🔴 Mutações de Evento <span style="font-size:13px;color:var(--text-secondary)">(eventos especiais)</span></h3>
      <div class="mutation-cards">${eventHtml}</div>
    </div>
  `;
}

// CALCULATOR
let selectedBrainrot = null;
let selectedMutation = null;
let currentLevel = 1;

function renderCalculator() {
  selectedBrainrot = null;
  selectedMutation = null;
  currentLevel = 1;
  document.getElementById('brainrot-search-input').value = '';
  document.getElementById('brainrot-preview').style.display = 'none';
  document.getElementById('level-slider').value = 1;
  document.getElementById('level-value').textContent = '1';
  updateLevelInfo();
  document.getElementById('calc-result').innerHTML = '<div class="calc-result-placeholder">Selecione um brainrot, nível e mutação</div>';
  renderMutationPills();
}

function getLevelMultiplier(level) {
  return Math.pow(1.25, level - 1);
}

function getPriceAtLevel(basePrice, level) {
  return basePrice * getLevelMultiplier(level);
}

function updateLevelInfo() {
  const mult = getLevelMultiplier(currentLevel);
  const el = document.getElementById('level-mult-info');
  if (currentLevel === 1) {
    el.innerHTML = `×1.00 <span style="color:var(--text-secondary)">(nível base)</span>`;
  } else {
    el.innerHTML = `×${mult.toFixed(2)} <span style="color:var(--text-secondary)">(+${((mult - 1) * 100).toFixed(0)}% sobre o base)</span>`;
  }
}

document.getElementById('level-slider').addEventListener('input', () => {
  currentLevel = parseInt(document.getElementById('level-slider').value);
  document.getElementById('level-value').textContent = currentLevel;
  updateLevelInfo();
  calculatePrice();
});

document.getElementById('level-down').addEventListener('click', () => {
  if (currentLevel > 1) {
    currentLevel--;
    document.getElementById('level-slider').value = currentLevel;
    document.getElementById('level-value').textContent = currentLevel;
    updateLevelInfo();
    calculatePrice();
  }
});

document.getElementById('level-up').addEventListener('click', () => {
  if (currentLevel < 75) {
    currentLevel++;
    document.getElementById('level-slider').value = currentLevel;
    document.getElementById('level-value').textContent = currentLevel;
    updateLevelInfo();
    calculatePrice();
  }
});

function renderMutationPills() {
  const container = document.getElementById('mutation-pills');
  const normalHtml = mutations.normal.map(m => `
    <div class="mut-pill${selectedMutation?.name === m.name ? ' selected' : ''}" data-mut-name="${m.name}" data-mut-type="normal">
      <span class="pill-mult" style="color:var(--accent)">×${m.multiplier}</span>
      ${m.name}
      <span class="pill-chance">${m.chance}</span>
    </div>
  `).join('');

  const eventHtml = mutations.event.map(m => `
    <div class="mut-pill event${selectedMutation?.name === m.name ? ' selected' : ''}" data-mut-name="${m.name}" data-mut-type="event">
      <span class="pill-mult" style="color:#ff2d55">${m.multiplier ? '×'+m.multiplier : '?'}</span>
      ${m.name}
      <span class="pill-chance">${m.chance}</span>
    </div>
  `).join('');

  container.innerHTML = `
    <div class="mutation-divider">🟡 Normais</div>
    ${normalHtml}
    <div class="mutation-divider">🔴 Evento</div>
    ${eventHtml}
  `;

  container.querySelectorAll('.mut-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      const name = pill.dataset.mutName;
      const type = pill.dataset.mutType;
      const allMuts = [...mutations.normal, ...mutations.event];
      const mut = allMuts.find(m => m.name === name);
      if (!mut) return;

      if (selectedMutation?.name === name) {
        selectedMutation = null;
      } else {
        selectedMutation = mut;
      }
      renderMutationPills();
      calculatePrice();
    });
  });
}

function renderBrainrotDropdown(filter) {
  const dropdown = document.getElementById('brainrot-dropdown');
  const q = filter.toLowerCase().trim();

  let filtered = brainrots;
  if (q) {
    filtered = brainrots.filter(b => b.name.toLowerCase().includes(q));
  }

  if (filtered.length === 0) {
    dropdown.innerHTML = '<div class="brainrot-dropdown-empty">Nenhum brainrot encontrado</div>';
    dropdown.classList.add('open');
    return;
  }

  const emojis = ['🧠','🤖','👾','🎭','🦊','🐸','🐙','🦄','🐲','👻','🤡','🎪','🃏','🎯','🎲','🧩','🎮','🕹️','💻','📱'];
  const seed = (name) => {
    let h = 0;
    for (let i = 0; i < name.length; i++) h = ((h << 5) - h) + name.charCodeAt(i);
    return emojis[Math.abs(h) % emojis.length];
  };

  dropdown.innerHTML = filtered.map(b => `
    <div class="brainrot-dropdown-item${selectedBrainrot?.id === b.id ? ' selected' : ''}" data-id="${b.id}">
      <span class="dd-emoji">${seed(b.name)}</span>
      <div class="dd-info">
        <div class="dd-name">${highlightMatch(b.name, q)}</div>
        <span class="dd-rarity">${b.rarity}</span>
      </div>
      <span class="dd-price">${formatPrice(b.base_price)}</span>
    </div>
  `).join('');

  dropdown.querySelectorAll('.brainrot-dropdown-item').forEach(item => {
    item.addEventListener('click', () => {
      const id = parseInt(item.dataset.id);
      const brainrot = brainrots.find(b => b.id === id);
      if (!brainrot) return;
      selectedBrainrot = brainrot;
      document.getElementById('brainrot-search-input').value = brainrot.name;
      dropdown.classList.remove('open');
      updateBrainrotPreview();
      calculatePrice();
    });
  });

  dropdown.classList.add('open');
}

function highlightMatch(text, query) {
  if (!query) return text;
  const idx = text.toLowerCase().indexOf(query);
  if (idx === -1) return text;
  return text.slice(0, idx) + '<strong style="color:var(--accent)">' + text.slice(idx, idx + query.length) + '</strong>' + text.slice(idx + query.length);
}

function updateBrainrotPreview() {
  const preview = document.getElementById('brainrot-preview');
  if (!selectedBrainrot) {
    preview.style.display = 'none';
    return;
  }

  preview.style.display = 'flex';
  const emojis = ['🧠','🤖','👾','🎭','🦊','🐸','🐙','🦄','🐲','👻','🤡','🎪','🃏','🎯','🎲','🧩','🎮','🕹️','💻','📱'];
  let h = 0;
  for (let i = 0; i < selectedBrainrot.name.length; i++) h = ((h << 5) - h) + selectedBrainrot.name.charCodeAt(i);
  document.getElementById('bp-emoji').textContent = emojis[Math.abs(h) % emojis.length];
  document.getElementById('bp-name').textContent = selectedBrainrot.name;
  const rarityEl = document.getElementById('bp-rarity');
  rarityEl.textContent = selectedBrainrot.rarity;
  rarityEl.className = 'brainrot-preview-rarity badge-' + selectedBrainrot.rarity;
  document.getElementById('bp-price').textContent = formatPrice(selectedBrainrot.base_price);

  document.getElementById('brainrot-clear').style.display = 'block';
}

function calculatePrice() {
  const resultEl = document.getElementById('calc-result');

  if (!selectedBrainrot) {
    resultEl.innerHTML = '<div class="calc-result-placeholder">Selecione um brainrot</div>';
    return;
  }

  if (selectedBrainrot.base_price === null) {
    resultEl.innerHTML = `<div class="calc-result-card">
      <div class="calc-brainrot-name">${selectedBrainrot.name}</div>
      <span class="calc-brainrot-rarity badge-${selectedBrainrot.rarity}">${selectedBrainrot.rarity}</span>
      <p style="color:var(--text-secondary);margin-top:12px;">Preço base indisponível</p>
    </div>`;
    return;
  }

  const levelMult = getLevelMultiplier(currentLevel);
  const priceAtLevel = getPriceAtLevel(selectedBrainrot.base_price, currentLevel);
  const mutPrice = selectedMutation && selectedMutation.multiplier !== null
    ? priceAtLevel * selectedMutation.multiplier
    : null;

  const mutColor = selectedMutation?.type === 'event' ? '#ff2d55' : 'var(--accent)';
  const mutBg = selectedMutation?.type === 'event' ? 'rgba(255,45,85,0.15)' : 'rgba(255,215,0,0.15)';

  let html = `<div class="calc-result-card">
    <div class="calc-brainrot-name">${selectedBrainrot.name}</div>
    <span class="calc-brainrot-rarity badge-${selectedBrainrot.rarity}">${selectedBrainrot.rarity}</span>
    <div class="calc-level-line">Nível <strong>${currentLevel}</strong> &middot; ×${levelMult.toFixed(2)}</div>
    <div class="calc-price-row">
      <div class="calc-price-item">
        <div class="calc-price-label">Base (nível ${currentLevel})</div>
        <div class="calc-price-value" style="color:var(--text-secondary)">${formatPrice(priceAtLevel)}</div>
      </div>`;

  if (selectedMutation) {
    html += `<div class="calc-arrow">➜</div>
      <div class="calc-price-item">
        <div class="calc-price-label">${selectedMutation.name}</div>
        <div class="calc-price-value" style="color:#4ade80;font-size:28px">${mutPrice !== null ? formatPrice(mutPrice) : '?'}</div>
      </div>`;
  }

  html += `</div>`;

  if (selectedMutation) {
    const multLabel = selectedMutation.multiplier !== null ? '×' + selectedMutation.multiplier : '?';
    html += `<div class="calc-mut-badge" style="color:${mutColor};background:${mutBg}">${multLabel} — ${selectedMutation.type === 'normal' ? 'Normal' : 'Evento'}</div>`;
  }

  html += `<div style="margin-top:12px;font-size:12px;color:var(--text-secondary)">
    Preço base original: ${formatPrice(selectedBrainrot.base_price)}
    ${currentLevel > 1 ? ' &middot; Nível ' + currentLevel + ' = ×' + levelMult.toFixed(2) : ''}
  </div>`;

  html += `</div>`;
  resultEl.innerHTML = html;
}

// BRAINROT SEARCH EVENTS
const searchInput = document.getElementById('brainrot-search-input');
const searchDropdown = document.getElementById('brainrot-dropdown');

searchInput.addEventListener('input', () => {
  const val = searchInput.value;
  document.getElementById('brainrot-clear').style.display = val ? 'block' : 'none';
  if (selectedBrainrot && selectedBrainrot.name !== val) {
    selectedBrainrot = null;
    document.getElementById('brainrot-preview').style.display = 'none';
    calculatePrice();
  }
  renderBrainrotDropdown(val);
});

searchInput.addEventListener('focus', () => {
  const val = searchInput.value;
  if (!selectedBrainrot || selectedBrainrot.name !== val) {
    renderBrainrotDropdown(val);
  }
});

document.addEventListener('click', (e) => {
  const search = document.getElementById('brainrot-search');
  if (!search.contains(e.target)) {
    searchDropdown.classList.remove('open');
  }
});

document.getElementById('brainrot-clear').addEventListener('click', () => {
  searchInput.value = '';
  selectedBrainrot = null;
  document.getElementById('brainrot-preview').style.display = 'none';
  searchDropdown.classList.remove('open');
  document.getElementById('brainrot-clear').style.display = 'none';
  calculatePrice();
});

// ABOUT
function renderAboutStats() {
  const container = document.getElementById('about-stats');
  const total = brainrots.length;
  const rarities = {};
  brainrots.forEach(b => { rarities[b.rarity] = (rarities[b.rarity] || 0) + 1; });

  let html = `
    <div class="about-stat">
      <span class="stat-num">${total}</span>
      <span class="stat-label">Total de Brainrots</span>
    </div>
    <div class="about-stat">
      <span class="stat-num">${rarityOrder.filter(r => rarities[r]).length}</span>
      <span class="stat-label">Raridades</span>
    </div>
    <div class="about-stat">
      <span class="stat-num">${mutations.normal.length + mutations.event.length}</span>
      <span class="stat-label">Mutações</span>
    </div>
  `;
  container.innerHTML = html;
}

// PARTICLES BACKGROUND
(function createParticles() {
  const container = document.getElementById('particles');
  const symbols = ['🧠', '✨', '⭐', '🌟', '💫', '🎲', '🔮', '🍀'];
  for (let i = 0; i < 25; i++) {
    const el = document.createElement('div');
    el.textContent = symbols[i % symbols.length];
    el.style.cssText = `
      position: absolute;
      font-size: ${10 + Math.random() * 18}px;
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      opacity: ${0.08 + Math.random() * 0.25};
      animation: floatP ${6 + Math.random() * 10}s linear infinite;
      animation-delay: ${Math.random() * 6}s;
      pointer-events: none;
    `;
    container.appendChild(el);
  }
  const style = document.createElement('style');
  style.textContent = `
    @keyframes floatP {
      0% { transform: translateY(0) rotate(0deg); opacity: 0; }
      10% { opacity: 0.2; }
      90% { opacity: 0.15; }
      100% { transform: translateY(-110vh) rotate(360deg); opacity: 0; }
    }
  `;
  document.head.appendChild(style);
})();

// SPLASH INTRO
function runSplash() {
  const splash = document.getElementById('splash');
  const app = document.getElementById('app');
  const crate = document.getElementById('splash-crate');

  // Shake the crate
  setTimeout(() => {
    crate.classList.add('shake');
  }, 400);

  // Fade out splash, show app
  setTimeout(() => {
    splash.classList.add('splash-fade-out');
    app.style.opacity = '1';
  }, 1800);

  // Remove splash from DOM
  setTimeout(() => {
    splash.style.display = 'none';
    init();
  }, 2600);
}

runSplash();