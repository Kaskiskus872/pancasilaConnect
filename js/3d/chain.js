import * as THREE from 'three';

const KATEGORI = ['pendidikan', 'sosial', 'kesehatan', 'lingkungan', 'kemanusiaan'];

export function buatRantai(wadah, pilih) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const kanvas = renderer.domElement;
  const keterangan = wadah.nextElementSibling;
  const teksAwal = keterangan.textContent;
  const diam = matchMedia('(prefers-reduced-motion: reduce)');

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
  camera.position.z = 13;
  const matahari = new THREE.DirectionalLight(0xffffff, 2);
  matahari.position.set(3, 5, 6);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x334466, 2.2), matahari);

  const grup = new THREE.Group();
  grup.rotation.x = -0.3;
  scene.add(grup);
  const bulat = new THREE.TorusGeometry(1.1, 0.16, 12, 48);
  const kotak = new THREE.TorusGeometry(1.3, 0.18, 12, 4).rotateZ(Math.PI / 4);

  const mata = Array.from({ length: 10 }, (_, i) => {
    const berbagi = i % 2 === 1;
    const sudut = (i / 10) * Math.PI * 2;
    const m = new THREE.Mesh(berbagi ? kotak : bulat,
      new THREE.MeshStandardMaterial({ metalness: 0.35, roughness: 0.4, flatShading: berbagi }));
    m.rotation.order = 'ZXY';
    m.rotation.set(berbagi ? 1.15 : 0.15, 0, sudut + Math.PI / 2);
    m.userData = {
      tipe: berbagi ? 'berbagi' : 'butuh',
      kategori: KATEGORI[Math.floor(i / 2)],
      rumah: new THREE.Vector3(Math.cos(sudut) * 3.1, Math.sin(sudut) * 3.1, 0),
      mulai: performance.now() + i * 60,
      selesai: false
    };
    grup.add(m);
    return m;
  });

  let seret = null;
  let sorot = null;

  function gambar() {
    const kini = performance.now();
    for (const m of mata) {
      const p = diam.matches ? 1 : THREE.MathUtils.clamp((kini - m.userData.mulai) / 900, 0, 1);
      const sisa = (1 - p) ** 3;
      m.position.copy(m.userData.rumah).multiplyScalar(1 + sisa * 1.2);
      m.position.z = sisa * 4;
      m.scale.setScalar(m === sorot ? 1.15 : 1);
    }
    if (!diam.matches && !seret && !sorot) {
      grup.rotation.z += 0.0008;
      grup.rotation.y = Math.sin(kini / 2500) * 0.2;
    }
    renderer.render(scene, camera);
  }

  function warnai() {
    const css = getComputedStyle(document.documentElement);
    const merah = css.getPropertyValue('--color-bulat').trim();
    const emas = css.getPropertyValue('--color-gold').trim();
    for (const m of mata) {
      const { selesai, tipe } = m.userData;
      m.material.color.set(selesai || tipe === 'berbagi' ? emas : merah);
      m.material.emissive.set(selesai ? emas : '#000000');
      m.material.emissiveIntensity = 0.35;
    }
    gambar();
  }

  const v = new THREE.Vector3();
  function kena(e) {
    const r = kanvas.getBoundingClientRect();
    let hasil = null;
    let dekat = 44;
    grup.updateMatrixWorld();
    for (const m of mata) {
      m.getWorldPosition(v).project(camera);
      const jarak = Math.hypot((v.x + 1) / 2 * r.width - (e.clientX - r.left), (1 - v.y) / 2 * r.height - (e.clientY - r.top));
      if (jarak < dekat) { dekat = jarak; hasil = m; }
    }
    return hasil;
  }

  kanvas.addEventListener('pointerdown', e => {
    seret = { x: e.clientX, y: e.clientY, z: grup.rotation.z, jauh: 0 };
    kanvas.setPointerCapture(e.pointerId);
  });
  kanvas.addEventListener('pointermove', e => {
    if (seret) {
      seret.jauh = Math.max(seret.jauh, Math.hypot(e.clientX - seret.x, e.clientY - seret.y));
      grup.rotation.z = seret.z - (e.clientX - seret.x) * 0.01;
    } else {
      sorot = kena(e);
      kanvas.style.cursor = sorot ? 'pointer' : 'grab';
      keterangan.textContent = sorot
        ? `${sorot.userData.tipe === 'butuh' ? 'Butuh bantuan' : 'Berbagi bantuan'}: ${sorot.userData.kategori}`
        : teksAwal;
    }
    gambar();
  });
  kanvas.addEventListener('pointerup', e => {
    const klik = seret && seret.jauh < 6;
    seret = null;
    const m = klik && kena(e);
    if (m) pilih(m.userData.kategori, m.userData.tipe);
  });
  kanvas.addEventListener('pointercancel', () => { seret = null; });
  kanvas.addEventListener('pointerleave', () => {
    sorot = null;
    keterangan.textContent = teksAwal;
    gambar();
  });

  kanvas.setAttribute('role', 'img');
  kanvas.setAttribute('aria-label', 'Rantai gotong royong tiga dimensi. Kategori juga bisa dipilih lewat menu Butuh dan Berbagi Bantuan.');
  wadah.replaceChildren(kanvas);

  new ResizeObserver(() => {
    const s = wadah.clientWidth;
    if (!s) return;
    renderer.setSize(s, s, false);
    gambar();
  }).observe(wadah);
  new IntersectionObserver(([entri]) => {
    renderer.setAnimationLoop(entri.isIntersecting && !diam.matches ? gambar : null);
  }).observe(wadah);
  addEventListener('tema', warnai);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', warnai);
  warnai();

  return {
    data(posts) {
      for (const m of mata) {
        m.userData.selesai = posts.some(p => p.status === 'Selesai' && p.tipe === m.userData.tipe && p.kategori === m.userData.kategori);
      }
      warnai();
    },
    baru(kategori, tipe) {
      const m = mata.find(x => x.userData.kategori === kategori && x.userData.tipe === tipe);
      if (m) m.userData.mulai = performance.now();
      gambar();
    }
  };
}
