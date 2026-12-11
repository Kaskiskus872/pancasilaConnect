export const simpan = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* penyimpanan penuh atau diblokir */ } }
};

const post = (id, tipe, kategori, judul, deskripsi, status) =>
  ({ id, tipe, kategori, judul: `[Contoh] ${judul}`, deskripsi, wilayah: 'Contoh wilayah', nama: 'Contoh Warga', status });

const db = simpan.get('pc-mock') || {
  posts: [
    post('p4', 'berbagi', 'kemanusiaan', 'Selimut untuk warga terdampak banjir', 'Selimut bersih sudah disalurkan lewat posko.', 'Selesai'),
    post('p3', 'butuh', 'lingkungan', 'Relawan bersih-bersih selokan', 'Kerja bakti Minggu pagi. Sarung tangan disediakan.', 'Dalam proses'),
    post('p2', 'berbagi', 'pendidikan', 'Buku pelajaran bekas layak pakai', 'Ada satu kardus buku SD, bisa diambil akhir pekan.', 'Diterima'),
    post('p1', 'butuh', 'pendidikan', 'Buku bacaan untuk pojok baca', 'Pojok baca kampung butuh buku anak yang masih layak.', 'Terbuka')
  ],
  komentar: [], tawaran: []
};
const artikel = [
  { judul: 'Gotong royong dimulai dari tetangga', isi: 'Coba tanyakan kabar satu tetangga minggu ini. Dari obrolan itu, kebutuhan nyata biasanya terlihat.' },
  { judul: 'Memberi dengan menjaga martabat', isi: 'Cuci, cek, lalu jelaskan kondisi barang dengan jujur. Penerima berhak memilih.' },
  { judul: 'Aman saat membantu', isi: 'Bertemu di tempat umum, ajak teman, dan jangan mengirim uang.' }
];

export const mock = {
  feed: () => ({
    posts: db.posts.map(({ kode, ...p }) => ({ ...p, jumlah_komentar: db.komentar.filter(k => k.post_id === p.id).length })),
    sosialisasi: artikel
  }),
  komentar: id => db.komentar.filter(k => k.post_id === id),
  aksi(d) {
    if (d.website) return {};
    let hasil = {};
    const p = db.posts.find(x => x.id === d.post_id);
    if (d.action === 'buatPosting') {
      const kode = Math.random().toString(36).slice(2).padEnd(12, 'X').slice(0, 12).toUpperCase();
      const { tipe, kategori, judul, deskripsi, wilayah, nama } = d;
      db.posts.unshift({ id: `m${Date.now()}`, tipe, kategori, judul, deskripsi, wilayah, nama, status: 'Terbuka', kode });
      hasil = { kode };
    } else if (d.action === 'kirimKomentar') {
      const komentar = { post_id: p.id, nama: d.nama, isi: d.isi };
      db.komentar.push(komentar);
      hasil = { komentar };
    } else if (d.action === 'kirimTawaran') {
      db.tawaran.push({ post_id: p.id, nama: d.nama, kontak: d.kontak, pesan: d.pesan });
    } else if (d.action === 'lihatTawaran' || d.action === 'ubahStatus') {
      if (!p.kode || p.kode !== d.kode.trim().toUpperCase()) throw new Error('Kode kelola tidak cocok.');
      if (d.action === 'ubahStatus') p.status = d.status;
      hasil = { status: p.status, tawaran: db.tawaran.filter(t => t.post_id === p.id) };
    }
    simpan.set('pc-mock', db);
    return hasil;
  }
};
