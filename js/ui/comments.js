import { kirim, muatKomentar } from '../api.js';
import { el, toast, pasangForm, bersihkan } from './form.js';

const $ = id => document.getElementById(id);
const baris = (nama, isi) => {
  const li = el('li');
  li.append(el('strong', nama), el('p', isi));
  return li;
};

export function siapkanDetail(saatUbah) {
  const dlg = $('dlg-detail');
  const daftar = $('d-komentar');
  const pesan = $('d-tawaran');
  let post;
  const tahap = status => dlg.querySelectorAll('.tahap li').forEach(li => {
    if (li.textContent === status) li.setAttribute('aria-current', 'step');
    else li.removeAttribute('aria-current');
  });

  pasangForm($('form-komentar'), async d => {
    const id = post.id;
    const sementara = baris(d.nama, d.isi);
    sementara.append(el('em', 'Mengirim…'));
    daftar.querySelector('.kosong')?.remove();
    daftar.append(sementara);
    try {
      const { komentar } = await kirim('kirimKomentar', { ...d, post_id: id });
      if (komentar) sementara.replaceWith(baris(komentar.nama, komentar.isi));
      else sementara.remove();
      $('form-komentar').elements.isi.value = '';
      saatUbah();
    } catch (err) {
      sementara.remove();
      throw err;
    }
  });

  pasangForm($('form-tawaran'), async d => {
    await kirim('kirimTawaran', { ...d, post_id: post.id });
    bersihkan($('form-tawaran'));
    toast('Pesan terkirim ke pemilik posting.');
  });

  pasangForm($('form-kelola'), async ({ aksi = 'ubahStatus', ...d }) => {
    const id = post.id;
    const r = await kirim(aksi, { ...d, post_id: id });
    if (id !== post.id) return;
    if (aksi === 'lihatTawaran') {
      pesan.replaceChildren(...(r.tawaran.length
        ? r.tawaran.map(t => baris(`${t.nama} (${t.kontak})`, t.pesan))
        : [el('li', 'Belum ada pesan masuk.')]));
    } else {
      tahap(r.status);
      toast('Status diperbarui.');
      saatUbah();
    }
  });

  pasangForm($('form-lapor'), async d => {
    await kirim('lapor', { ...d, post_id: post.id });
    bersihkan($('form-lapor'));
    toast('Laporan diterima.');
  });

  return async function buka(p) {
    post = p;
    $('t-detail').textContent = p.judul;
    $('d-deskripsi').textContent = p.deskripsi;
    tahap(p.status);
    dlg.querySelectorAll('form').forEach(bersihkan);
    dlg.querySelectorAll('details').forEach(d => { d.open = false; });
    pesan.replaceChildren();
    daftar.replaceChildren(el('li', 'Memuat komentar…'));
    dlg.showModal();
    try {
      const komentar = await muatKomentar(p.id);
      if (post.id !== p.id) return;
      daftar.replaceChildren(...komentar.map(k => baris(k.nama, k.isi)));
      if (!komentar.length) {
        const li = el('li', 'Belum ada komentar. Mulai percakapannya.');
        li.className = 'kosong';
        daftar.append(li);
      }
    } catch (err) {
      daftar.replaceChildren(el('li', err.message));
    }
  };
}
