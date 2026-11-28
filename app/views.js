// views.js: the five pages of NationLens. All rendering is plain
// string building; every control on the page works (sorting, searching,
// switching the charted indicator, picking countries to compare).

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtInt(v) { return Math.round(v).toLocaleString('en-US'); }

function fmtPeople(v) {
  if (v >= 1e9) return (v / 1e9).toFixed(2) + ' bn';
  if (v >= 1e6) return (v / 1e6).toFixed(1) + ' m';
  return fmtInt(v);
}

function fmtMoney(v) {
  if (v >= 1e12) return '$' + (v / 1e12).toFixed(2) + ' tn';
  if (v >= 1e9) return '$' + (v / 1e9).toFixed(1) + ' bn';
  return '$' + fmtInt(v);
}

function fmtMoneyExact(v) { return '$' + fmtInt(v); }
function fmtYears(v) { return v.toFixed(1) + ' yrs'; }
function fmtArea(v) { return fmtInt(v) + ' km²'; }
function fmtPercent(v) { return (v > 0 ? '+' : '') + v.toFixed(1) + '%'; }
function fmtDensity(v) { return v.toFixed(1) + ' /km²'; }

function formatIndicator(ind, v) {
  if (ind.format === 'people') return fmtPeople(v);
  if (ind.format === 'money') return ind.id === 'gdpPerCapita' ? fmtMoneyExact(v) : fmtMoney(v);
  if (ind.format === 'years') return fmtYears(v);
  if (ind.format === 'area') return fmtArea(v);
  if (ind.format === 'percent') return fmtPercent(v);
  if (ind.format === 'density') return fmtDensity(v);
  return String(v);
}

function indicatorById(id) {
  return INDICATORS.find((i) => i.id === id) || INDICATORS[0];
}

function countryByCode(code) {
  return COUNTRIES.find((c) => c.code === code);
}

function rankOf(country, indicatorId) {
  const sorted = [...COUNTRIES].sort((a, b) => b[indicatorId] - a[indicatorId]);
  return sorted.findIndex((c) => c.code === country.code) + 1;
}

function averageOf(indicatorId) {
  return COUNTRIES.reduce((s, c) => s + c[indicatorId], 0) / COUNTRIES.length;
}

function sourceLine(ind) {
  return `Source: ${ind.source}, ${ind.wb}, ${ind.year}.`;
}

// ---- shared bits ----

function statCard(country, ind) {
  const v = country[ind.id];
  const rank = rankOf(country, ind.id);
  const avg = averageOf(ind.id);
  return `<div class="stat"><div class="k">${esc(ind.label)}</div>`
    + `<div class="v">${esc(formatIndicator(ind, v))}</div>`
    + `<div class="r">Rank ${rank} of ${COUNTRIES.length} · 12-country average ${esc(formatIndicator(ind, avg))}</div>`
    + `<div class="s">${esc(sourceLine(ind))}</div></div>`;
}

// ---- home / overview ----

const homeState = { indicator: 'population', sortKey: 'population', sortDir: -1, query: '' };

function viewHome() {
  const ind = indicatorById(homeState.indicator);
  const totalPop = COUNTRIES.reduce((s, c) => s + c.population, 0);
  const totalGdp = COUNTRIES.reduce((s, c) => s + c.gdp, 0);
  const q = homeState.query.trim().toLowerCase();
  let rows = COUNTRIES.filter((c) => !q || c.name.toLowerCase().includes(q) || c.region.toLowerCase().includes(q));
  const key = homeState.sortKey;
  rows = [...rows].sort((a, b) => (a[key] - b[key]) * homeState.sortDir || a.name.localeCompare(b.name));

  const chartRows = [...COUNTRIES]
    .sort((a, b) => b[ind.id] - a[ind.id])
    .map((c, i) => ({ label: c.name, value: c[ind.id], href: '#/country/' + c.code, highlight: i === 0 }));

  const pills = INDICATORS.map((i) =>
    `<button class="pill${i.id === ind.id ? ' on' : ''}" data-ind="${i.id}">${esc(i.short)}</button>`).join('');

  const head = (id, label) => {
    const sorted = homeState.sortKey === id;
    const arrow = sorted ? (homeState.sortDir === -1 ? ' ▼' : ' ▲') : '';
    return `<th data-sort="${id}" class="${sorted ? 'sorted' : ''}">${esc(label)}${arrow}</th>`;
  };

  const body = rows.map((c, i) => {
    const g = c.gdpGrowth;
    const growth = `<span class="${g < 0 ? 'neg' : 'pos'}">${fmtPercent(g)}</span>`;
    return `<tr><td>${i + 1}</td>`
      + `<td class="country"><a href="#/country/${c.code}">${esc(c.name)}</a></td>`
      + `<td>${esc(c.region)}</td>`
      + `<td>${fmtInt(c.population)}</td>`
      + `<td>${fmtMoney(c.gdp)}</td>`
      + `<td>${fmtMoneyExact(c.gdpPerCapita)}</td>`
      + `<td>${fmtYears(c.lifeExpectancy)}</td>`
      + `<td>${fmtArea(c.area)}</td>`
      + `<td>${growth}</td></tr>`;
  }).join('');

  return `<h2>Twelve countries, six measures, one page</h2>`
    + `<p class="lede">Every figure is a real published statistic. Pick a measure to rank by, `
    + `tap a column to sort, search for a country, or tap any country for its full profile.</p>`
    + `<div class="hero">`
    + `<div class="hero-stat"><div class="num">${WORLD.populationLabel}</div><div class="lbl">World population, 2024 · UN World Population Prospects 2024</div></div>`
    + `<div class="hero-stat"><div class="num">${WORLD.gdpLabel}</div><div class="lbl">World GDP, 2024 · World Bank</div></div>`
    + `<div class="hero-stat"><div class="num">${fmtPeople(totalPop)}</div><div class="lbl">People in these 12 countries — about half the world</div></div>`
    + `<div class="hero-stat"><div class="num">${fmtMoney(totalGdp)}</div><div class="lbl">Combined GDP of these 12 countries — about 70% of the world</div></div>`
    + `</div>`
    + `<div class="card"><p class="chart-title">${esc(ind.label)} — ranked</p>`
    + `<p class="chart-sub">${esc(ind.about)} ${esc(sourceLine(ind))}</p>`
    + barChart(chartRows, (v) => formatIndicator(ind, v), { aria: ind.label + ' ranked bar chart' })
    + `</div>`
    + `<div class="controls"><input type="search" id="q" placeholder="Search a country or region…" value="${esc(homeState.query)}" aria-label="Search countries">`
    + `<span class="muted">Rank by:</span>${pills}</div>`
    + `<div class="table-scroll"><table class="rank"><thead><tr><th>#</th>${head('name', 'Country')}<th>Region</th>`
    + `${head('population', 'Population')}${head('gdp', 'GDP')}${head('gdpPerCapita', 'GDP / person')}`
    + `${head('lifeExpectancy', 'Life expectancy')}${head('area', 'Area')}${head('gdpGrowth', 'GDP growth')}</tr></thead>`
    + `<tbody>${body || '<tr><td colspan="9">No country matches that search.</td></tr>'}</tbody></table></div>`
    + `<p class="source-note">Population, GDP, GDP per capita, surface area and GDP growth: World Bank, World Development Indicators, 2024. `
    + `Life expectancy: World Bank, 2023 (latest published). Population density is derived from population ÷ area. `
    + `Full codes and methods: <a href="#/sources">Sources &amp; methods</a>.</p>`;
}

function bindHome() {
  document.querySelectorAll('#view .pill').forEach((b) => {
    b.addEventListener('click', () => {
      homeState.indicator = b.dataset.ind;
      homeState.sortKey = b.dataset.ind;
      homeState.sortDir = -1;
      render();
    });
  });
  const q = document.getElementById('q');
  if (q) q.addEventListener('input', () => { homeState.query = q.value; render(false); });
  document.querySelectorAll('#view th[data-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const id = th.dataset.sort;
      if (id === 'name') {
        homeState.sortKey = 'name';
        homeState.sortDir = homeState.sortDir === 1 ? -1 : 1;
      } else if (homeState.sortKey === id) {
        homeState.sortDir = -homeState.sortDir;
      } else {
        homeState.sortKey = id;
        homeState.sortDir = -1;
      }
      render();
    });
  });
  // Keep the search box focused after re-rendering from typing.
  const q2 = document.getElementById('q');
  if (q2 && document.activeElement === null) q2.focus();
}

// ---- country detail ----

function viewCountry(code) {
  const c = countryByCode(code);
  if (!c) return `<h2>Country not found</h2><p class="lede">That code is not one of the 12 countries in this atlas. <a href="#/">Back to the overview</a>.</p>`;
  const cards = INDICATORS.map((ind) => statCard(c, ind)).join('');
  const idx = COUNTRIES.findIndex((x) => x.code === c.code);
  const prev = COUNTRIES[(idx - 1 + COUNTRIES.length) % COUNTRIES.length];
  const next = COUNTRIES[(idx + 1) % COUNTRIES.length];
  return `<h2>${esc(c.name)}</h2>`
    + `<p class="lede">${esc(c.region)} · One of the 12 countries in this atlas. `
    + `Figures below are the latest published by the World Bank (2024, life expectancy 2023).</p>`
    + `<div class="stat-grid">${cards}</div>`
    + `<div class="card"><p class="chart-title">Where ${esc(c.name)} stands</p>`
    + `<p class="chart-sub">Percentile among the 12 countries on each measure — 12 of 12 is the top, 1 of 12 the bottom.</p>`
    + profileChart(c) + `</div>`
    + `<div class="controls"><a class="btn" href="#/compare/${c.code}">Compare ${esc(c.name)} with others</a>`
    + `<a class="btn ghost" href="#/country/${prev.code}">← ${esc(prev.name)}</a>`
    + `<a class="btn ghost" href="#/country/${next.code}">${esc(next.name)} →</a></div>`
    + `<p class="source-note">Population, GDP, GDP per capita, surface area and GDP growth: World Bank, World Development Indicators, 2024. `
    + `Life expectancy: World Bank, 2023. Density is population ÷ area, derived here. See <a href="#/sources">Sources &amp; methods</a>.</p>`;
}

// ---- compare ----

function viewCompare(codes) {
  const valid = [...new Set(codes)].map(countryByCode).filter(Boolean).slice(0, 4);
  const selected = valid.length >= 2 ? valid : [countryByCode('US'), countryByCode('CN'), countryByCode('IN')];
  const selCodes = new Set(selected.map((c) => c.code));
  const ind = indicatorById(compareState.indicator);

  const picks = COUNTRIES.map((c) => {
    const checked = selCodes.has(c.code) ? ' checked' : '';
    const disabled = !selCodes.has(c.code) && selected.length >= 4 ? ' disabled' : '';
    return `<label class="pick"><input type="checkbox" data-code="${c.code}"${checked}${disabled}> ${esc(c.name)}</label>`;
  }).join('');

  const pills = INDICATORS.map((i) =>
    `<button class="pill${i.id === ind.id ? ' on' : ''}" data-ind="${i.id}">${esc(i.short)}</button>`).join('');

  const rows = INDICATORS.map((i) => {
    const cells = selected.map((c) => `<td>${esc(formatIndicator(i, c[i.id]))}</td>`).join('');
    return `<tr><td>${esc(i.label)}</td>${cells}</tr>`;
  }).join('');
  const headCells = selected.map((c) => `<th><a href="#/country/${c.code}">${esc(c.name)}</a></th>`).join('');

  return `<h2>Compare countries</h2>`
    + `<p class="lede">Tick two to four countries, then switch the measure to compare them on. `
    + `The chart and the table below both follow your picks.</p>`
    + `<div class="pick-grid">${picks}</div>`
    + `<div class="controls"><span class="muted">Measure:</span>${pills}</div>`
    + `<div class="card"><p class="chart-title">${esc(ind.label)} — ${selected.map((c) => esc(c.name)).join(', ')}</p>`
    + `<p class="chart-sub">${esc(ind.about)} ${esc(sourceLine(ind))}</p>`
    + compareChart(selected, ind) + `</div>`
    + `<div class="table-scroll"><table class="rank"><thead><tr><th>Measure</th>${headCells}</tr></thead><tbody>${rows}</tbody></table></div>`
    + `<p class="source-note">${esc(sourceLine(ind))} All measures: World Bank, World Development Indicators — 2024, life expectancy 2023. `
    + `Density is derived from population ÷ area.</p>`;
}

const compareState = { indicator: 'gdp' };

function bindCompare() {
  document.querySelectorAll('#view .pill').forEach((b) => {
    b.addEventListener('click', () => { compareState.indicator = b.dataset.ind; render(); });
  });
  document.querySelectorAll('#view input[type="checkbox"]').forEach((cb) => {
    cb.addEventListener('change', () => {
      const picked = [...document.querySelectorAll('#view input[type="checkbox"]:checked')].map((x) => x.dataset.code);
      if (picked.length < 2) {
        cb.checked = true;
        return;
      }
      location.hash = '#/compare/' + picked.slice(0, 4).join('/');
    });
  });
}

// ---- indicators ----

function viewIndicators() {
  const cards = INDICATORS.map((ind) => {
    const top = [...COUNTRIES].sort((a, b) => b[ind.id] - a[ind.id])[0];
    return `<div class="ind-card"><h3><a href="#/indicators/${ind.id}">${esc(ind.label)}</a></h3>`
      + `<p>${esc(ind.about)}</p>`
      + `<p><strong>Top of the 12:</strong> ${esc(top.name)} — ${esc(formatIndicator(ind, top[ind.id]))}</p>`
      + `<p class="muted">${esc(ind.source)} · ${esc(ind.wb)} · ${ind.year}</p></div>`;
  }).join('');
  return `<h2>Indicators</h2>`
    + `<p class="lede">Six measures, each with its definition, its source and its year. `
    + `Tap one to see all 12 countries ranked on it.</p><div class="ind-grid">${cards}</div>`;
}

function viewIndicatorDetail(id) {
  const ind = indicatorById(id);
  if (!INDICATORS.find((i) => i.id === id)) return viewIndicators();
  const rows = [...COUNTRIES]
    .sort((a, b) => b[ind.id] - a[ind.id])
    .map((c, i) => ({ label: c.name, value: c[ind.id], href: '#/country/' + c.code, highlight: i === 0 }));
  const body = [...COUNTRIES].sort((a, b) => b[ind.id] - a[ind.id]).map((c, i) =>
    `<tr><td>${i + 1}</td><td class="country"><a href="#/country/${c.code}">${esc(c.name)}</a></td>`
    + `<td>${esc(formatIndicator(ind, c[ind.id]))}</td></tr>`).join('');
  return `<h2>${esc(ind.label)}</h2>`
    + `<p class="lede">${esc(ind.about)}</p>`
    + `<p class="muted">${esc(sourceLine(ind))} Unit: ${esc(ind.unit)}.</p>`
    + `<div class="card"><p class="chart-title">${esc(ind.label)} — all 12 countries</p>`
    + barChart(rows, (v) => formatIndicator(ind, v), { aria: ind.label + ' ranked bar chart' }) + `</div>`
    + `<div class="table-scroll"><table class="rank"><thead><tr><th>#</th><th>Country</th><th>${esc(ind.label)}</th></tr></thead><tbody>${body}</tbody></table></div>`
    + `<div class="controls"><a class="btn ghost" href="#/indicators">← All indicators</a></div>`;
}

// ---- sources ----

function viewSources() {
  const rows = INDICATORS.map((ind) =>
    `<tr><td>${esc(ind.label)}</td><td>${esc(ind.source)}</td><td>${esc(ind.wb)}</td><td>${ind.year}</td><td>${esc(ind.unit)}</td></tr>`).join('');
  return `<h2>Sources &amp; methods</h2>`
    + `<p class="lede">Nothing here is estimated by us except population density, which is `
    + `population divided by surface area and is labelled as derived wherever it appears.</p>`
    + `<div class="table-scroll"><table class="rank"><thead><tr><th>Measure</th><th>Source</th><th>Indicator code</th><th>Year</th><th>Unit</th></tr></thead>`
    + `<tbody>${rows}</tbody></table></div>`
    + `<div class="card"><h3>Where the numbers come from</h3>`
    + `<p>All country figures were read from the World Bank&rsquo;s World Development Indicators (WDI) public API `
    + `on 27 November 2026, at api.worldbank.org, indicator by indicator. The World Bank&rsquo;s population figures `
    + `rest on the United Nations&rsquo; World Population Prospects and national statistical offices.</p>`
    + `<p>World totals on the overview page: world population about 8.2 billion in 2024 (United Nations, World `
    + `Population Prospects 2024) and world GDP about $111.3 trillion in 2024 (World Bank). The combined totals for `
    + `the 12 countries are sums of the figures above: about 4.01 billion people and about $77.4 trillion of GDP.</p>`
    + `<h3>Rounding</h3><p>Figures are stored in full and rounded only for display: populations to the nearest person in `
    + `tables and to two decimals in billions in charts, money to two decimals in trillions or one in billions, `
    + `life expectancy and growth to one decimal. Rankings use the full stored values.</p>`
    + `<h3>What is not here</h3><p>No forecasts, no modelled estimates and no scraped third-party tables. If the World Bank `
    + `revises a figure, this site keeps the value read on 27 November 2026 and says so here.</p></div>`;
}
