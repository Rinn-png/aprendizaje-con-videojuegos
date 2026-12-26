/* =========================================================
   comun.js · código compartido por las 4 páginas
   - Tema claro/oscuro sincronizado con Bootstrap
   - Perfil del jugador: XP, niveles e insignias (localStorage)
   - Avisos (toasts de Bootstrap), sonido 8 bits y confeti
   - Utilidades: íconos, fetch con límite de tiempo, Wikipedia
   ========================================================= */
window.APV = (() => {
  const D = window.DATOS;
  const raiz = document.documentElement;

  /* ---------- Tema: respeta el del sistema o el del visor ---------- */
  const mqOscuro = window.matchMedia("(prefers-color-scheme: dark)");
  const aplicarTema = () => {
    const t = raiz.dataset.theme || (mqOscuro.matches ? "dark" : "light");
    if (raiz.getAttribute("data-bs-theme") !== t) raiz.setAttribute("data-bs-theme", t);
  };
  aplicarTema();
  new MutationObserver(aplicarTema).observe(raiz, { attributes: true, attributeFilter: ["data-theme"] });
  mqOscuro.addEventListener?.("change", aplicarTema);

  /* ---------- Utilidades ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const mezclar = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const hoy = () => { const d = new Date(); return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`; };
  const sinMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  async function pedirJSON(url, ms = 8000) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), ms);
    try {
      const r = await fetch(url, { signal: ctl.signal });
      if (!r.ok) throw new Error("HTTP " + r.status);
      return await r.json();
    } finally { clearTimeout(t); }
  }

  /* ---------- Íconos de trazo (24×24) ---------- */
  const ICO = {
    cubo: '<path d="M12 2.5 3.5 7v10l8.5 4.5 8.5-4.5V7z"/><path d="M3.5 7 12 11.5 20.5 7M12 11.5v10"/>',
    letras: '<path d="M3 4h18v12H10l-5 4v-4H3z"/><path d="M8.5 13 12 6.5l3.5 6.5M9.8 10.8h4.4"/>',
    pregunta: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9.5 9.2a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.7v.7"/><path d="M12 16.6v.6"/>',
    codigo: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
    cohete: '<path d="M12 2c3 2.5 4.5 6 4.5 10l-2 4h-5l-2-4C7.5 8 9 4.5 12 2z"/><circle cx="12" cy="9" r="1.8"/><path d="M7.5 12 5 15.5l2.8.8M16.5 12l2.5 3.5-2.8.8M10 19l2 3 2-3"/>',
    portal: '<ellipse cx="8" cy="12" rx="4" ry="8.5"/><ellipse cx="17" cy="12" rx="3.5" ry="6.5"/><path d="M12 12h1.5"/>',
    piramide: '<path d="M2 20h20L12 4z"/><path d="M12 4l3 16M6.5 14h9"/>',
    castillo: '<path d="M4 21V8h3v3h3V8h4v3h3V8h3v13z"/><path d="M10 21v-5h4v5"/>',
    ciudad: '<path d="M3 21V10h5v11M8 21V4h7v17M15 21v-8h6v8M2 21h20M10.5 7h2M10.5 10h2M10.5 13h2"/>',
    globo: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    molecula: '<circle cx="6" cy="7" r="2.5"/><circle cx="18" cy="7" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M7.4 9.2l3.4 6.6M16.6 9.2l-3.4 6.6M8.5 7h7"/>',
    avion: '<path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/>',
    estrella: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    flama: '<path d="M12 22c4 0 7-2.8 7-6.8 0-4.5-3.5-6.5-4.5-10.2-2.5 2-3 4.5-2.5 6.5-1.5-.8-2.5-2.3-2.5-4C6.5 9.5 5 12.5 5 15.2 5 19.2 8 22 12 22z"/>',
    corona: '<path d="M3 18h18l-1.5-10-4.5 4L12 5l-3 7-4.5-4z"/><path d="M4 21h16"/>',
    rayo: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    libro: '<path d="M3 5h6a3 3 0 0 1 3 3v12a2.5 2.5 0 0 0-2.5-2.5H3zM21 5h-6a3 3 0 0 0-3 3v12a2.5 2.5 0 0 1 2.5-2.5H21z"/>',
    enchufe: '<path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0zM12 17v5"/>',
    estante: '<path d="M4 3h4v18H4zM9 3h4v18H9zM14.5 4.5l3.8-1 3.2 16.5-3.8 1z"/>',
    chispa: '<path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8zM19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9z"/>',
    trofeo: '<path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3v2a4 4 0 0 0 4 4M17 5h4v2a4 4 0 0 1-4 4M12 14v4M9 18h6v3H9z"/>',
    etiqueta: '<path d="M3 3h8l10 10-8 8L3 11z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    calendario: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 15l2.5 2.5L16 13"/>',
    brujula: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5z"/>',
    corazon: '<path d="M12 20s-7.5-4.6-9.3-9.2C1.4 7.6 3.4 4.5 6.6 4.5c2 0 3.6 1.2 5.4 3.2 1.8-2 3.4-3.2 5.4-3.2 3.2 0 5.2 3.1 3.9 6.3C19.5 15.4 12 20 12 20z"/>',
    mando: '<path d="M7 7h10a5 5 0 0 1 5 5v2.5a3.5 3.5 0 0 1-6.3 2.1L14.5 15h-5l-1.2 1.6A3.5 3.5 0 0 1 2 14.5V12a5 5 0 0 1 5-5z"/><path d="M7 10v4M5 12h4M15.5 11h.01M18 13h.01"/>',
    lupa: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    copiar: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  };
  const ico = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[n] || ""}</svg>`;

  /* ---------- Perfil del jugador ---------- */
  const CLAVE = "apv-perfil-v1";
  const nuevoPerfil = () => ({ xp: 0, ins: [], top: [], vistas: [], abiertos: [], sonido: true, nombre: "", fav: [], diaria: { f: "", ok: false }, clasif: {}, paginas: [], dif: "normal", stats: { partidas: 0, resp: 0, ok: 0, racha: 0 } });
  const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE) || "null"); } catch (e) { return null; } };
  let perfil = Object.assign(nuevoPerfil(), leer() || {});
  perfil.stats = Object.assign(nuevoPerfil().stats, perfil.stats || {});
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(perfil)); } catch (e) { /* sin almacenamiento: el progreso dura mientras la página esté abierta */ } };
  const avisarCambio = () => document.dispatchEvent(new CustomEvent("apv:perfil"));

  /* ---------- Sonido 8 bits ---------- */
  let audio = null;
  function sonar(tipo) {
    if (!perfil.sonido) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume();
      const sec = { bien: [[660, .07], [990, .12]], mal: [[196, .22]], nivel: [[523, .09], [659, .09], [784, .09], [1047, .22]], clic: [[520, .04]], fin: [[784, .1], [988, .1], [1319, .22]], logro: [[880, .08], [1175, .16]] }[tipo] || [];
      let t = audio.currentTime;
      for (const [f, d] of sec) {
        const o = audio.createOscillator(), g = audio.createGain();
        o.type = "square"; o.frequency.value = f;
        g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.0008, t + d);
        o.connect(g).connect(audio.destination); o.start(t); o.stop(t + d + .02); t += d;
      }
    } catch (e) { /* audio no disponible */ }
  }

  /* ---------- Avisos con el componente Toast de Bootstrap ---------- */
  function aviso(texto, icono = "estrella") {
    const caja = $("#toasts");
    if (!caja) return;
    const el = document.createElement("div");
    el.className = "toast toast-xp";
    el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite"); el.setAttribute("aria-atomic", "true");
    el.innerHTML = `<div class="d-flex align-items-center gap-2 px-3 py-2">${ico(icono)}<span></span></div>`;
    el.querySelector("span").textContent = texto;
    caja.appendChild(el);
    if (window.bootstrap && bootstrap.Toast) {
      el.addEventListener("hidden.bs.toast", () => el.remove());
      bootstrap.Toast.getOrCreateInstance(el, { delay: 3200 }).show();
    } else { el.classList.add("show"); setTimeout(() => el.remove(), 3200); }
    while (caja.children.length > 3) caja.firstElementChild.remove();
  }

  /* ---------- Confeti pixelado ---------- */
  function confeti() {
    if (sinMovimiento()) return;
    const c = document.createElement("canvas");
    c.className = "confeti"; c.width = innerWidth; c.height = innerHeight;
    document.body.appendChild(c);
    const ctx = c.getContext("2d");
    const colores = ["#fcbc3c", "#e0301e", "#2563d9", "#3fb24a", "#ffffff", "#f6a821"];
    const piezas = Array.from({ length: 140 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * .5, v: 2 + Math.random() * 4, d: (Math.random() - .5) * 2, t: 6 + Math.floor(Math.random() * 3) * 3, col: colores[Math.floor(Math.random() * colores.length)] }));
    const inicio = performance.now();
    (function cuadro(ahora) {
      ctx.clearRect(0, 0, c.width, c.height);
      for (const p of piezas) { p.y += p.v; p.x += p.d; ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.t, p.t); }
      if (ahora - inicio < 2600) requestAnimationFrame(cuadro); else c.remove();
    })(inicio);
  }

  /* ---------- XP, niveles e insignias ---------- */
  const nivelDe = (xp) => { let i = 0; D.niveles.forEach((n, k) => { if (xp >= n.xp) i = k; }); return i; };
  function ganarXP(n) {
    const antes = nivelDe(perfil.xp);
    perfil.xp += n;
    const despues = nivelDe(perfil.xp);
    guardar(); pintarHUD(); avisarCambio();
    if (despues > antes) {
      aviso(`¡Subiste a nivel ${despues + 1}: ${D.niveles[despues].n}!`, "trofeo");
      sonar("nivel"); confeti();
      if (despues === D.niveles.length - 1) logro("leyenda");
    }
  }
  function logro(id) {
    if (perfil.ins.includes(id)) return false;
    const b = D.insignias.find((x) => x.id === id);
    if (!b) return false;
    perfil.ins.push(id); guardar(); avisarCambio();
    aviso(`Insignia desbloqueada: ${b.n}`, b.ico); sonar("logro");
    return true;
  }
  function infoNivel() {
    const i = nivelDe(perfil.xp), n = D.niveles[i], sig = D.niveles[i + 1];
    return { i, n, sig, pct: sig ? Math.round(((perfil.xp - n.xp) / (sig.xp - n.xp)) * 100) : 100 };
  }
  function pintarHUD() {
    const { i, pct } = infoNivel();
    const nv = $("#hud-nv"); if (!nv) return;
    nv.textContent = `Nv ${i + 1}`;
    $("#hud-xp").style.width = pct + "%";
    $("#hud-pts").textContent = `${perfil.xp} XP`;
    $(".hud").setAttribute("aria-label", `Nivel ${i + 1}, ${perfil.xp} puntos de experiencia`);
  }
  // Panel de insignias reutilizable
  const htmlInsignias = () => D.insignias.map((b) => {
    const ok = perfil.ins.includes(b.id);
    return `<li class="insignia${ok ? "" : " bloq"}" title="${esc(b.d)}">${ico(b.ico)}${esc(b.n)}<span class="visually-hidden">: ${ok ? "desbloqueada" : "bloqueada"}. ${esc(b.d)}</span></li>`;
  }).join("");
  function pintarNivel(raizEl) {
    const { i, n, sig, pct } = infoNivel();
    const q = (s) => raizEl.querySelector(s);
    q("[data-nv-num]").textContent = i + 1;
    q("[data-nv-nombre]").textContent = n.n;
    q("[data-nv-xp]").textContent = sig ? `${perfil.xp} XP · faltan ${sig.xp - perfil.xp} para ${sig.n}` : `${perfil.xp} XP · nivel máximo`;
    q("[data-nv-barra]").style.width = pct + "%";
    const cuenta = q("[data-ins-cuenta]"); if (cuenta) cuenta.textContent = `${perfil.ins.length} de ${D.insignias.length}`;
    const ul = q("[data-insignias]"); if (ul) ul.innerHTML = htmlInsignias();
  }

  /* ---------- Lectura de secciones (+10 XP) ---------- */
  const SECCIONES_INV = ["conceptos", "contexto", "evidencia", "institucion", "casos", "conclusiones"];
  const NOMBRES = { conceptos: "Conceptos", contexto: "México", evidencia: "Evidencia", institucion: "Institución", casos: "Casos", conclusiones: "Conclusiones", fuentes: "Fuentes" };
  const obsLectura = new IntersectionObserver((ents) => {
    for (const e of ents) {
      if (!e.isIntersecting) continue;
      const id = e.target.dataset.xp;
      if (perfil.vistas.includes(id)) continue;
      perfil.vistas.push(id);
      ganarXP(10);
      aviso(`+10 XP · Leíste «${NOMBRES[id] || id}»`, "libro");
      if (SECCIONES_INV.every((s) => perfil.vistas.includes(s))) logro("investigador");
    }
  }, { threshold: .3 });

  /* ---------- Wikipedia ---------- */
  const urlWiki = (titulo) => "https://es.wikipedia.org/wiki/" + encodeURIComponent(titulo.replace(/ /g, "_"));
  function recortar(t, max = 330) { if (t.length <= max) return t; const c = t.slice(0, max); const p = c.lastIndexOf(". "); return p > 120 ? c.slice(0, p + 1) : c.replace(/\s+\S*$/, "") + "…"; }
  async function resumenWiki(titulo, max) {
    const d = await pedirJSON("https://es.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(titulo.replace(/ /g, "_")), 7000);
    if (!d || d.type === "disambiguation" || !d.extract) throw new Error("Sin resumen");
    return { texto: recortar(d.extract, max), url: (d.content_urls && d.content_urls.desktop && d.content_urls.desktop.page) || urlWiki(titulo) };
  }

  /* ---------- Arranque común ---------- */
  function iniciarComun() {
    pintarHUD();
    $$("[data-ico]").forEach((el) => { el.innerHTML = ico(el.dataset.ico); });
    const pagina = document.body.dataset.pagina;
    if (pagina && !perfil.paginas.includes(pagina)) {
      perfil.paginas.push(pagina); guardar();
      if (["inicio", "investigacion", "juega", "catalogo"].every((p) => perfil.paginas.includes(p))) logro("turista");
    }
    $$("[data-xp]").forEach((s) => obsLectura.observe(s));
    const anio = $("#anio"); if (anio) anio.textContent = new Date().getFullYear();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciarComun); else iniciarComun();

  return {
    D, $, $$, esc, mezclar, hoy, pedirJSON, ico, sonar, aviso, confeti, ganarXP, logro, nivelDe, infoNivel, pintarNivel, htmlInsignias,
    guardar, SECCIONES_INV, urlWiki, recortar, resumenWiki,
    get perfil() { return perfil; },
    reiniciar() { perfil = nuevoPerfil(); guardar(); pintarHUD(); avisarCambio(); },
  };
})();
