/* juega.js · reto gamificado
   Modos: banco propio (español), Open Trivia DB (API en vivo) y ronda creada con IA
   (esta última solo existe dentro de la versión publicada en Claude). */
(() => {
  const A = window.APV, D = A.D, $ = A.$, $$ = A.$$, esc = A.esc;
  const VIDAS = 3;
  const NOMBRE_MODO = { reto: "Reto de la investigación", api: "Trivia gamer en vivo", ia: "Ronda creada con IA" };
  const CORAZON = (lleno) => `<svg viewBox="0 0 11 10" shape-rendering="crispEdges" aria-hidden="true"><path fill="#1b1b2f" d="M1 0h3v1H1zM7 0h3v1H7zM0 1h1v4H0zM4 1h3v1H4zM10 1h1v4h-1zM1 5h1v1H1zM9 5h1v1H9zM2 6h1v1H2zM8 6h1v1H8zM3 7h1v1H3zM7 7h1v1H7zM4 8h1v1H4zM6 8h1v1H6zM5 9h1v1H5z"/><path fill="${lleno ? "#ff4d3d" : "#5a6070"}" d="M1 1h3v1h3V1h3v4H9v1H8v1H7v1H6v1H5V8H4V7H3V6H2V5H1z"/><path fill="${lleno ? "#ffb1a6" : "#7d8494"}" d="M2 2h1v1H2z"/></svg>`;

  let partida = null, reloj = null, inicioPregunta = 0, sampleIA = null, triviaOk = null;
  const vista = () => $("#vista");
  const prep = (p) => { const idx = A.mezclar([0, 1, 2, 3]); return { q: p.q, o: idx.map((i) => p.o[i]), c: idx.indexOf(p.c), e: p.e }; };

  /* ---------- Panel del jugador ---------- */
  function pintarPanel() {
    const p = A.perfil, s = p.stats;
    A.pintarNivel($("#perfil"));
    $("#st-partidas").textContent = s.partidas;
    $("#st-precision").textContent = (s.resp ? Math.round((s.ok / s.resp) * 100) : 0) + " %";
    $("#st-racha").textContent = "×" + s.racha;
    $("#st-resp").textContent = s.resp;
    $("#tabla").innerHTML = p.top.length
      ? p.top.map((r) => `<li><span>${esc(r.n)}</span><small>${esc(NOMBRE_MODO[r.m] ? NOMBRE_MODO[r.m].split(" ")[0] : "")}</small><b>${esc(r.p)}</b></li>`).join("")
      : '<li class="vacia">Aún no hay puntajes: juega una ronda.</li>';
    const b = $("#sonido"); b.textContent = `Sonido: ${p.sonido ? "sí" : "no"}`; b.setAttribute("aria-pressed", p.sonido);
  }
  function pintarMarcador() {
    $("#vidas").innerHTML = Array.from({ length: VIDAS }, (_, i) => CORAZON(partida ? i < partida.vidas : true)).join("");
    $("#puntos").textContent = partida ? partida.pts : 0;
    $("#racha").textContent = partida && partida.racha >= 2 ? `Racha ×${partida.racha}` : "";
  }

  /* ---------- Pantallas ---------- */
  const textoTrivia = () => triviaOk === false
    ? "Necesita internet: funciona al abrir la carpeta descargada (aquí la API no responde)"
    : "Preguntas de videojuegos desde la API Open Trivia DB (en inglés)";
  function menu() {
    detener(); partida = null; pintarMarcador();
    const dif = A.perfil.dif || "normal";
    vista().innerHTML = `
      <h3>Elige tu modo de juego</h3>
      <p>Responde antes de que se acabe el tiempo. Ganas más puntos si respondes rápido y si mantienes la racha.</p>
      <div class="dific"><span>Dificultad:</span>
        <div class="btn-group" role="group" aria-label="Dificultad">
          <input type="radio" class="btn-check" name="dif" id="dif-normal" value="normal" ${dif === "normal" ? "checked" : ""}>
          <label class="btn" for="dif-normal">Normal · 20 s</label>
          <input type="radio" class="btn-check" name="dif" id="dif-dificil" value="dificil" ${dif === "dificil" ? "checked" : ""}>
          <label class="btn" for="dif-dificil">Difícil · 12 s · ×1.5</label>
        </div>
      </div>
      <div class="modos">
        <button class="modo" type="button" data-m="reto">${A.ico("libro")}<b>Reto de la investigación</b><span>8 preguntas en español sobre este proyecto, con explicación en cada respuesta</span></button>
        <button class="modo" type="button" data-m="api">${A.ico("enchufe")}<b>Trivia gamer en vivo</b><span id="txt-trivia">${textoTrivia()}</span></button>
        <button class="modo" type="button" data-m="ia" ${sampleIA ? "" : "hidden"}>${A.ico("chispa")}<b>Ronda creada con IA</b><span>Claude escribe 6 preguntas nuevas sobre el tema</span></button>
      </div>
      <p style="font-size:14px;margin-top:auto">Atajos: teclas 1 a 4 para responder y Enter para continuar.</p>`;
  }
  function cargando(texto) {
    vista().innerHTML = `<div class="cargando"><i></i><span></span></div>`;
    vista().querySelector(".cargando span").textContent = texto;
  }
  function errorModo(texto) {
    vista().innerHTML = `<h3>No se pudo iniciar este modo</h3><p></p>
      <div class="acciones"><button class="btn btn-lcd" type="button" data-a="reto">Jugar el reto de la investigación</button><button class="btn btn-lcd sec" type="button" data-a="menu">Menú</button></div>`;
    vista().querySelector("p").textContent = texto;
  }

  /* ---------- Fuentes de preguntas ---------- */
  async function preguntasTrivia(reintento = true) {
    const dec = (s) => { try { return decodeURIComponent(s); } catch (e) { return s; } };
    try {
      const r = await A.pedirJSON("https://opentdb.com/api.php?amount=8&category=15&type=multiple&encode=url3986", 9000);
      triviaOk = true;
      if (r.response_code === 5 && reintento) { cargando("La API pide esperar unos segundos…"); await new Promise((ok) => setTimeout(ok, 5200)); return preguntasTrivia(false); }
      if (r.response_code !== 0 || !Array.isArray(r.results) || !r.results.length) throw new Error("Respuesta vacía");
      return r.results.map((x) => {
        const correcta = dec(x.correct_answer);
        const ops = A.mezclar([correcta, ...x.incorrect_answers.map(dec)]);
        const dif = { easy: "fácil", medium: "media", hard: "difícil" }[x.difficulty] || x.difficulty;
        return { q: dec(x.question), o: ops, c: ops.indexOf(correcta), e: `Respuesta correcta: ${correcta}. Dificultad ${dif}. Fuente: Open Trivia DB.` };
      });
    } catch (e) {
      triviaOk = false;
      errorModo("No hubo conexión con Open Trivia DB. Si estás viendo la versión publicada en Claude, las conexiones a sitios externos están bloqueadas; abre el index.html de la carpeta descargada con internet para jugar este modo en vivo.");
      return null;
    }
  }
  async function preguntasIA() {
    if (!sampleIA) { errorModo("La IA no está disponible en esta vista."); return null; }
    const instruccion = "Eres un generador de preguntas para un reto educativo dentro de un sitio web escolar. Tema: «El aprendizaje con videojuegos»: gamificación, aprendizaje basado en juegos, juegos serios, mecánicas de juego (puntos, niveles, insignias, narrativa, retroalimentación), diseño de actividades con juegos y sus ventajas y riesgos. Escribe 6 preguntas de opción múltiple en español de México, de dificultad variada, sobre conceptos generales y bien establecidos. No inventes cifras, estudios ni autores. Responde SOLO con JSON válido: un arreglo de 6 objetos con las claves \"q\" (pregunta, máximo 160 caracteres), \"o\" (arreglo de exactamente 4 opciones distintas, máximo 90 caracteres cada una), \"c\" (índice entero 0 a 3 de la opción correcta) y \"e\" (explicación breve de máximo 200 caracteres).";
    try {
      const arr = await sampleIA.json(instruccion, { modelTier: "quick" });
      const ok = (Array.isArray(arr) ? arr : []).filter((p) => p && typeof p.q === "string" && Array.isArray(p.o) && p.o.length === 4 && p.o.every((x) => typeof x === "string") && Number.isInteger(p.c) && p.c >= 0 && p.c < 4)
        .slice(0, 6).map((p) => prep({ q: p.q.slice(0, 220), o: p.o.map((x) => x.slice(0, 140)), c: p.c, e: typeof p.e === "string" ? p.e.slice(0, 260) : "" }));
      if (ok.length < 3) throw { code: "formato" };
      return ok;
    } catch (e) {
      if (e && e.code === "not_granted") { sampleIA = null; errorModo("No se dio permiso para usar la IA en esta página."); }
      else if (e && e.code === "rate_limited") errorModo("La IA está ocupada por ahora. Intenta de nuevo en unos minutos.");
      else errorModo("La IA no devolvió preguntas válidas. Intenta otra vez o juega el reto de la investigación.");
      return null;
    }
  }

  /* ---------- Partida ---------- */
  async function iniciar(modo) {
    A.sonar("clic");
    let qs;
    if (modo === "reto") qs = A.mezclar(D.preguntas).slice(0, 8).map(prep);
    else if (modo === "api") { cargando("Conectando con Open Trivia DB…"); qs = await preguntasTrivia(); }
    else if (modo === "ia") { cargando("Claude está escribiendo tus preguntas…"); qs = await preguntasIA(); }
    if (!qs) return;
    const dificil = A.perfil.dif === "dificil";
    partida = { modo, qs, i: 0, pts: 0, vidas: VIDAS, racha: 0, maxRacha: 0, aciertos: 0, resp: false, nuevas: [], lim: dificil ? 12 : 20, mult: dificil ? 1.5 : 1 };
    pregunta();
  }
  function detener() { if (reloj) { clearInterval(reloj); reloj = null; } }
  function pregunta() {
    const p = partida, q = p.qs[p.i];
    p.resp = false;
    pintarMarcador();
    vista().innerHTML = `
      <div class="progreso"><span>Pregunta ${p.i + 1} de ${p.qs.length}</span><span>${NOMBRE_MODO[p.modo]}${p.mult > 1 ? " · difícil" : ""}</span></div>
      <div class="tiempo" id="tiempo"><span style="width:100%"></span></div>
      <p class="pregunta"></p>
      <div class="opciones">${q.o.map((_, k) => `<button class="op" type="button" data-k="${k}"><kbd>${k + 1}</kbd><span></span></button>`).join("")}</div>
      <div class="retro" hidden></div>
      <div class="acciones"><button class="btn btn-lcd sec" type="button" data-a="menu">Salir</button></div>`;
    vista().querySelector(".pregunta").textContent = q.q;
    $$(".op span", vista()).forEach((s, k) => { s.textContent = q.o[k]; });
    inicioPregunta = performance.now();
    detener();
    reloj = setInterval(() => {
      const restante = p.lim - (performance.now() - inicioPregunta) / 1000, barra = $("#tiempo");
      if (!barra) return detener();
      barra.firstElementChild.style.width = Math.max(0, (restante / p.lim) * 100) + "%";
      barra.classList.toggle("poco", restante <= 5);
      if (restante <= 0) responder(-1);
    }, 100);
    vista().querySelector(".op").focus({ preventScroll: true });
  }
  function responder(k) {
    const p = partida;
    if (!p || p.resp) return;
    detener();
    p.resp = true;
    const q = p.qs[p.i], seg = (performance.now() - inicioPregunta) / 1000, bien = k === q.c, st = A.perfil.stats;
    let ganados = 0;
    st.resp++;
    if (bien) {
      st.ok++;
      p.racha++; p.aciertos++; p.maxRacha = Math.max(p.maxRacha, p.racha);
      const mult = (p.racha >= 5 ? 2 : p.racha >= 3 ? 1.5 : 1) * p.mult;
      ganados = Math.round((100 + Math.max(0, p.lim - seg) * 5) * mult);
      p.pts += ganados;
      A.sonar("bien");
      if (seg < 4 && A.logro("veloz")) p.nuevas.push("Velocista");
      if (p.racha >= 5 && A.logro("racha5")) p.nuevas.push("En racha");
    } else { p.racha = 0; p.vidas--; A.sonar("mal"); }
    st.racha = Math.max(st.racha, p.maxRacha);
    A.guardar();
    $$(".op", vista()).forEach((b, i) => {
      b.disabled = true;
      b.classList.add(i === q.c ? "bien" : i === k ? "mal" : "atenua");
    });
    const r = vista().querySelector(".retro");
    r.hidden = false;
    r.innerHTML = `<b></b><p style="margin:6px 0 0"></p>`;
    r.querySelector("b").textContent = bien ? `¡Correcto! +${ganados} pts` : k === -1 ? "Se acabó el tiempo" : "Incorrecto";
    r.querySelector("p").textContent = (bien ? "" : `La respuesta correcta era: ${q.o[q.c]}. `) + (q.e || "");
    const ultima = p.i + 1 >= p.qs.length || p.vidas <= 0;
    vista().querySelector(".acciones").innerHTML = `<button class="btn btn-lcd" type="button" data-a="siguiente">${ultima ? "Ver resultados" : "Siguiente"}</button><button class="btn btn-lcd sec" type="button" data-a="menu">Salir</button>`;
    vista().querySelector('[data-a="siguiente"]').focus({ preventScroll: true });
    pintarMarcador(); pintarPanel();
  }
  function siguiente() {
    const p = partida;
    if (!p || !p.resp || p.terminada) return;
    A.sonar("clic");
    if (p.i + 1 >= p.qs.length || p.vidas <= 0) return final();
    p.i++; pregunta();
  }
  function final() {
    const p = partida, total = p.qs.length, perfecto = p.aciertos === total;
    detener();
    p.terminada = true;
    const xp = p.aciertos * 10 + (p.vidas > 0 ? 20 : 0) + (perfecto ? 30 : 0);
    A.perfil.stats.partidas++; A.guardar();
    if (A.logro("primera")) p.nuevas.push("Primera partida");
    if (perfecto && A.logro("perfecto")) p.nuevas.push("Ronda perfecta");
    if (p.modo === "api" && A.logro("conectado")) p.nuevas.push("Conectado");
    if (p.modo === "ia" && A.logro("copiloto")) p.nuevas.push("Copiloto");
    A.ganarXP(xp); A.sonar("fin");
    if (perfecto) A.confeti();
    const msg = perfecto ? "¡Ronda perfecta!" : p.vidas <= 0 ? "Te quedaste sin vidas" : p.aciertos >= total * .6 ? "¡Buen trabajo!" : "Sigue practicando";
    vista().innerHTML = `
      <div class="final">
        <h3></h3>
        <span class="gran">${p.pts}</span><span>puntos</span>
        <div class="final-datos">
          <span><b>${p.aciertos}/${total}</b>aciertos</span>
          <span><b>×${p.maxRacha}</b>racha máxima</span>
          <span><b>+${xp}</b>XP ganada</span>
        </div>
        <div class="nuevas">${p.nuevas.map(() => "<span></span>").join("")}</div>
        <form class="nombre-f" id="form-puntaje">
          <label class="visually-hidden" for="nombre-jugador">Tu nombre para la tabla</label>
          <input id="nombre-jugador" maxlength="18" placeholder="Tu nombre" autocomplete="nickname">
          <button class="btn btn-lcd" type="submit">Guardar puntaje</button>
        </form>
      </div>
      <div class="acciones justify-content-center">
        <button class="btn btn-lcd" type="button" data-a="otra">Jugar otra vez</button>
        <button class="btn btn-lcd sec" type="button" data-a="copiar">Copiar resultado</button>
        <button class="btn btn-lcd sec" type="button" data-a="menu">Menú</button>
      </div>`;
    vista().querySelector("h3").textContent = msg;
    $$(".nuevas span", vista()).forEach((s, i) => { s.textContent = "Nueva insignia: " + p.nuevas[i]; });
    $("#nombre-jugador").value = A.perfil.nombre || "";
    pintarPanel();
  }
  function guardarPuntaje(nombre) {
    const p = partida;
    if (!p || !p.terminada || p.guardado) return;
    const n = (nombre || "").trim().slice(0, 18) || "Jugador", perfil = A.perfil;
    perfil.nombre = n;
    perfil.top = [...perfil.top, { n, p: p.pts, m: p.modo, f: A.hoy() }].sort((a, b) => b.p - a.p).slice(0, 5);
    p.guardado = true;
    A.guardar(); pintarPanel();
    A.aviso("Puntaje guardado en la tabla", "trofeo");
    const f = $("#form-puntaje"); if (f) f.innerHTML = '<span style="font-weight:700">Puntaje guardado. Revisa la tabla de mejores puntajes.</span>';
  }
  async function copiarResultado() {
    const p = partida; if (!p) return;
    const texto = `Hice ${p.pts} puntos (${p.aciertos}/${p.qs.length} aciertos, racha ×${p.maxRacha}) en el reto «El aprendizaje con videojuegos».`;
    try { await navigator.clipboard.writeText(texto); A.aviso("Resultado copiado", "copiar"); }
    catch (e) { A.aviso("No se pudo copiar el resultado", "copiar"); }
  }

  /* ---------- Eventos ---------- */
  function eventos() {
    vista().addEventListener("click", (e) => {
      const m = e.target.closest("[data-m]"); if (m) return iniciar(m.dataset.m);
      const op = e.target.closest(".op"); if (op) return responder(Number(op.dataset.k));
      const a = e.target.closest("[data-a]"); if (!a) return;
      ({ siguiente, menu, copiar: copiarResultado, otra: () => iniciar(partida ? partida.modo : "reto"), reto: () => iniciar("reto") })[a.dataset.a]?.();
    });
    vista().addEventListener("change", (e) => {
      if (e.target.name === "dif") { A.perfil.dif = e.target.value; A.guardar(); A.sonar("clic"); }
    });
    vista().addEventListener("submit", (e) => {
      if (e.target.id !== "form-puntaje") return;
      e.preventDefault(); guardarPuntaje($("#nombre-jugador").value);
    });
    $("#btn-a").addEventListener("click", () => {
      if (!partida) return iniciar("reto");
      if (partida.terminada) return iniciar(partida.modo);
      if (partida.resp) siguiente();
    });
    $("#btn-b").addEventListener("click", menu);
    document.addEventListener("keydown", (e) => {
      if (!partida || partida.terminada || document.body.classList.contains("modal-open") || e.target.closest("input,textarea,select")) return;
      if (!partida.resp && /^[1-4]$/.test(e.key)) {
        const k = Number(e.key) - 1;
        if (k < partida.qs[partida.i].o.length) { e.preventDefault(); responder(k); }
      } else if (partida.resp && e.key === "Enter" && !e.target.closest("button")) { e.preventDefault(); siguiente(); }
    });
    $("#sonido").addEventListener("click", () => { A.perfil.sonido = !A.perfil.sonido; A.guardar(); pintarPanel(); A.sonar("clic"); });
    const reini = $("#reiniciar");
    reini.addEventListener("click", () => {
      if (reini.dataset.confirma !== "1") {
        reini.dataset.confirma = "1"; reini.textContent = "¿Seguro? Toca otra vez";
        setTimeout(() => { reini.dataset.confirma = ""; reini.textContent = "Reiniciar progreso"; }, 4000);
        return;
      }
      reini.dataset.confirma = ""; reini.textContent = "Reiniciar progreso";
      A.reiniciar(); pintarPanel(); menu(); A.aviso("Progreso reiniciado", "estrella");
    });
    document.addEventListener("apv:perfil", pintarPanel);
  }

  /* ---------- Arranque (conserva la partida si la página se recarga en Claude) ---------- */
  function arrancar(datos) {
    pintarPanel(); eventos();
    if (datos && datos.partida && datos.partida.qs && !datos.partida.terminada) {
      partida = datos.partida;
      if (partida.resp) partida.i++;
      if (partida.i >= partida.qs.length || partida.vidas <= 0) menu(); else pregunta();
    } else menu();
    // Comprobar la API de trivia sin gastar una partida
    A.pedirJSON("https://opentdb.com/api_category.php", 6000).then(() => { triviaOk = true; }).catch(() => { triviaOk = false; })
      .finally(() => { const t = $("#txt-trivia"); if (t) t.textContent = textoTrivia(); });
    // IA de Claude: solo dentro de la versión publicada
    if (window.claude && typeof window.claude.use === "function") {
      window.claude.use("sample").then((s) => {
        if (!s) return;
        sampleIA = s;
        const b = vista().querySelector('[data-m="ia"]'); if (b) b.hidden = false;
      }).catch(() => {});
    }
  }
  document.addEventListener("DOMContentLoaded", () => {
    const hot = window.claude && window.claude.hot;
    if (hot && hot.snapshot) hot.snapshot(() => ({ partida }));
    if (hot && hot.ready) hot.ready(arrancar); else arrancar((hot && hot.data) || {});
  });
})();
