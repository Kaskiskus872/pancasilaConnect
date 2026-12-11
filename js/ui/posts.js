import { el } from './form.js';

const kapital = s => s.charAt(0).toUpperCase() + s.slice(1);

export function tampilPosts(ul, posts, buka, kosong) {
  ul.replaceChildren();
  if (!posts.length) {
    const li = el('li', kosong);
    li.className = 'kosong';
    ul.append(li);
    return;
  }
  const tpl = document.getElementById('tpl-post');
  for (const p of posts) {
    const li = tpl.content.firstElementChild.cloneNode(true);
    const isi = (f, teks) => { li.querySelector(`[data-f="${f}"]`).textContent = teks; };
    li.dataset.tipe = p.tipe;
    isi('judul', p.judul);
    isi('deskripsi', p.deskripsi);
    isi('kategori', kapital(p.kategori));
    isi('wilayah', p.wilayah);
    isi('jumlah', `${p.jumlah_komentar || 0} komentar`);
    isi('status', p.status);
    li.querySelector('.status').dataset.status = p.status;
    li.querySelector('h3 button').addEventListener('click', () => buka(p));
    ul.append(li);
  }
}

export function tampilArtikel(daftar) {
  document.getElementById('artikel').replaceChildren(...daftar.map(a => {
    const art = el('article');
    art.append(el('h2', a.judul), el('p', a.isi));
    return art;
  }));
}
