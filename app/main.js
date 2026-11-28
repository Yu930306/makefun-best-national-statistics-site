// main.js: the router. Hash routes only, so the site works from static
// files with no server and no network:
//   #/                     overview (rankings, chart, search, sort)
//   #/country/US           one country's profile
//   #/indicators           the six measures
//   #/indicators/gdp       one measure, ranked
//   #/compare              compare (defaults to US, China, India)
//   #/compare/US/CN        compare with the codes in the hash
//   #/sources              sources and methods

function route() {
  const hash = location.hash.replace(/^#\/?/, '');
  const parts = hash.split('/').filter(Boolean);
  return parts;
}

function render(keepFocus) {
  const parts = route();
  const view = document.getElementById('view');
  const nav = document.getElementById('nav');
  let html = '';
  let section = 'home';
  let binder = null;

  if (parts.length === 0) {
    html = viewHome();
    binder = bindHome;
  } else if (parts[0] === 'country' && parts[1]) {
    html = viewCountry(parts[1].toUpperCase());
    section = 'home';
  } else if (parts[0] === 'indicators' && parts[1]) {
    html = viewIndicatorDetail(parts[1]);
    section = 'indicators';
  } else if (parts[0] === 'indicators') {
    html = viewIndicators();
    section = 'indicators';
  } else if (parts[0] === 'compare') {
    html = viewCompare(parts.slice(1));
    binder = bindCompare;
    section = 'compare';
  } else if (parts[0] === 'sources') {
    html = viewSources();
    section = 'sources';
  } else {
    html = viewHome();
    binder = bindHome;
  }

  view.innerHTML = html;
  nav.querySelectorAll('a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === section);
  });
  if (binder) binder();
  if (!keepFocus) window.scrollTo(0, 0);
}

window.addEventListener('hashchange', () => render());
render();
