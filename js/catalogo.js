/* catalogo.js · filtros, orden, favoritos, fichas en ventana modal
   y resúmenes en vivo con la API de Wikipedia */
(() => {
  const A = window.APV, D = A.D, $ = A.$, $$ = A.$$, esc = A.esc;
  let area = "Todas", wikiOk = null, actual = null;
  const vivos = {}; // id -> { texto, url }

  const AREAS = ["Todas", ...new Set(D.juegos.map((j) => j.area))];
  function pintarAreas() {
    $("#cat-areas").innerHTML = AREAS.map((a) => `<button type="button" data-area="${esc(a)}" aria-pressed="${a === area}">${esc(a)}</button>`).join("");
  }
  const esFav = (id) => A.perfil.fav.includes(id);
  const corazon = () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7.5-4.6-9.3-9.2C1.4 7.6 3.4 4.5 6.6 4.5c2 0 3.6 1.2 5.4 3.2 1.8-2 3.4-3.2 5.4-3.2 3.2 0 5.2 3.1 3.9 6.3C19.5 15.4 12 20 12 20z"/></svg>';
  const textoOrigen = (v) => v ? "Resumen en vivo de Wikipedia (CC BY-SA 4.0)" : wikiOk === null ? "Buscando resumen en Wikipedia…" : "Descripción incluida en el sitio";

  function lista() {
    const q = $("#cat-buscar").value.trim().toLowerCase(), soloFav = $("#cat-fav").checked, orden = $("#cat-orden").value;
    const r = D.juegos.filter((j) => (area === "Todas" || j.area === area) && (!soloFav || esFav(j.id)) &&
      (!q || [j.t, j.area, j.mec, j.d, j.nivel].join(" ").toLowerCase().includes(q)));
    const cmp = (a, b) => a.t.localeCompare(b.t, "es");
    r.sort(orden === "za" ? (a, b) => -cmp(a, b) : orden === "area" ? (a, b) => a.area.localeCompare(b.area, "es") || cmp(a, b) : cmp);
    return r;
  }
  function pintar() {
    const r = lista();
    $("#cat").innerHTML = r.map((j) => {
      const v = vivos[j.id];
      return `<div class="col"><article class="juego" data-id="${j.id}">
        <div class="portada" style="background-color:${j.col}">${A.ico(j.ico)}<span class="area">${esc(j.area)}</span>
          <button class="fav" type="button" data-fav="${j.id}" aria-pressed="${esFav(j.id)}" aria-label="Favorito: ${esc(j.t)}">${corazon()}</button></div>
        <div class="juego-c">
          <h3>${esc(j.t)}</h3>
          <div class="meta"><span>${esc(j.nivel)}</span><span>${esc(j.mec)}</span></div>
          <p class="desc${v ? " vivo" : ""}">${esc(v ? v.texto : j.d)}</p>
          <p class="orig">${textoOrigen(v)}</p>
          <div class="acc"><button class="btn btn-juego-claro btn-chico" type="button" data-ficha="${j.id}">Ver ficha</button></div>
        </div></article></div>`;
    }).join("");
    $("#cat-vacio").hidden = r.length > 0;
    $("#cat-conteo").textContent = `Mostrando ${r.length} de ${D.juegos.length} juegos${$("#cat-fav").checked ? " favoritos" : ""}`;
  }

  /* ---------- Favoritos ---------- */
  function alternarFav(id) {
    const p = A.perfil;
    p.fav = esFav(id) ? p.fav.filter((x) => x !== id) : [...p.fav, id];
    A.guardar(); A.sonar("clic");
    $$(`[data-fav="${id}"]`).forEach((b) => b.setAttribute("aria-pressed", esFav(id)));
    if (actual === id) pintarBotonFicha();
    if ($("#cat-fav").checked) pintar();
    else $("#cat-conteo").textContent = `Mostrando ${lista().length} de ${D.juegos.length} juegos`;
  }

  /* ---------- Ficha en ventana modal ---------- */
  function pintarBotonFicha() {
    const b = $("#ficha-fav"), f = esFav(actual);
    b.setAttribute("aria-pressed", f);
    b.textContent = f ? "Quitar de favoritos" : "Agregar a favoritos";
  }
  async function abrirFicha(id) {
    const j = D.juegos.find((x) => x.id === id); if (!j) return;
    actual = id;
    $("#ficha-titulo").textContent = j.t;
    const port = $("#ficha-port"); port.style.backgroundColor = j.col; port.innerHTML = A.ico(j.ico);
    $("#ficha-area").textContent = j.area; $("#ficha-nivel").textContent = j.nivel; $("#ficha-mec").textContent = j.mec;
    $("#ficha-desc").textContent = j.d; $("#ficha-clase").textContent = j.clase || "";
    $("#ficha-wiki").href = vivos[id] ? vivos[id].url : A.urlWiki(j.wiki[0]);
    pintarBotonFicha();
    const vivo = $("#ficha-vivo");
    if (window.bootstrap) bootstrap.Modal.getOrCreateInstance($("#ficha")).show();
    // Experiencia por explorar
    const p = A.perfil;
    if (!p.abiertos.includes(id)) {
      p.abiertos.push(id); A.guardar(); A.ganarXP(15);
      A.aviso("+15 XP · Exploraste un juego del catálogo", "estante");
      if (p.abiertos.length >= 3) A.logro("bibliotecario");
    }
    if (vivos[id]) { vivo.textContent = vivos[id].texto; return; }
    vivo.innerHTML = '<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Consultando Wikipedia…';
    const r = await resumenDe(j);
    if (actual !== id) return;
    if (r) { vivo.textContent = r.texto; $("#ficha-wiki").href = r.url; }
    else vivo.textContent = "No hubo conexión con Wikipedia desde aquí. En la versión publicada en Claude las conexiones externas están bloqueadas; abre el sitio descargado con internet para ver el resumen en vivo.";
  }
  async function resumenDe(j) {
    if (vivos[j.id]) return vivos[j.id];
    for (const t of j.wiki) {
      try { vivos[j.id] = await A.resumenWiki(t); return vivos[j.id]; } catch (e) { /* probar el siguiente título */ }
    }
    return null;
  }

  /* ---------- Estado de la API y resúmenes en vivo ---------- */
  function marcarApi(ok) {
    wikiOk = ok;
    const el = $("#api-wiki");
    el.className = "api " + (ok ? "ok" : "off");
    el.lastChild.textContent = `Wikipedia API: ${ok ? "en línea" : "sin conexión, se muestran los datos incluidos"}`;
  }
  async function cargarResumenes() {
    try { await A.resumenWiki("Duolingo"); marcarApi(true); }
    catch (e) { marcarApi(false); pintar(); return; }
    const cola = [...D.juegos];
    const trabajador = async () => { while (cola.length) await resumenDe(cola.shift()); };
    await Promise.all([trabajador(), trabajador(), trabajador()]);
    pintar();
  }

  /* ---------- Buscador de Wikipedia ---------- */
  const textoPlano = (html) => new DOMParser().parseFromString(String(html), "text/html").body.textContent || "";
  async function buscarWiki(q) {
    const caja = $("#wiki-res");
    caja.innerHTML = '<p class="aviso"><span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Buscando en Wikipedia…</p>';
    try {
      const r = await A.pedirJSON(`https://es.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q + " videojuego")}&srlimit=6&format=json&origin=*`, 8000);
      marcarApi(true);
      const res = (r.query && r.query.search) || [];
      if (!res.length) { caja.innerHTML = '<p class="aviso">No hubo resultados. Prueba con otro nombre.</p>'; return; }
      caja.innerHTML = res.map(() => `<div class="wres"><h4></h4><p></p><div class="d-flex flex-wrap gap-2"><a class="btn btn-juego-claro btn-chico" target="_blank" rel="noopener">Abrir en Wikipedia</a><button type="button" class="btn btn-juego-claro btn-chico" data-resumen>Ver resumen</button></div></div>`).join("");
      $$(".wres", caja).forEach((el, i) => {
        el.querySelector("h4").textContent = res[i].title;
        el.querySelector("p").textContent = textoPlano(res[i].snippet) + "…";
        el.querySelector("a").href = A.urlWiki(res[i].title);
        el.querySelector("[data-resumen]").dataset.titulo = res[i].title;
      });
    } catch (e) {
      marcarApi(false);
      const locales = D.juegos.filter((j) => (j.t + " " + j.area + " " + j.mec).toLowerCase().includes(q.toLowerCase()));
      caja.innerHTML = '<p class="aviso">La búsqueda en vivo no está disponible aquí. En la versión publicada en Claude las conexiones a sitios externos están bloqueadas; abre el index.html de la carpeta descargada con internet para buscar en Wikipedia.</p>' +
        (locales.length ? `<p class="aviso">En el catálogo del sitio: ${locales.map((j) => esc(j.t)).join(", ")}.</p>` : "");
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    pintarAreas(); pintar(); cargarResumenes();
    $("#cat-buscar").addEventListener("input", pintar);
    $("#cat-orden").addEventListener("change", pintar);
    $("#cat-fav").addEventListener("change", pintar);
    $("#cat-areas").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      area = b.dataset.area; pintarAreas(); pintar();
    });
    $("#cat").addEventListener("click", (e) => {
      const f = e.target.closest("[data-fav]"); if (f) return alternarFav(f.dataset.fav);
      const b = e.target.closest("[data-ficha]"); if (b) abrirFicha(b.dataset.ficha);
    });
    $("#ficha-fav").addEventListener("click", () => actual && alternarFav(actual));
    $("#ficha").addEventListener("hidden.bs.modal", () => { actual = null; });
    $("#wiki-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const q = $("#wiki-q").value.trim();
      if (q) buscarWiki(q);
    });
    $("#wiki-res").addEventListener("click", async (e) => {
      const b = e.target.closest("[data-resumen]"); if (!b) return;
      const p = b.closest(".wres").querySelector("p");
      b.disabled = true; b.textContent = "Cargando…";
      try { const r = await A.resumenWiki(b.dataset.titulo); p.textContent = r.texto; b.remove(); }
      catch (err) { b.disabled = false; b.textContent = "Ver resumen"; p.textContent = "No hay un resumen disponible para este artículo."; }
    });
  });
})();
