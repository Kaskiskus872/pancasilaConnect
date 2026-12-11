const RUTE = ['beranda', 'butuh', 'berbagi', 'sosialisasi'];

export function mulaiRouter(saatPindah) {
  const baca = pindah => {
    const nama = location.hash.slice(2);
    const rute = RUTE.includes(nama) ? nama : 'beranda';
    const view = rute === 'butuh' || rute === 'berbagi' ? 'daftar' : rute;
    document.querySelectorAll('[data-view]').forEach(s => { s.hidden = s.dataset.view !== view; });
    document.querySelectorAll('nav a').forEach(a => {
      if (a.hash === `#/${rute}`) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    saatPindah(rute);
    if (pindah) document.getElementById('isi').focus();
  };
  addEventListener('hashchange', () => baca(true));
  document.querySelector('[data-skip]').addEventListener('click', e => {
    e.preventDefault();
    document.getElementById('isi').focus();
  });
  baca(false);
}
