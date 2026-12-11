import { muatFeed, kirim, MODE_CONTOH } from './api.js';
import { simpan } from './mock.js';
import { mulaiRouter } from './router.js';
import { tampilPosts, tampilArtikel } from './ui/posts.js';
import { toast, pasangForm, bersihkan } from './ui/form.js';
import { siapkanDetail } from './ui/comments.js';

const $ = id => document.getElementById(id);
const state = { rute: 'beranda', kategori: '', posts: [] };
let rantai, baru;
const buka = siapkanDetail(muat);

function gambar() {
  tampilPosts($('terbaru'), state.posts.slice(0, 4), buka, 'Belum ada posting. Jadilah yang pertama.');
  if (state.rute !== 'butuh' && state.rute !== 'berbagi') return;
  $('judul-daftar').textContent = state.rute === 'butuh' ? 'Butuh Bantuan' : 'Berbagi Bantuan';
  const cocok = state.posts.filter(p => p.tipe === state.rute && (!state.kategori || p.kategori === state.kategori));
  tampilPosts($('daftar'), cocok, buka, 'Belum ada posting di kategori ini.');
}

async function muat() {
  try {
    await muatFeed(data => {
      state.posts = data.posts;
      tampilArtikel(data.sosialisasi);
      gambar();
      rantai?.data(state.posts);
    });
  } catch (err) {
    toast(err.message);
    if (!state.posts.length) tampilPosts($('terbaru'), [], buka, 'Posting belum bisa dimuat.');
  }
}

function saring(kategori) {
  state.kategori = kategori;
  document.querySelectorAll('[data-kategori]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.kategori === kategori)));
  gambar();
}
document.querySelectorAll('[data-kategori]').forEach(b => b.addEventListener('click', () => saring(b.dataset.kategori)));

const dlgPost = $('dlg-post');
const formPost = $('form-post');
const hasil = $('hasil-kode');
document.querySelectorAll('[data-buat]').forEach(b => b.addEventListener('click', () => {
  bersihkan(formPost);
  if (b.dataset.buat) formPost.elements.tipe.value = b.dataset.buat;
  formPost.hidden = false;
  hasil.hidden = true;
  dlgPost.showModal();
}));
document.querySelectorAll('[data-tutup]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));

pasangForm(formPost, async d => {
  const r = await kirim('buatPosting', d);
  if (!r.kode) return dlgPost.close();
  hasil.querySelector('output').textContent = r.kode;
  if (MODE_CONTOH) hasil.querySelector('p').textContent = 'Mode contoh: posting hanya tersimpan di browser ini. Simpan kode kelolanya.';
  formPost.hidden = true;
  hasil.hidden = false;
  baru = d;
  muat();
});
dlgPost.addEventListener('close', () => {
  if (baru) rantai?.baru(baru.kategori, baru.tipe);
  baru = null;
});
document.querySelector('[data-salin]').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(hasil.querySelector('output').textContent);
    toast('Kode disalin.');
  } catch {
    toast('Tidak bisa menyalin. Catat kodenya secara manual.');
  }
});

const tombolTema = document.querySelector('[data-tema]');
const gelap = () => (document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
function setTema(tema) {
  if (tema) document.documentElement.dataset.theme = tema;
  tombolTema.setAttribute('aria-pressed', String(gelap()));
  dispatchEvent(new Event('tema'));
}
tombolTema.addEventListener('click', () => {
  const tema = gelap() ? 'light' : 'dark';
  simpan.set('pc-tema', tema);
  setTema(tema);
});
setTema(simpan.get('pc-tema'));

mulaiRouter(rute => { state.rute = rute; gambar(); });
muat();

new IntersectionObserver(async ([entri], pengamat) => {
  if (!entri.isIntersecting) return;
  pengamat.disconnect();
  try {
    const { buatRantai } = await import('./3d/chain.js');
    rantai = buatRantai($('rantai'), (kategori, tipe) => {
      saring(kategori);
      location.hash = `#/${tipe}`;
    });
    rantai.data(state.posts);
  } catch (err) {
    console.warn('3D tidak tersedia, SVG tetap dipakai.', err);
  }
}).observe($('rantai'));
