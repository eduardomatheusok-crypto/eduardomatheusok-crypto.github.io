/* Diorama: o escritório em 3D. Só é carregado quando alguém escolhe esse design.
   Cada seção do texto tem um "ato" (ATOS): onde o boneco fica, o que faz e o que aparece na tela ou no quadro. */
window.Diorama = async function (canvas, opt = {}) {
  const T = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js');
  const { Mesh, Group, Vector3, MeshStandardMaterial: Std, CanvasTexture } = T;
  const BLUE = 0x1f4fd8, INK = 0x16171a, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!opt.test });
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 1, 80);

  /* ---------- ferramentas ---------- */
  const mats = {}, M = (c, o = {}) => mats[c + JSON.stringify(o)] ||= new Std({ color: c, roughness: .75, ...o });
  const add = (p, g, m, x = 0, y = 0, z = 0, sh = 1) => { const e = new Mesh(g, m); e.position.set(x, y, z); e.castShadow = e.receiveShadow = !!sh; p.add(e); return e };
  const rbox = (w, h, d, r = .04) => { // caixa com cantos macios
    r = Math.min(r, w / 2.1, h / 2.1, d / 2.1); const s = new T.Shape(), a = w / 2 - r, b = h / 2 - r;
    s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelThickness: r, bevelSize: r, bevelSegments: 3, steps: 1 }); g.translate(0, 0, -(d - 2 * r) / 2); return g };
  const box = (p, w, h, d, c, x, y, z, r, o) => add(p, rbox(w, h, d, r), c.isMaterial ? c : M(c, o), x, y, z);
  const cyl = (p, a, b, h, c, x, y, z, o, n = 24) => add(p, new T.CylinderGeometry(a, b, h, n), c.isMaterial ? c : M(c, o), x, y, z);
  const ball = (p, r, c, x, y, z, o) => add(p, new T.SphereGeometry(r, 24, 18), M(c, o), x, y, z);
  const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f && f(g, w, h); const t = new CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.g = g; t.w = w; t.h = h; return t };
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const veios = (g, w, h, base, n, s) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.strokeStyle = `rgba(${rnd() > .5 ? '70,38,14' : '255,225,185'},${.04 + rnd() * .1})`; g.lineWidth = .6 + rnd() * 2; const y = rnd() * h; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += w / 8) g.lineTo(x, y + Math.sin(x * s + i) * 3 + rnd() * 2); g.stroke() } };
  const wood = (c, rough = .6) => new Std({ roughness: rough, map: tela(512, 256, (g, w, h) => veios(g, w, h, c, 130, .012)) });
  const OAK = wood('#c08a55'), WALNUT = wood('#6b4327');
  [OAK, WALNUT].forEach(m => { m.map.wrapS = m.map.wrapT = T.RepeatWrapping; m.map.repeat.set(.5, .5) });

  /* ---------- luz ---------- */
  scene.add(new T.HemisphereLight(0xffffff, 0xc9b79c, 1.55));
  const sun = new T.DirectionalLight(0xfff0d8, 2.6); sun.position.set(5, 11, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 }); scene.add(sun);
  const lampL = new T.PointLight(0xffc98a, 5, 4.5, 1.6); lampL.position.set(3.5, 2.3, -3); scene.add(lampL);
  const scrL = new T.PointLight(0x7fa2ff, 2.6, 3, 1.6); scrL.position.set(-2.6, 1.8, -.6); scene.add(scrL);

  /* ---------- sala ---------- */
  const sala = new Group(); scene.add(sala);
  box(sala, 8.9, .5, 8.9, WALNUT, .05, -.36, .05, .16);
  const piso = tela(1024, 1024, (g, w) => { const n = 9, p = w / n; for (let i = 0; i < n; i++) { let y = -rnd() * 300; while (y < w) { const l = 260 + rnd() * 240, v = 196 + rnd() * 26; g.save(); g.beginPath(); g.rect(i * p, y, p, l); g.clip(); g.fillStyle = `rgb(${v},${v * .77 | 0},${v * .54 | 0})`; g.fillRect(i * p, y, p, l); for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(95,55,22,${.05 + rnd() * .1})`; g.lineWidth = 1 + rnd(); const x = i * p + rnd() * p; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 6, y + l * .3, x - 6, y + l * .6, x, y + l); g.stroke() } g.restore(); g.strokeStyle = 'rgba(70,40,18,.45)'; g.lineWidth = 2; g.strokeRect(i * p, y, p, l); y += l } } });
  add(sala, new T.BoxGeometry(8.2, .12, 8.2), new Std({ map: piso, roughness: .55 }), 0, -.06, 0);
  const PAR = M(0xf1efe8, { roughness: .95 }), PAR2 = M(0xdde5f8, { roughness: .95 });
  // parede esquerda com vão de janela
  const zW = [1.05, 2.95], yW = [1.55, 3.35], H = 4.3;
  const wl = (z0, z1, y0, y1) => add(sala, new T.BoxGeometry(.2, y1 - y0, z1 - z0), PAR2, -4.1, (y0 + y1) / 2, (z0 + z1) / 2);
  wl(-4.2, zW[0], 0, H); wl(zW[1], 4.1, 0, H); wl(zW[0], zW[1], 0, yW[0]); wl(zW[0], zW[1], yW[1], H);
  add(sala, new T.BoxGeometry(8.3, H, .2), PAR, 0, H / 2, -4.1);
  box(sala, .3, .12, 8.4, 0xffffff, -4.1, H + .05, -.02, .03); box(sala, 8.4, .12, .3, 0xffffff, -.02, H + .05, -4.1, .03);
  box(sala, .07, .24, 8.1, 0xffffff, -3.97, .12, 0, .02); box(sala, 8.1, .24, .07, 0xffffff, 0, .12, -3.97, .02);
  // janela
  const ceu = tela(256, 256, (g, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#8fc3f5'); k.addColorStop(.75, '#e9f4ff'); g.fillStyle = k; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffffcc'; [[60, 60, 24], [85, 54, 30], [112, 64, 20], [185, 100, 18], [205, 96, 24]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }); [[0, 70, 46], [40, 110, 34], [78, 60, 40], [122, 92, 32], [158, 128, 44], [206, 76, 50]].forEach(([x, a, b], i) => { g.fillStyle = i % 2 ? '#a9bfe0' : '#8ba7d2'; g.fillRect(x, h - a, b, a); g.fillStyle = '#ffffff77'; for (let y = h - a + 9; y < h; y += 15) for (let u = x + 6; u < x + b - 6; u += 11) g.fillRect(u, y, 5, 7) }) });
  const vid = add(sala, new T.PlaneGeometry(1.9, 1.8), new T.MeshBasicMaterial({ map: ceu }), -4.14, 2.45, 2, 0); vid.rotation.y = Math.PI / 2;
  [[2.95, .09], [1.05, .09], [2, .06]].forEach(([z, t]) => box(sala, .26, 1.9, t, 0xffffff, -4.05, 2.45, z, .02)); [[1.52, .1], [3.38, .1], [2.45, .06]].forEach(([y, t]) => box(sala, y === 1.52 ? .44 : .26, t, 2.05, 0xffffff, y === 1.52 ? -3.96 : -4.05, y, 2, .02));

  // tapete
  const tap = tela(512, 512, (g, w) => { const c = w / 2; [[256, '#1f4fd8'], [226, '#f4f2ea'], [212, '#1f4fd8'], [120, '#f4f2ea'], [108, '#1a43b8']].forEach(([r, k]) => { g.fillStyle = k; g.beginPath(); g.arc(c, c, r, 0, 7); g.fill() }); g.fillStyle = 'rgba(0,0,0,.05)'; for (let i = 0; i < 9000; i++) g.fillRect(rnd() * w, rnd() * w, 2, 2) });
  const tp = add(sala, new T.CylinderGeometry(2, 2, .035, 64), [M(0x1a43b8), new Std({ map: tap, roughness: 1 }), M(0x1a43b8)], .35, .018, .35); tp.castShadow = false;

  /* mesa do PC */
  const mesa = new Group(); sala.add(mesa);
  box(mesa, 1.5, .09, 3.7, OAK, -3.2, .93, -.6, .03);
  [[-3.85, -2.3], [-2.6, -2.3], [-3.85, 1.1], [-2.6, 1.1]].forEach(([x, z]) => box(mesa, .08, .9, .08, INK, x, .45, z, .02));
  box(mesa, 1.1, .62, .7, 0xffffff, -3.25, .58, -1.86, .03); [.75, .45].forEach(y => { box(mesa, .03, .25, .62, 0xf4f4f1, -2.69, y, -1.86, .02); box(mesa, .04, .03, .18, INK, -2.66, y + .04, -1.86, .01) });
  // TV usada como monitor
  const scr = tela(1024, 576), mon = new Group(); mon.position.set(-3.62, .98, -.75); mesa.add(mon);
  [-.78, .78].forEach(z => { box(mon, .42, .03, .07, INK, .02, .015, z, .012); box(mon, .05, .16, .05, INK, -.02, .09, z, .012) });
  box(mon, .07, 1.4, 2.42, INK, 0, .86, 0, .02); box(mon, .12, .5, 1.3, 0x222429, -.07, .7, 0, .03); add(mon, new T.PlaneGeometry(.05, .05), new T.MeshBasicMaterial({ color: 0x6f97ff }), .037, .185, 0, 0).rotation.y = Math.PI / 2;
  const sm = add(mon, new T.PlaneGeometry(2.33, 1.31), new T.MeshBasicMaterial({ map: scr, toneMapped: false }), .038, .87, 0, 0); sm.rotation.y = Math.PI / 2;
  // teclado, mouse, caneca, gabinete, luminária
  box(mesa, .3, .035, .84, 0xffffff, -2.84, .995, -.75, .015); for (let i = 0; i < 4; i++) for (let j = 0; j < 12; j++) box(mesa, .05, .022, .055, j === 11 || (i === 0 && j < 2) ? BLUE : 0xdfe3ea, -2.94 + i * .065, 1.018, -1.11 + j * .066, .008);
  box(mesa, .5, .008, 1.5, 0x20242c, -2.86, .98, -.6, .004); box(mesa, .16, .05, .1, INK, -2.82, 1.0, -.12, .02);
  const xic = (p, x, y, z, c) => { const g = new Group(); g.position.set(x, y, z); p.add(g); cyl(g, .075, .065, .16, c, 0, .08, 0); cyl(g, .062, .062, .01, 0x3b2114, 0, .158, 0); const a = add(g, new T.TorusGeometry(.045, .014, 8, 18), M(c), 0, .08, .09); a.rotation.y = Math.PI / 2; return g };
  xic(mesa, -2.95, .98, .35, BLUE);
  const pc = new Group(); pc.position.set(-3.05, .06, .8); pc.rotation.y = Math.PI / 2; mesa.add(pc); box(mesa, .95, .05, .52, OAK, -3.05, .03, .8, .015); box(pc, .4, .78, .85, INK, 0, .42, 0, .03); add(pc, new T.PlaneGeometry(.34, .7), M(0x0c1530, { roughness: .15, metalness: .3 }), 0, .4, .426, 0);
  const fans = [[0, .61], [0, .39], [0, .17]].map(([x, y]) => { const f = new Group(); f.scale.setScalar(.78); f.position.set(x, y, .432); pc.add(f); add(f, new T.TorusGeometry(.12, .012, 8, 32), new T.MeshBasicMaterial({ color: 0x6f97ff }), 0, 0, 0, 0); for (let i = 0; i < 5; i++) { const b = add(f, new T.PlaneGeometry(.035, .1), M(0x3a5fc4), 0, 0, 0, 0); b.rotation.z = i * 1.257; b.position.set(-Math.sin(i * 1.257) * .06, Math.cos(i * 1.257) * .06, 0) } return f });
  // fone no suporte
  const fo = new Group(); fo.position.set(-3.5, .98, .55); mesa.add(fo); cyl(fo, .1, .11, .02, INK, 0, .01, 0); cyl(fo, .015, .015, .36, INK, 0, .18, 0); const arc = add(fo, new T.TorusGeometry(.13, .02, 8, 24, Math.PI), M(BLUE), 0, .29, 0); arc.rotation.y = Math.PI / 2;[-.13, .13].forEach(z => { const c = cyl(fo, .06, .06, .05, INK, 0, .27, z); c.rotation.x = Math.PI / 2 });
  // cadeira
  const cad = new Group(); sala.add(cad); const cadeira = (x, z, r) => { cad.position.set(x, 0, z); cad.rotation.y = r };
  for (let i = 0; i < 5; i++) { const a = i * 1.257, g = new Group(); g.rotation.y = a; cad.add(g); box(g, .07, .05, .4, INK, 0, .1, .2, .02); ball(g, .045, 0x2a2c30, 0, .045, .37) } cyl(cad, .035, .035, .38, 0x8a8f98, 0, .3, 0, { metalness: .6, roughness: .3 });
  box(cad, .72, .12, .68, BLUE, 0, .52, 0, .055); const enc = box(cad, .66, .78, .1, BLUE, 0, 1.03, -.38, .045); enc.rotation.x = -.1; box(cad, .08, .4, .06, INK, 0, .68, -.4, .02);[-.38, .38].forEach(x => { box(cad, .05, .22, .06, INK, x, .67, -.05, .02); box(cad, .08, .04, .36, INK, x, .79, 0, .02) });

  // quadros na parede da mesa
  const pq = tela(256, 320, (g, w, h) => { g.fillStyle = '#f6f6f3'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f4fd8'; for (let i = 0; i < 5; i++) g.fillRect(28 + i * 40, h - 40 - (i + 1) * 40, 41, (i + 1) * 40); g.fillStyle = '#121212'; g.beginPath(); g.arc(208, h - 258, 17, 0, 7); g.fill() });
  const moldura = (tx, z, y, w, h) => { box(sala, .06, h + .1, w + .1, INK, -3.97, y, z, .02); const m = add(sala, new T.PlaneGeometry(w, h), new Std({ map: tx, roughness: .9 }), -3.935, y, z, 0); m.rotation.y = Math.PI / 2 };
  moldura(pq, -2.8, 3.1, .72, .9); moldura(tela(256, 256, (g, w) => { g.fillStyle = '#121212'; g.fillRect(0, 0, w, w); g.fillStyle = '#fff'; g.font = '700 92px monospace'; g.textAlign = 'center'; g.fillText('</>', w / 2, 158) }), -1.85, 3.3, .62, .62);
  // prateleira com planta
  box(sala, .36, .05, 1.35, OAK, -3.8, 3.05, -.35, .015);
  const vaso = (p, x, y, z, s, n, c = 0xffffff) => { const g = new Group(); g.position.set(x, y, z); g.scale.setScalar(s); p.add(g); cyl(g, .2, .15, .32, c, 0, .16, 0); cyl(g, .18, .18, .02, 0x3a2618, 0, .315, 0); const lf = new T.SphereGeometry(1, 10, 8); lf.scale(.1, .02, .3); lf.translate(0, 0, .3); for (let i = 0; i < n; i++) { const piv = new Group(); piv.position.y = .32 + (i % 4) * .07; piv.rotation.set(-.35 - rnd() * .85, i * 2.4, 0, 'YXZ'); g.add(piv); add(piv, lf, M(i % 3 ? 0x3f8f58 : 0x2f7548, { roughness: .6 })) } return g };
  vaso(sala, -3.8, 3.075, .1, .6, 14); [[-.85, .3, BLUE], [-.76, .26, INK], [-.68, .32, 0xffffff]].forEach(([z, h, c]) => box(sala, .22, h, .07, c, -3.8, 3.075 + h / 2, z, .01));

  /* prateleira com livros de programação */
  const est = new Group(); est.position.set(-2.35, 1.82, -3.77); sala.add(est);
  box(est, 2.5, .07, .46, OAK, 0, 0, 0, .02); [-.95, .95].forEach(x => { box(est, .05, .3, .04, INK, x, -.17, -.2, .01); box(est, .05, .04, .36, INK, x, -.055, -.04, .01) });
  const nomes = ['Java', 'Spring Boot', 'SQL', 'TypeScript', 'Node.js', 'React', 'Angular', 'Docker', 'AWS', 'Git', 'Arquitetura Limpa', 'Refatoração', 'DDD', 'Algoritmos', 'Redis', 'RAG', 'Agentes de IA', 'PostgreSQL', 'Testes', 'Linux', 'C#', 'Express'], cor = ['#1f4fd8', '#121212', '#f4f2ea', '#d8dfee', '#0f2f94', '#c9a26a', '#8fabff'];
  let nb = 0; const livro = (x, y, w, h, t = 0) => { const c = cor[nb * 3 % 7 + (nb % 2 ? 0 : 0)], n = nomes[nb++ % nomes.length], lum = '#f4f2ea#d8dfee#c9a26a#8fabff'.includes(c); const tx = tela(64, 320, (g, W, HH) => { g.fillStyle = c; g.fillRect(0, 0, W, HH); g.fillStyle = lum ? '#121212' : '#fff'; g.fillRect(8, 16, W - 16, 4); g.fillRect(8, HH - 22, W - 16, 4); g.translate(W / 2, HH / 2); g.rotate(-Math.PI / 2); g.font = '700 34px Archivo,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 0, 2, 250) }); const s = M(c), b = add(est, new T.BoxGeometry(w, h, .38), [s, s, M(0xfaf7ee), s, new Std({ map: tx, roughness: .7 }), s], x, y + h / 2, .05); b.rotation.z = t; return b };
  { let x = -1.18; while (x < .3) { const w = .09 + rnd() * .055, h = .42 + rnd() * .13; livro(x + w / 2, .035, w, h); x += w + .006 } livro(.4, .035, .1, .44, .2) }
  vaso(est, .72, .035, 0, .55, 12, BLUE); xic(est, 1.08, .035, .05, 0xffffff);

  /* quadro branco */
  const qd = tela(900, 600); box(sala, 2.1, 1.44, .07, 0xc3c9d3, .75, 2.3, -3.95, .03, { metalness: .3, roughness: .4 });
  add(sala, new T.PlaneGeometry(1.98, 1.32), new Std({ map: qd, roughness: .35 }), .75, 2.3, -3.91, 0); box(sala, .9, .05, .15, 0xc3c9d3, .75, 1.55, -3.86, .02);[[0, BLUE], [.22, INK]].forEach(([x, c]) => { const m = cyl(sala, .02, .02, .17, c, .65 + x, 1.6, -3.85); m.rotation.z = Math.PI / 2 });

  /* poltrona de leitura e abajur */
  const pol = new Group(); pol.position.set(2.85, 0, -2.35); pol.rotation.y = -.12; sala.add(pol); const TEC = { roughness: 1 };
  box(pol, 1.16, .34, 1.04, 0x232833, 0, .33, 0, .1, TEC); box(pol, .84, .16, .86, 0x2d3444, 0, .53, .07, .07, TEC); const en = box(pol, 1.1, 1, .24, 0x232833, 0, .86, -.46, .1, TEC); en.rotation.x = -.14;[-.53, .53].forEach(x => box(pol, .2, .56, 1.02, 0x232833, x, .52, 0, .09, TEC)); const alm = box(pol, .46, .42, .16, BLUE, .2, .82, -.27, .07, TEC); alm.rotation.set(-.2, 0, .18);[[-.45, -.4], [.45, -.4], [-.45, .4], [.45, .4]].forEach(([x, z]) => cyl(pol, .035, .025, .18, WALNUT, x, .09, z));
  const ab = new Group(); ab.position.set(3.72, 0, -3.3); sala.add(ab); cyl(ab, .2, .22, .04, INK, 0, .02, 0); cyl(ab, .018, .018, 2.1, INK, 0, 1.05, 0); add(ab, new T.CylinderGeometry(.2, .34, .42, 32, 1, true), new Std({ color: 0xfff3dc, emissive: 0xffca85, emissiveIntensity: .55, side: T.DoubleSide }), 0, 2.2, 0, 0); ball(ab, .07, 0xfff1d0, 0, 2.16, 0, { emissive: 0xffd89a, emissiveIntensity: 1.6 });
  vaso(sala, -3.3, 0, 3.45, 1.7, 22);

  /* mesinha com notebook, para praticar */
  const mn = new Group(); mn.position.set(2.18, 0, 1.98); mn.rotation.y = Math.PI / 4; sala.add(mn);
  cyl(mn, .74, .74, .06, OAK, 0, .66, 0, 0, 48); for (let i = 0; i < 3; i++) { const p = cyl(mn, .03, .022, .68, WALNUT, Math.sin(i * 2.09 + .5) * .5, .33, Math.cos(i * 2.09 + .5) * .5); p.rotation.set(Math.cos(i * 2.09 + .5) * -.16, 0, Math.sin(i * 2.09 + .5) * .16) }
  box(mn, .78, .03, .52, 0xb9c0cc, 0, .705, -.14, .012, { metalness: .5, roughness: .35 }); const tk = add(mn, new T.PlaneGeometry(.66, .24), M(0x23262d), 0, .722, -.2, 0); tk.rotation.x = -Math.PI / 2;
  const tampa = new Group(); tampa.position.set(0, .71, .12); tampa.rotation.x = .32; mn.add(tampa); box(tampa, .78, .52, .025, 0xb9c0cc, 0, .26, 0, .012, { metalness: .5, roughness: .35 }); { const g = new Group(); g.position.set(0, .27, .015); tampa.add(g);[0, 1, 2].forEach(i => box(g, .05, .05 * (i + 1), .01, BLUE, -.05 + i * .05, -.05 + .025 * (i + 1), 0, .003)) }
  const nt = add(tampa, new T.PlaneGeometry(.72, .45), new T.MeshBasicMaterial({ color: 0xbfd0ff }), 0, .27, -.014, 0); nt.rotation.y = Math.PI; const nl = new T.PointLight(0xa9c0ff, 0, 1.6, 1.5); nl.position.set(0, 1.05, -.25); mn.add(nl);
  xic(mn, .5, .69, .22, 0xffffff); [[0, BLUE], [.06, 0xf4f2ea]].forEach(([y, c], i) => { const b = box(mn, .34, .055, .25, c, -.52, .72 + y, .2, .01); b.rotation.y = .3 - i * .25 });
  const puf = add(sala, new T.SphereGeometry(.44, 32, 20), M(0xf4f2ea, TEC), 1.42, .25, 1.22); puf.scale.set(1, .6, 1);

  /* ---------- boneco ---------- */
  const eu = new Group(); scene.add(eu); const PELE = M(0xa9714b, { roughness: .62 }), CAM = M(0x101114, { roughness: .8 }), CALCA = M(0x282a30, { roughness: .95 }), CALCA2 = M(0x34363e, { roughness: .95 }), CAB = M(0x17110f, { roughness: .9 });
  const qua = new Group(); eu.add(qua); const J = { q: qua }; // J: articulações
  const cap = (p, r, l, m, x, y, z) => add(p, new T.CapsuleGeometry(r, l, 8, 20), m, x, y, z), piv = (p, x, y, z) => { const g = new Group(); g.position.set(x, y, z); p.add(g); return g };
  { const g = add(qua, new T.SphereGeometry(.235, 24, 16), CALCA, 0, 0, 0); g.scale.set(1.05, .66, .84) }
  const to = J.t = piv(qua, 0, .06, 0), pts = [[0, 0], [.185, 0], [.19, .08], [.2, .2], [.232, .34], [.243, .43], [.215, .51], [.12, .565], [0, .575]].map(p => new T.Vector2(...p));
  { const g = add(to, new T.LatheGeometry(new T.SplineCurve(pts.slice(1, 8)).getPoints(28), 36), CAM); g.scale.set(1.06, 1, .72); }
  { const g = add(to, new T.SphereGeometry(.15, 24, 16), CAM, 0, .53, 0); g.scale.set(1.05, .26, .74) }
  cyl(to, .085, .1, .14, PELE, 0, .6, 0); { const g = add(to, new T.TorusGeometry(.098, .017, 8, 28), CAM, 0, .553, 0); g.rotation.x = Math.PI / 2 }
  for (const [k, s] of [['L', 1], ['R', -1]]) { // braços e pernas
    const b = J['s' + k] = piv(to, .262 * s, .475, 0); ball(b, .092, 0x101114, 0, 0, 0, { roughness: .8 }); const mg = add(b, new T.CylinderGeometry(.09, .083, .2, 20), CAM, 0, -.1, 0); cap(b, .062, .2, PELE, 0, -.17, 0);
    const c = J['e' + k] = piv(b, 0, -.31, 0); const an = add(c, new T.CylinderGeometry(.06, .046, .26, 18), PELE, 0, -.13, 0); ball(c, .061, 0xa9714b, 0, 0, 0, { roughness: .62 }); const m = J['m' + k] = piv(c, 0, -.29, 0); const pa = add(m, new T.SphereGeometry(.066, 18, 14), PELE, 0, -.02, 0); pa.scale.set(.8, 1.12, .62); const de = cap(m, .022, .05, PELE, -.045 * s, -.005, .035); de.rotation.set(-.5, 0, -.5 * s); if (k === 'L') { cyl(c, .052, .05, .035, INK, 0, -.235, 0); box(c, .02, .05, .055, 0x2c3340, .052, -.235, 0, .008) }
    const h = J['h' + k] = piv(qua, .138 * s, -.03, 0); const cx = add(h, new T.CylinderGeometry(.135, .155, .5, 24), CALCA, 0, -.22, 0); ball(h, .137, 0x282a30, 0, 0, 0, { roughness: .95 }); const n = J['k' + k] = piv(h, 0, -.47, 0); ball(n, .154, 0x282a30, 0, 0, 0, { roughness: .95 }); add(n, new T.CylinderGeometry(.153, .178, .4, 24), CALCA, 0, -.2, 0); const bar = add(n, new T.TorusGeometry(.158, .03, 10, 28), CALCA, 0, -.395, 0); bar.rotation.x = Math.PI / 2;
    box(h, .06, .23, .22, CALCA2, .155 * s, -.3, 0, .022); box(h, .075, .075, .235, CALCA2, .157 * s, -.2, 0, .02); ball(h, .013, 0x8a8f98, .197 * s, -.21, 0); // bolso lateral com aba
    const fb = box(h, .1, .018, .02, CALCA2, .055 * s, -.045, .132, .006); fb.rotation.z = .75 * s; // bolso da frente
    const te = J['f' + k] = piv(n, 0, -.44, 0); box(te, .17, .1, .34, 0xffffff, 0, -.01, .07, .045); box(te, .18, .04, .36, 0xe9ebef, 0, -.055, .07, .018); box(te, .175, .035, .1, BLUE, 0, .0, .04, .015) }
  // cabeça
  const ca = J.c = piv(to, 0, .665, .01); { const g = add(ca, new T.SphereGeometry(.27, 36, 28), PELE, 0, .21, 0); g.scale.set(.93, 1.06, .95); const q = add(ca, new T.SphereGeometry(.19, 28, 20), PELE, 0, .07, .045); q.scale.set(1, .72, .94) }
  [-1, 1].forEach(s => { const o = add(ca, new T.SphereGeometry(.062, 16, 12), PELE, .252 * s, .17, -.005); o.scale.set(.5, 1, .8) });
  { const g = add(ca, new T.SphereGeometry(.05, 16, 12), PELE, 0, .145, .262); g.scale.set(1.05, .82, .8) }
  const olhos = [-1, 1].map(s => { const g = piv(ca, .095 * s, .215, .237); const br = add(g, new T.SphereGeometry(.043, 18, 14), M(0xffffff, { roughness: .3 }), 0, 0, 0, 0); br.scale.set(1.02, 1, .45); const pu = add(g, new T.SphereGeometry(.026, 16, 12), M(0x2a170e, { roughness: .2 }), -.004 * s, 0, .012, 0); pu.scale.z = .5; add(g, new T.SphereGeometry(.008, 8, 8), new T.MeshBasicMaterial({ color: 0xffffff }), .009, .011, .026, 0); const so = add(ca, new T.CapsuleGeometry(.013, .075, 6, 10), CAB, .098 * s, .302, .24, 0); so.rotation.set(0, .3 * s, Math.PI / 2 - .1 * s); return g });
  { const b = add(ca, new T.TorusGeometry(.062, .011, 8, 24, Math.PI * .8), M(0x6d3029), 0, .085, .214, 0); b.rotation.set(-.12, 0, Math.PI + .314); [-1, 1].forEach(s => { const g = add(ca, new T.CapsuleGeometry(.007, .042, 4, 8), CAB, .028 * s, .101, .243, 0); g.rotation.z = Math.PI / 2 - .22 * s }) }
  // óculos retangulares
  { const o = M(0x3a3d45, { metalness: .7, roughness: .25 }), g = piv(ca, 0, .208, .283); [-1, 1].forEach(s => { const sh = new T.Shape(), w = .082, h = .056, r = .024, ro = (S, w, h) => { S.moveTo(-w + r, -h); S.lineTo(w - r, -h); S.quadraticCurveTo(w, -h, w, -h + r); S.lineTo(w, h - r); S.quadraticCurveTo(w, h, w - r, h); S.lineTo(-w + r, h); S.quadraticCurveTo(-w, h, -w, h - r); S.lineTo(-w, -h + r); S.quadraticCurveTo(-w, -h, -w + r, -h) }; ro(sh, w, h); const fu = new T.Path(); ro(fu, w - .011, h - .011); sh.holes.push(fu); const f = add(g, new T.ExtrudeGeometry(sh, { depth: .012, bevelEnabled: false }), o, .1 * s, 0, 0, 0); f.rotation.y = .16 * s; const ha = box(g, .01, .014, .3, o, .186 * s, .02, -.15, .004); ha.rotation.y = -.2 * s; const v = add(g, new T.PlaneGeometry(.14, .092), new Std({ color: 0xdfeaff, transparent: true, opacity: .16, roughness: .05 }), .1 * s, 0, .006, 0); v.rotation.y = .16 * s }); box(g, .04, .012, .012, o, 0, .015, .008, .004) }
  // cabelo cacheado: base curta dos lados e cachos no topo
  { const b = add(ca, new T.SphereGeometry(.277, 32, 20, 0, Math.PI * 2, 0, Math.PI * .5), CAB, 0, .235, -.028); b.scale.set(.95, 1, .96); const nu = add(ca, new T.SphereGeometry(.262, 28, 18), CAB, 0, .2, -.05); nu.scale.set(.96, .92, .92);
    const cg = new T.TorusGeometry(.036, .021, 8, 14), N = 190, im = new T.InstancedMesh(cg, CAB, N * 2), d = new T.Object3D(); let i = 0; for (let k = 0; k < N * 3 && i < N * 2 - 110; k++) { const y = 1 - k / (N * 3) * 1.35, r = Math.sqrt(Math.max(0, 1 - y * y)), a = k * 2.39996, x = Math.cos(a) * r, z = Math.sin(a) * r; if (y < (z < -.25 ? -.3 : .08) || (z > .4 && y < .62)) continue; const al = .27 + .05 * y + rnd() * .035; d.position.set(x * al * .98, .235 + y * al * 1.02, z * al - .015); d.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); d.scale.setScalar(.85 + rnd() * .5); d.updateMatrix(); im.setMatrixAt(i++, d.matrix) }
    for (let l = 0; l < 4; l++) for (let c = 0; c < 21; c++) { const a = (c - 10 + (l % 2) * .5) * .128, y = .388 + l * .034 + Math.abs(a) * -.022 + (rnd() - .5) * .014, q = Math.sqrt(1 - ((y - .21) / .286) ** 2), e = .034 + l * .006 + rnd() * .012; d.position.set(Math.sin(a) * (.251 * q + e), y, Math.cos(a) * (.256 * q + e)); d.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); d.scale.setScalar(.8 + rnd() * .35); d.updateMatrix(); im.setMatrixAt(i++, d.matrix) } // franja
    im.count = i; im.castShadow = true; ca.add(im) }
  // livro e caneta que ele segura
  const lv = piv(to, 0, .2, .42); { const pg = M(0xfdfaf0); [-1, 1].forEach(s => { const g = piv(lv, 0, 0, 0); g.rotation.z = .22 * s; box(g, .2, .02, .27, BLUE, .1 * s, -.012, 0, .008); box(g, .185, .022, .25, pg, .095 * s, .006, 0, .006); for (let i = 0; i < 6; i++)add(g, new T.PlaneGeometry(.14, .008), M(0x8b93a3), .095 * s, .0185, -.09 + i * .035, 0).rotation.x = -Math.PI / 2 }) } const folha = piv(lv, 0, .02, 0); add(folha, new T.BoxGeometry(.18, .003, .245), M(0xfffdf5), .09, 0, 0);
  const pen = cyl(J.mR, .012, .012, .16, BLUE, 0, -.07, .04); pen.rotation.x = 1.1;

  /* ---------- poses ---------- */
  const base = { y: .98, tx: 0, ty: 0, cx: 0, cy: 0, sLx: .06, sLz: .12, eL: -.18, sRx: .06, sRz: -.12, eR: -.18, hL: 0, hR: 0, hz: .045, kL: 0, kR: 0, mR: 0, mL: 0, lv: 0, pen: 0 };
  const senta = { y: .7, hL: -1.5, hR: -1.5, kL: 1.5, kR: 1.5, hz: .1 };
  const poses = {
    acena: s => ({ ...base, sRz: -2.55 + Math.sin(s * 7) * .1, sRx: -.15, eR: -.55 + Math.sin(s * 7) * .35, cx: -.2, cy: .05, ty: -.05, y: .98 + Math.sin(s * 2) * .006 }),
    pc: s => ({ ...base, ...senta, tx: .1, cx: .02 + Math.sin(s * .9) * .04, cy: Math.sin(s * .5) * .14, sLx: -.62 + Math.sin(s * 11) * .03, eL: -.98 + Math.sin(s * 13) * .05, sRx: -.62 + Math.sin(s * 12 + 1) * .03, eR: -.98 + Math.sin(s * 14 + 2) * .05, sLz: -.03, sRz: .03 }),
    note: s => ({ ...base, ...senta, y: .6, hL: -1.62, hR: -1.62, kL: 1.7, kR: 1.7, hz: .24, tx: .08, cx: .0 + Math.sin(s * .8) * .05, cy: Math.sin(s * .45) * .1, sLx: -.72 + Math.sin(s * 11) * .03, eL: -.7 + Math.sin(s * 13) * .06, sRx: -.72 + Math.sin(s * 12 + 1) * .03, eR: -.7 + Math.sin(s * 14 + 2) * .06, sLz: -.05, sRz: .05 }),
    le: s => ({ ...base, ...senta, y: .75, hL: -1.4, hR: -1.72, kL: 1.3, kR: 1.05, hz: .06, tx: -.1, cx: .36 + Math.sin(s * .6) * .03, cy: Math.sin(s * .8) * .1, sLx: -.62, eL: -1.15, sRx: -.62, eR: -1.15, sLz: -.22, sRz: .22, lv: 1 }),
    quadro: s => ({ ...base, sRx: -2.3 + Math.sin(s * 2.3) * .16, sRz: -.18 + Math.cos(s * 1.7) * .16, eR: -.35 + Math.sin(s * 3.1) * .12, cx: -.12, cy: -.15 + Math.sin(s * .7) * .2, sLx: -.25, eL: -1.3, sLz: .1, pen: 1 }),
    prateleira: s => { const k = .5 + .5 * Math.sin(s * .9); return { ...base, sRx: -1.5 - k * .75, sRz: -.1, eR: -.35, cx: -.1 - k * .22, cy: Math.sin(s * .9) * .2, sLx: -.7, eL: -1.35, sLz: -.1, y: .98 + k * .02 } },
    anda: s => { const a = Math.sin(s * 8), b = Math.cos(s * 8); return { ...base, y: .965 + Math.abs(b) * .035, hL: a * .52, hR: -a * .52, kL: Math.max(0, -b) * .75 + .06, kR: Math.max(0, b) * .75 + .06, sLx: -a * .5, sRx: a * .5, eL: -.45, eR: -.45, tx: .05, ty: a * .06 } }
  };
  const cur = { ...base }, aplica = () => { const p = cur; qua.position.y = p.y; J.t.rotation.set(p.tx, p.ty, 0); J.c.rotation.set(p.cx, p.cy, 0); J.sL.rotation.set(p.sLx, 0, p.sLz); J.sR.rotation.set(p.sRx, 0, p.sRz); J.eL.rotation.x = p.eL; J.eR.rotation.x = p.eR; J.hL.rotation.set(p.hL, 0, p.hz, 'ZXY'); J.hR.rotation.set(p.hR, 0, -p.hz, 'ZXY'); J.kL.rotation.x = p.kL; J.kR.rotation.x = p.kR; J.fL.rotation.x = -(p.hL + p.kL) * .8; J.fR.rotation.x = -(p.hR + p.kR) * .8; lv.visible = p.lv > .5; lv.rotation.x = .75; pen.visible = p.pen > .5 };

  /* ---------- lugares e atos ---------- */
  const V = (x, z) => new T.Vector2(x, z), LUG = { // p: onde fica; s: ponto livre ao lado; r: para onde olha
    acena: { p: V(.55, .55), s: V(.55, .55), r: Math.PI / 4 }, pc: { p: V(-2.02, -.75), s: V(-.95, .2), r: -Math.PI / 2 }, note: { p: V(1.42, 1.22), s: V(.75, .5), r: Math.PI / 4 },
    le: { p: V(2.82, -2.22), s: V(1.95, -1.05), r: -.12 }, quadro: { p: V(.62, -3.12), s: V(.5, -1.9), r: Math.PI - .55 }, prateleira: { p: V(-1.85, -3.0), s: V(-1.2, -1.7), r: Math.PI + .25 } };
  const TELAS = ['codigo', 'documento', 'aula', 'testes'], CAM_ = { // foco da câmera em cada lugar: x, y, z e aproximação
    acena: [-.1, 1.45, -.1, 1], pc: [-2.45, 1.45, -.65, 1.95], note: [1.5, .95, 1.2, 2.2], le: [2.2, 1.15, -2.1, 2.1], quadro: [.3, 1.8, -2.5, 1.95], prateleira: [-1.7, 1.6, -2.6, 1.95] };
  const ATOS = { topo: 'acena', sobre: 'note', bnw: 'pc', namesa: 'pc', porto: 'quadro', codelithx: 'note', formacao: 'le', habilidades: 'prateleira', assistente: 'pc', restaurante: 'pc', 'na-mesa': 'note', contato: 'acena' }; // o que ele faz enquanto cada seção é lida

  /* ---------- telas ---------- */
  const F = (g, z, w = 700) => g.font = `${w} ${z}px Archivo,Arial,sans-serif`, rr = (g, x, y, w, h, c, r = 10) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill() }, tx = (g, s, x, y, c = '#fff', al = 'left') => { g.fillStyle = c; g.textAlign = al; g.fillText(s, x, y) };
  const pt = (a, b) => opt.t ? opt.t(a, b) : a;
  const cod = [[0, 'function resolver(problema) {', '#8fabff'], [1, 'const ideia = pensar(problema)', '#fff'], [1, 'let codigo = escrever(ideia)', '#fff'], [1, 'while (!testar(codigo)) {', '#8fabff'], [2, 'codigo = melhorar(codigo)', '#ffd79a'], [1, '}', '#8fabff'], [1, 'return codigo', '#fff'], [0, '}', '#8fabff']];
  const telas = {
    codigo(g, w, h, s) { rr(g, 0, 0, w, h, '#0e1424', 0); rr(g, 0, 0, w, 44, '#1a2340', 0); ['#ff6b6b', '#ffd166', '#7ddc9a'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(28 + i * 26, 22, 8, 0, 7); g.fill() }); g.font = '600 27px monospace'; let n = s * 34; cod.forEach(([t, l, c], i) => { const k = Math.min(l.length, Math.max(0, n)); n -= l.length; tx(g, '' + (i + 1), 24, 92 + i * 42, '#4a5880'); tx(g, l.slice(0, k), 70 + t * 34, 92 + i * 42, c) }) },
    aula(g, w, h, s) { // videoaula: árvore sendo desenhada e anotações ao lado
      rr(g, 0, 0, w, h, '#121212', 0); rr(g, 24, 24, 486, 320, '#fff', 6); F(g, 30, 800); tx(g, pt('Estruturas de dados', 'Data structures'), 48, 70, '#121212');
      const P = [[267, 122], [167, 206], [367, 206], [112, 292], [222, 292], [312, 292], [422, 292]], N = [8, 4, 12, 2, 6, 10, 14]; g.lineWidth = 5; g.strokeStyle = '#b9c4dd'; P.forEach((p, i) => { if (!i || s < i * .7) return; const a = P[(i - 1) >> 1]; g.beginPath(); g.moveTo(...a); g.lineTo(...p); g.stroke() });
      P.forEach(([x, y], i) => { if (s < i * .7) return; g.fillStyle = i ? '#1f4fd8' : '#121212'; g.beginPath(); g.arc(x, y, 28, 0, 7); g.fill(); F(g, 26); tx(g, N[i], x, y + 9, '#fff', 'center') });
      rr(g, 534, 24, 210, 320, '#1d2436', 6); F(g, 24); tx(g, pt('Anotações', 'Notes'), 554, 62); [170, 140, 160, 110, 150, 90].forEach((v, i) => rr(g, 554, 88 + i * 38, v * Math.max(0, Math.min(1, s - 1 - i * .9)), 12, '#8fabff', 4));
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(30, 372); g.lineTo(30, 404); g.lineTo(56, 388); g.fill(); rr(g, 80, 382, 664, 12, '#3a4257', 6); rr(g, 80, 382, 664 * Math.min(1, .3 + s * .03), 12, '#1f4fd8', 6) }
  };
  telas.testes = (g, w, h, s) => { rr(g, 0, 0, w, h, '#0e1424', 0); g.font = '600 28px monospace'; tx(g, '$ npm test', 30, 52, '#8fabff'); const L = [pt('abre a página', 'opens the page'), pt('salva os dados', 'saves the data'), pt('mostra o erro certo', 'shows the right error'), pt('funciona no celular', 'works on mobile'), pt('responde rápido', 'responds fast')]; L.forEach((l, i) => { const k = s - .5 - i * .75; if (k < 0) return; const ok = k > .5; g.lineWidth = 6; g.strokeStyle = ok ? '#5fd68a' : '#ffd166'; g.beginPath(); if (ok) { g.moveTo(34, 104 + i * 50); g.lineTo(44, 114 + i * 50); g.lineTo(62, 92 + i * 50) } else g.arc(48, 104 + i * 50, 11, s * 8, s * 8 + 4.4); g.stroke(); g.font = '600 27px monospace'; tx(g, l, 84, 113 + i * 50, ok ? '#fff' : '#9fb0d8') }); if (s > 5) { rr(g, 28, 356, 420, 54, '#1c7a45', 8); g.font = '700 27px monospace'; tx(g, pt('5 testes passaram', '5 tests passed'), 48, 392) } };
  telas.documento = (g, w, h, s) => { rr(g, 0, 0, w, h, '#dfe5f2', 0); rr(g, 0, 0, w, 40, '#1f4fd8', 0); F(g, 21, 600); tx(g, pt('Documentação', 'Documentation'), 22, 28); rr(g, 96, 62, 576, 400, '#fff', 4); F(g, 34, 800); tx(g, pt('Como funciona', 'How it works'), 132, 118, '#121212'); F(g, 23, 500); const L = pt(['1. O que precisa ser resolvido.', '2. O que foi feito e por quê.', '3. Como testar.', '4. O que dá para melhorar.'], ['1. What needs solving.', '2. What was done and why.', '3. How to test it.', '4. What could be better.']); let n = s * 24, cx = 132, cy = 166; L.forEach((l, i) => { const k = Math.max(0, Math.min(l.length, n)); n -= l.length; if (k <= 0) return; const q = l.slice(0, k); tx(g, q, 132, 172 + i * 46, '#333b4d'); cx = 136 + g.measureText(q).width; cy = 152 + i * 46 }); if (s % 1 < .55) { g.fillStyle = '#1f4fd8'; g.fillRect(cx, cy, 3, 26) } if (s > 6) [.9, .6, .75].forEach((v, i) => rr(g, 132 + i * 60, 432 - v * 70, 42, v * 70, i % 2 ? '#121212' : '#1f4fd8', 3)) };
  const anota = (g, w, h, k) => { // quadro: o dia de hoje e o que fazer
    const d = new Date(), lg = pt('pt-BR', 'en-US'), dia = d.toLocaleDateString(lg, { weekday: 'long' }); g.lineCap = g.lineJoin = 'round'; F(g, 78, 800); tx(g, dia[0].toUpperCase() + dia.slice(1), 60, 118, '#1f4fd8'); F(g, 40, 600); tx(g, d.toLocaleDateString(lg, { day: 'numeric', month: 'long' }), 62, 176, '#6b7385');
    pt(['Trabalhar', 'Estudar', 'Ler um pouco'], ['Work', 'Study', 'Read a bit']).forEach((l, i) => { const u = Math.max(0, Math.min(1, (k - i * .3) / .3)); if (!u) return; const y = 268 + i * 104; g.lineWidth = 7; g.strokeStyle = '#121212'; g.strokeRect(64, y - 38, 46, 46); F(g, 56, 600); tx(g, l.slice(0, Math.ceil(l.length * u)), 140, y + 6, '#121212'); if (!i && k > 1.1) { g.strokeStyle = '#1f4fd8'; g.lineWidth = 10; g.beginPath(); g.moveTo(72, y - 18); g.lineTo(86, y - 2); g.lineTo(120, y - 48); g.stroke() } }) };
  let telaI = 0, telaT = 0, lousaN = '', lousaT = 0;
  const pintaTela = s => { scr.g.save(); scr.g.scale(4 / 3, 4 / 3); telas[TELAS[telaI]](scr.g, 768, 432, s); scr.g.restore(); scr.needsUpdate = true };
  const pintaLousa = k => { qd.g.fillStyle = '#fbfcfd'; qd.g.fillRect(0, 0, qd.w, qd.h); anota(qd.g, qd.w, qd.h, k); qd.needsUpdate = true };

  /* ---------- movimento ---------- */
  let ato = 'topo', lug = 'acena', andando = false, rota = [], rot = LUG.acena.r, pos = LUG.acena.p.clone(), t = 0, gx = 0, gy = 0, agx = 0, agy = 0, tl = 0;
  const foco = new T.Vector4(...CAM_.acena), ang = (a, b) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d };
  const avisa = () => opt.legenda?.(ato, ATOS[ato], TELAS[telaI]);
  const api = { foco, sm,
    troca() { telaI = (telaI + 1) % TELAS.length; telaT = 0; tl = 0; avisa() }, // próxima tela da TV
    ato(n, ja) { if (!ATOS[n]) return; ato = n; const l = ATOS[n], lo = pt('pt', 'en'); if (ja) telaT = 4; if (lo !== lousaN || (l === 'quadro' && lug !== l)) { lousaN = lo; lousaT = ja || calm || l !== 'quadro' ? 1.29 : 0; pintaLousa(lousaT) } if (l !== lug || ja) { if (ja || calm) { lug = l; andando = false; pos.copy(LUG[l].p); rot = LUG[l].r; Object.assign(cur, poses[l](t)) } else { rota = andando ? [LUG[l].s, LUG[l].p] : [LUG[lug].s, LUG[l].s, LUG[l].p]; lug = l; andando = true } } if (ja) foco.set(...CAM_[l]); avisa() },
    passo(dt) { // avança a cena e desenha
      t += dt; telaT += dt; if (telaT > 8) api.troca(); let P;
      if (andando) { const d = rota[0].clone().sub(pos), m = d.length(), v = 2.5 * dt; if (m <= v) { pos.copy(rota.shift()); if (!rota.length) andando = false } else { pos.add(d.multiplyScalar(v / m)); rot += ang(rot, Math.atan2(d.x, d.y)) * Math.min(1, dt * 9) } P = poses.anda(t) } if (!andando) { rot += ang(rot, LUG[lug].r) * Math.min(1, dt * 7); P = poses[lug](t) }
      const k = Math.min(1, dt * (andando ? 12 : 7)); for (const q in P) cur[q] += (P[q] - cur[q]) * (q === 'lv' || q === 'pen' ? 1 : k); aplica();
      eu.position.set(pos.x, 0, pos.y); eu.rotation.y = rot; const pi = (t % 3.7) < .13 ? .1 : 1; olhos.forEach(o => o.scale.y = pi); folha.rotation.z = Math.max(0, Math.sin(t * .9) - .75) * 4 * Math.PI * .92; fans.forEach((f, i) => f.rotation.z -= dt * 5);
      const noPc = lug === 'pc'; if (noPc) cadeira(-2.02, -.75, -Math.PI / 2); else cadeira(-1.85, -.75, -Math.PI / 2 + .5); nl.intensity += ((lug === 'note' && !andando ? 1.6 : .3) - nl.intensity) * Math.min(1, dt * 4);
      if ((tl -= dt) <= 0) { tl = .08; pintaTela(telaT); if (lousaT < 1.3) { if (lug !== 'quadro' || !andando) lousaT += .08 * .45; pintaLousa(Math.max(0, lousaT)) } }
      const f = CAM_[ATOS[ato]], e = 1 - Math.exp(-dt * 2.6); foco.x += (f[0] - foco.x) * e; foco.y += (f[1] - foco.y) * e; foco.z += (f[2] - foco.z) * e; foco.w += (f[3] - foco.w) * e; agx += (gx - agx) * e * 1.6; agy += (gy - agy) * e * 1.6;
      const asp = cam.aspect, D = 27.5 / foco.w * Math.max(1, 1.12 / asp), az = Math.PI / 4 + agx * .5, el = .56 + agy * .22; cam.position.set(foco.x + Math.sin(az) * Math.cos(el) * D, foco.y + Math.sin(el) * D, foco.z + Math.cos(az) * Math.cos(el) * D); cam.lookAt(foco.x, foco.y, foco.z); R.render(scene, cam) },
    tam() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix() },
    gira(x, y) { gx = Math.max(-1, Math.min(1, x)); gy = Math.max(-1, Math.min(1, y)) }, get giro() { return [gx, gy] },
    liga() { if (vivo) return; vivo = true; ult = performance.now(); requestAnimationFrame(laco) }, desliga() { vivo = false }
  };
  let vivo = false, ult = 0; const laco = n => { if (!vivo) return; const dt = Math.min(.05, (n - ult) / 1000); ult = n; if (!document.hidden) api.passo(dt); requestAnimationFrame(laco) };
  /* arrastar gira a sala */
  let p0 = null; const raio = new T.Raycaster(), naTV = e => { const b = canvas.getBoundingClientRect(); raio.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); return raio.intersectObject(sm).length > 0 };
  canvas.onpointerdown = e => { p0 = [e.clientX, e.clientY, gx, gy]; canvas.setPointerCapture(e.pointerId) };
  canvas.onpointermove = e => { if (p0) api.gira(p0[2] - (e.clientX - p0[0]) / 260, p0[3] + (e.clientY - p0[1]) / 260); else canvas.style.cursor = naTV(e) ? 'pointer' : '' };
  canvas.onpointerup = e => { if (p0 && Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) < 6 && naTV(e)) api.troca(); p0 = null }; canvas.onpointercancel = () => p0 = null;
  new ResizeObserver(() => { api.tam(); if (canvas.clientWidth) api.passo(0) }).observe(canvas); api.tam(); api.ato('topo', true); return api;
};
