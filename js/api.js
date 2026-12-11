import { mock, simpan } from './mock.js';

export const API_URL = 'https://script.google.com/macros/s/AKfycbwIWoJXSM_9F8etpaGNVkIWfTPgZ74eXbmL9iFIsWbHbU3dk49IP3w-3j2j6NT69viTxg/exec'; // tempel URL Web App (/exec) di sini
// export const MODE_CONTOH = !API_URL;

let clientId = simpan.get('pc-id');
if (!clientId) {
  clientId = Math.random().toString(36).slice(2) + Date.now().toString(36);
  simpan.set('pc-id', clientId);
}

async function minta(url, opsi) {
  let hasil;
  try {
    const res = await fetch(url, opsi);
    hasil = await res.json();
  } catch {
    throw new Error('Tidak bisa terhubung. Periksa koneksi lalu coba lagi.');
  }
  if (!hasil.ok) throw new Error(hasil.error || 'Permintaan gagal.');
  return hasil;
}

export async function muatFeed(tampil) {
  if (MODE_CONTOH) return tampil(mock.feed());
  const lama = simpan.get('pc-feed');
  if (lama) tampil(lama);
  const baru = await minta(`${API_URL}?action=feed`);
  simpan.set('pc-feed', baru);
  tampil(baru);
}

export async function muatKomentar(id) {
  if (MODE_CONTOH) return mock.komentar(id);
  return (await minta(`${API_URL}?action=komentar&post_id=${encodeURIComponent(id)}`)).komentar;
}

export async function kirim(action, data) {
  const isi = { ...data, action, clientId };
  if (MODE_CONTOH) return mock.aksi(isi);
  return minta(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(isi)
  });
}
