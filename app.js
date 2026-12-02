let appData = null;
let currentCategory = 'all';
let selectedIndicator = null;
let currentModalTab = 'overview';
let quizScore = Number(localStorage.getItem('econ_quest_score') || 0);

const SPRITES = {
  flame: `
    <svg viewBox="0 0 16 16" width="36" height="36" shape-rendering="crispEdges">
      <rect x="7" y="1" width="2" height="2" fill="#ffd166"/>
      <rect x="6" y="3" width="4" height="2" fill="#ff9f1c"/>
      <rect x="4" y="5" width="8" height="3" fill="#ff6b6b"/>
      <rect x="3" y="8" width="10" height="4" fill="#ff6b6b"/>
      <rect x="5" y="7" width="6" height="4" fill="#ffd166"/>
      <rect x="6" y="9" width="4" height="3" fill="#ffffff"/>
      <rect x="4" y="12" width="8" height="2" fill="#e63946"/>
    </svg>`,
  bolt: `
    <svg viewBox="0 0 16 16" width="36" height="36" shape-rendering="crispEdges">
      <rect x="8" y="1" width="4" height="2" fill="#ffd166"/>
      <rect x="6" y="3" width="4" height="2" fill="#ffd166"/>
      <rect x="4" y="5" width="5" height="2" fill="#fff3b0"/>
      <rect x="3" y="7" width="10" height="2" fill="#ffd166"/>
      <rect x="7" y="9" width="4" height="2" fill="#ff9f1c"/>
      <rect x="5" y="11" width="4" height="2" fill="#ffd166"/>
      <rect x="4" y="13" width="3" height="2" fill="#ff9f1c"/>
    </svg>`,
  wave: `
    <svg viewBox="0 0 16 16" width="36" height="36" shape-rendering="crispEdges">
      <rect x="2" y="4" width="4" height="2" fill="#90e0ef"/>
      <rect x="9" y="3" width="5" height="2" fill="#90e0ef"/>
      <rect x="1" y="6" width="14" height="3" fill="#4ecdc4"/>
      <rect x="2" y="9" width="12" height="3" fill="#0096c7"/>
      <rect x="4" y="7" width="3" height="1" fill="#ffffff"/>
      <rect x="10" y="7" width="3" height="1" fill="#ffffff"/>
      <rect x="3" y="12" width="10" height="2" fill="#023e8a"/>
    </svg>`,
  shield: `
    <svg viewBox="0 0 16 16" width="36" height="36" shape-rendering="crispEdges">
      <rect x="3" y="2" width="10" height="2" fill="#7ae582"/>
      <rect x="2" y="4" width="12" height="5" fill="#52b788"/>
      <rect x="7" y="4" width="2" height="7" fill="#ffffff"/>
      <rect x="5" y="6" width="6" height="2" fill="#ffffff"/>
      <rect x="4" y="9" width="8" height="3" fill="#40916c"/>
      <rect x="6" y="12" width="4" height="2" fill="#2d6a4f"/>
      <rect x="7" y="14" width="2" height="1" fill="#1b4332"/>
    </svg>`
};

async function init() {
  updateScoreUI();
  const res = await fetch('./data/indicators.json');
  appData = await res.json();
  document.getElementById('last-updated').textContent = `DATA SYNC: ${appData.updated_at}`;
  renderWorldLogs();
  renderCards();
  bindEvents();
}

function updateScoreUI() {
  document.getElementById('quest-score').textContent = `QUIZ EXP: ${quizScore} pt`;
}

function renderWorldLogs() {
  const grid = document.getElementById('world-log-grid');
  grid.innerHTML = appData.world_logs.map(log => `
    <div class="world-log-item">
      <div style="color:#ffd166;margin-bottom:4px;">${log.label}</div>
      <div>${log.text}</div>
    </div>
  `).join('');
}

function renderCards() {
  const grid = document.getElementById('cards-grid');
  const filtered = currentCategory === 'all'
    ? appData.indicators
    : appData.indicators.filter(item => item.category === currentCategory);

  grid.innerHTML = filtered.map(item => `
    <article class="indicator-card" data-cat="${item.category}" data-id="${item.id}">
      <div>
        <div class="card-top">
          <div class="pixel-sprite">${SPRITES[item.sprite_type] || SPRITES.bolt}</div>
          <div>
            <div class="card-meta">${item.category_label} ｜ ${item.code}</div>
            <h2 class="card-title">${item.name}</h2>
            <div class="card-alias">${item.alias}</div>
          </div>
        </div>
        <div class="stat-row">
          <span class="stat-val">${item.latest_value}</span>
          <span class="stat-diff ${item.is_warn ? 'warn' : ''}">${item.diff_text}</span>
        </div>
        <div class="gauge-bar">
          <div class="gauge-fill" style="width:${item.gauge_percent}%"></div>
        </div>
        <p class="card-summary">${item.overview.description.slice(0, 62)}…</p>
      </div>
      <div class="card-tags">
        <span class="tag">🕒 ${item.schedule.split('（')[0]}</span>
        <span class="tag">📖 詳細図鑑・クイズ ▶</span>
      </div>
    </article>
  `).join('');

  document.querySelectorAll('.indicator-card').forEach(card => {
    card.addEventListener('click', () => {
      const target = appData.indicators.find(i => i.id === card.dataset.id);
      if (target) openModal(target);
    });
  });
}

function openModal(item) {
  selectedIndicator = item;
  currentModalTab = 'overview';
  document.getElementById('modal-sprite').innerHTML = SPRITES[item.sprite_type] || SPRITES.bolt;
  document.getElementById('modal-code').textContent = `${item.category_label} ｜ ${item.code}`;
  document.getElementById('modal-title').textContent = `${item.name}（${item.alias}）`;
  updateModalTabs();
  renderModalBody();
  document.getElementById('modal-backdrop').hidden = false;
}

function updateModalTabs() {
  document.querySelectorAll('.m-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === currentModalTab);
  });
}

function renderModalBody() {
  const item = selectedIndicator;
  const body = document.getElementById('modal-body');

  if (currentModalTab === 'overview') {
    body.innerHTML = `
      <div class="info-block">
        <h3>📘 指標の解説・意味</h3>
        <p>${item.overview.description}</p>
      </div>
      <div class="info-block">
        <h3>🧭 凡例・水準の目安</h3>
        <p>${item.overview.legend}</p>
      </div>
      <div class="info-block">
        <h3>⚖️ 現在の数値（${item.latest_value}）に対する相場感・評価</h3>
        <p>${item.overview.valuation}</p>
      </div>
      <div class="info-block">
        <h3>🕒 公開・更新タイミング</h3>
        <p>${item.schedule}</p>
        <p><a href="${item.source_url}" target="_blank" rel="noopener" style="color:#93c5fd;">▶ 一次ソース（公式公表ページ）を開く</a></p>
      </div>
    `;
  } else if (currentModalTab === 'mechanism') {
    body.innerHTML = `
      <div class="info-block">
        <h3>⚙️ 一般的な変化理由（なぜ動く？）</h3>
        <p>${item.mechanism.general_cause}</p>
      </div>
      <div class="info-block">
        <h3>🌊 変化による波及影響・他指標との関連</h3>
        <p>${item.mechanism.general_effect}</p>
        <p style="color:#ffd166;">関連指標：${item.mechanism.relations}</p>
      </div>
      <div class="buff-grid">
        <div class="buff-box">
          <div style="color:#6ee7b7;font-weight:bold;margin-bottom:6px;">▲ バフ（追い風になりやすい層）</div>
          <ul style="margin:0;padding-left:18px;">
            ${item.mechanism.buffs.map(b => `<li>${b}</li>`).join('')}
          </ul>
        </div>
        <div class="debuff-box">
          <div style="color:#fca5a5;font-weight:bold;margin-bottom:6px;">▼ デバフ（逆風になりやすい層）</div>
          <ul style="margin:0;padding-left:18px;">
            ${item.mechanism.debuffs.map(d => `<li>${d}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;
  } else if (currentModalTab === 'realtime') {
    body.innerHTML = `
      <div class="info-block">
        <h3>📡 直近の変化理由（リアルタイム解説）</h3>
        <p>${item.realtime.recent_reason}</p>
      </div>
      <div class="info-block">
        <h3>🔗 直近の波及影響・他指標との連動</h3>
        <p>${item.realtime.recent_effect}</p>
      </div>
      <div class="info-block" style="border-color:#ffd166;">
        <h3>🎯 次の注目ポイント（ネクストクエスト）</h3>
        <p>${item.realtime.next_focus}</p>
      </div>
    `;
  } else if (currentModalTab === 'history') {
    body.innerHTML = `
      <div class="info-block">
        <h3>📜 歴史的な経緯・文脈</h3>
        <p>${item.history.historical_context}</p>
      </div>
      <div class="info-block">
        <h3>🔍 独学に必要な『行間・背景』</h3>
        <p>${item.history.between_the_lines}</p>
      </div>
      <div class="info-block" style="border-color:#ff6b6b;">
        <h3>⚠️ 統計の罠・見落としやすいクセ</h3>
        <p>${item.history.pitfalls}</p>
      </div>
    `;
  } else if (currentModalTab === 'quiz') {
    const q = item.quiz;
    body.innerHTML = `
      <div class="info-block">
        <h3>⚔️ ミニ確認クイズ（正解で +10 EXP）</h3>
        <p>${q.question}</p>
        <div id="quiz-options">
          ${q.options.map((opt, idx) => `<button class="quiz-option" data-idx="${idx}">${idx + 1}. ${opt}</button>`).join('')}
        </div>
        <div id="quiz-feedback" style="margin-top:12px;"></div>
      </div>
      <div class="info-block">
        <h3>🏷️ 関連キーワード & Wikipedia</h3>
        <div class="card-tags" style="margin-bottom:10px;">
          ${item.keywords.map(k => `<span class="tag"># ${k}</span>`).join('')}
        </div>
        <div class="wiki-links">
          ${item.wiki.map(w => `<a href="${w.url}" target="_blank" rel="noopener">📖 ${w.title}</a>`).join('')}
        </div>
      </div>
    `;

    document.querySelectorAll('.quiz-option').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosen = Number(btn.dataset.idx);
        const fb = document.getElementById('quiz-feedback');
        if (chosen === q.answer_index) {
          quizScore += 10;
          localStorage.setItem('econ_quest_score', String(quizScore));
          updateScoreUI();
          fb.innerHTML = `<div style="color:#6ee7b7;border:2px solid #34d399;padding:8px;">🎉 正解！ +10 EXP獲得！<br>${q.explanation}</div>`;
        } else {
          fb.innerHTML = `<div style="color:#fca5a5;border:2px solid #f87171;padding:8px;">💥 惜しい！ 正解は「${q.answer_index + 1}」です。<br>${q.explanation}</div>`;
        }
      });
    });
  }
}

function bindEvents() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentCategory = btn.dataset.cat;
      renderCards();
    });
  });

  document.querySelectorAll('.m-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      currentModalTab = btn.dataset.tab;
      updateModalTabs();
      renderModalBody();
    });
  });

  document.getElementById('modal-close').addEventListener('click', () => {
    document.getElementById('modal-backdrop').hidden = true;
  });

  document.getElementById('modal-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modal-backdrop') {
      document.getElementById('modal-backdrop').hidden = true;
    }
  });
}

init();
