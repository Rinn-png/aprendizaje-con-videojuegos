/* investigacion.js · ScrollSpy, avance de lectura, gráfica de evidencia,
   actividad de clasificación, carrusel de casos y fuentes */
(() => {
  const A = window.APV, D = A.D, $ = A.$, $$ = A.$$, esc = A.esc;

  /* ---------- Evidencia: tamaños del efecto ---------- */
  const EFECTOS = [
    { m: "Juegos digitales vs. sin juego: aprendizaje", e: "Clark et al. (2016)", v: .33, l: "g" },
    { m: "Diseño de juego mejorado vs. diseño estándar", e: "Clark et al. (2016)", v: .34, l: "g" },
    { m: "Juegos serios vs. instrucción convencional: aprendizaje", e: "Wouters et al. (2013)", v: .29, l: "d" },
    { m: "Retención de lo aprendido", e: "Wouters et al. (2013)", v: .36, l: "d" },
    { m: "Motivación: diferencia no significativa", e: "Wouters et al. (2013)", v: .26, l: "d", ns: true },
  ];
  const MAX = .6, pos = (v) => (v / MAX) * 100;
  function pintarBarras() {
    const caja = $("#barras");
    caja.innerHTML = EFECTOS.map((f) => `
      <div class="fila" role="listitem">
        <div class="fila-cab"><b>${esc(f.m)}</b><span>${esc(f.e)}</span></div>
        <div class="pista"><i style="left:${pos(.2)}%"></i><i style="left:${pos(.5)}%"></i>
          <div class="relleno${f.ns ? " ns" : ""}" data-w="${pos(f.v)}">${f.l} = ${f.v.toFixed(2)}</div></div>
      </div>`).join("") +
      `<div class="escala" aria-hidden="true"><span style="left:0;transform:none">0</span><span style="left:${pos(.2)}%">0.2 pequeño</span><span style="left:${pos(.5)}%">0.5 mediano</span></div>`;
    const llenar = () => $$(".relleno", caja).forEach((r) => { r.style.width = r.dataset.w + "%"; });
    const obs = new IntersectionObserver((ents) => { if (ents.some((e) => e.isIntersecting)) { llenar(); obs.disconnect(); } }, { threshold: .2 });
    obs.observe(caja);
    setTimeout(llenar, 2500); // por si el observador no llega a dispararse
  }

  /* ---------- Actividad: clasificar ejemplos ---------- */
  const TIPOS = { gam: "Gamificación", abj: "Basado en juegos", serio: "Juego serio" };
  function pintarClasif() {
    const r = A.perfil.clasif || {};
    $("#clasif-lista").innerHTML = D.clasificar.map((x, i) => `
      <div class="col-md-6 col-xl-4"><div class="ejemplo" data-i="${i}">
        <p></p>
        <div class="btns" role="group" aria-label="Elige una categoría">${Object.entries(TIPOS).map(([k, n]) => `<button type="button" data-t="${k}">${n}</button>`).join("")}</div>
        <p class="exp" hidden></p>
      </div></div>`).join("");
    $$(".ejemplo", $("#clasif-lista")).forEach((el) => {
      const i = Number(el.dataset.i);
      el.querySelector("p").textContent = D.clasificar[i].t;
      if (r[i]) mostrarRespuesta(el, r[i]);
    });
    marcador();
  }
  function mostrarRespuesta(el, elegido) {
    const x = D.clasificar[Number(el.dataset.i)], ok = elegido === x.r;
    $$("button", el).forEach((b) => {
      b.disabled = true;
      if (b.dataset.t === x.r) b.classList.add("bien");
      else if (b.dataset.t === elegido) b.classList.add("mal");
    });
    const exp = el.querySelector(".exp");
    exp.hidden = false;
    exp.textContent = (ok ? "Correcto. " : `Es ${TIPOS[x.r].toLowerCase()}. `) + x.e;
  }
  function marcador() {
    const r = A.perfil.clasif || {}, hechas = Object.keys(r).length;
    const bien = Object.entries(r).filter(([i, t]) => D.clasificar[i].r === t).length;
    $("#clasif-marcador").textContent = hechas ? `${hechas} de ${D.clasificar.length} · ${bien} correctas` : `0 de ${D.clasificar.length}`;
    return { hechas, bien };
  }

  /* ---------- Casos (carrusel nativo) ---------- */
  const ETQ = { tec: "Tec de Monterrey", ife: "Proyecto IFE", mundo: "Internacional" };
  let filtro = "todos";
  function pintarCasos() {
    $("#carrusel").innerHTML = D.casos.filter((c) => filtro === "todos" || c.g === filtro).map((c) => `
      <article class="caso">
        <span class="etq ${c.g}">${ETQ[c.g]}</span>
        <span class="lugar">${esc(c.lugar)}</span>
        <span class="res">${esc(c.res)}</span>
        <p class="res-txt">${esc(c.resTxt)}</p>
        <h3>${esc(c.quien)}</h3>
        <p class="mat">${esc(c.materia)}</p>
        <p class="que">${esc(c.que)}</p>
        <span class="f">Fuente: ${esc(c.f)}</span>
      </article>`).join("");
    $("#carrusel").scrollTo({ left: 0 });
  }
  function mover(dir) {
    const car = $("#carrusel"), t = car.querySelector(".caso");
    if (t) car.scrollBy({ left: dir * (t.getBoundingClientRect().width + 18), behavior: "smooth" });
  }

  /* ---------- Subnavegación: secciones leídas y avance ---------- */
  function marcarLeidas() {
    $$("#subnav .nav-link").forEach((a) => a.classList.toggle("leida", A.perfil.vistas.includes(a.dataset.sec)));
  }
  function avanceLectura() {
    const max = document.documentElement.scrollHeight - innerHeight;
    $("#avance-lectura").style.width = (max > 0 ? Math.min(100, (scrollY / max) * 100) : 0) + "%";
  }

  /* ---------- Fuentes ---------- */
  function pintarFuentes() {
    const ol = $("#refs");
    D.fuentes.forEach((f) => {
      const li = document.createElement("li");
      const m = f.match(/https?:\/\/\S+$/);
      if (m) {
        li.append(f.slice(0, m.index));
        const a = document.createElement("a");
        a.href = m[0]; a.textContent = m[0]; a.target = "_blank"; a.rel = "noopener";
        li.append(a);
      } else li.textContent = f;
      ol.appendChild(li);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    pintarBarras(); pintarClasif(); pintarCasos(); pintarFuentes(); marcarLeidas(); avanceLectura();

    $("#clasif-lista").addEventListener("click", (e) => {
      const b = e.target.closest("button[data-t]"); if (!b || b.disabled) return;
      const el = b.closest(".ejemplo"), i = el.dataset.i, p = A.perfil;
      p.clasif = p.clasif || {};
      p.clasif[i] = b.dataset.t; A.guardar();
      mostrarRespuesta(el, b.dataset.t);
      A.sonar(b.dataset.t === D.clasificar[i].r ? "bien" : "mal");
      const { hechas, bien } = marcador();
      if (hechas === D.clasificar.length) {
        A.aviso(`Actividad completa: ${bien} de ${hechas} correctas`, "etiqueta");
        if (A.logro("clasificador")) A.ganarXP(30);
        if (bien === hechas) A.confeti();
      }
    });
    $("#clasif-reiniciar").addEventListener("click", () => { A.perfil.clasif = {}; A.guardar(); pintarClasif(); });

    $("#filtros-casos").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      filtro = b.dataset.g;
      $$("#filtros-casos button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      pintarCasos();
    });
    $("#car-prev").addEventListener("click", () => mover(-1));
    $("#car-next").addEventListener("click", () => mover(1));
    $("#carrusel").addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); mover(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); mover(-1); }
    });

    $("#copiar-refs").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(D.fuentes.join("\n\n")); A.aviso("Referencias copiadas en formato APA", "copiar"); }
      catch (err) { A.aviso("No se pudo copiar; selecciona el texto de la lista", "copiar"); }
    });

    addEventListener("scroll", avanceLectura, { passive: true });
    addEventListener("resize", avanceLectura);
    document.addEventListener("apv:perfil", marcarLeidas);
    // Mantener visible el enlace activo de la subnavegación en pantallas angostas
    addEventListener("activate.bs.scrollspy", (e) => {
      const nav = $("#subnav"), a = e.relatedTarget;
      if (a && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.clientWidth / 2, behavior: "smooth" });
    });
  });
})();
