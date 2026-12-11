export const el = (tag, teks = '') => {
  const n = document.createElement(tag);
  n.textContent = teks;
  return n;
};

let jeda;
export function toast(pesan) {
  const t = document.getElementById('toast');
  (document.querySelector('dialog[open]') || document.body).append(t);
  t.textContent = pesan;
  clearTimeout(jeda);
  jeda = setTimeout(() => { t.textContent = ''; }, 5000);
}

function validasi(form) {
  let pertama;
  for (const f of form.querySelectorAll('input:not(.jebakan), textarea')) {
    const min = f.minLength > 0 ? f.minLength : 1;
    const salah = f.required && f.value.trim().length < min ? `Isi minimal ${min} karakter.` : '';
    f.setAttribute('aria-invalid', String(Boolean(salah)));
    const kecil = f.parentElement.querySelector('small');
    if (kecil) kecil.textContent = salah;
    if (salah) pertama ||= f;
  }
  pertama?.focus();
  return !pertama;
}

export function bersihkan(form) {
  form.reset();
  form.querySelectorAll('small').forEach(s => { s.textContent = ''; });
  form.querySelectorAll('[aria-invalid]').forEach(f => f.removeAttribute('aria-invalid'));
}

export function pasangForm(form, aksi) {
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (form.dataset.sibuk || !validasi(form)) return;
    const data = Object.fromEntries(new FormData(form));
    const tombol = e.submitter || form.querySelector('.btn');
    if (tombol.name) data[tombol.name] = tombol.value;
    form.dataset.sibuk = '1';
    tombol.setAttribute('aria-busy', 'true');
    try { await aksi(data); }
    catch (err) { toast(err.message); }
    finally {
      delete form.dataset.sibuk;
      tombol.removeAttribute('aria-busy');
    }
  });
}
