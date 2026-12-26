/* inicio.js · contadores animados, avance por página, pregunta del día y perfil */
(() => {
  const A = window.APV, D = A.D, $ = A.$, $$ = A.$$;

  /* ---------- Cifras que cuentan hacia su valor ---------- */
  function contar() {
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    $$("[data-contar]").forEach((el) => {
      const fin = parseFloat(el.dataset.contar), dec = Number(el.dataset.dec || 0), pre = el.dataset.pre || "", suf = el.dataset.suf || "";
      const fmt = (v) => pre + v.toFixed(dec) + suf;
      if (quieto) { el.textContent = fmt(fin); return; }
      const t0 = performance.now(), dur = 1300;
      (function paso(t) {
        const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        el.textContent = fmt(fin * e);
        if (k < 1) requestAnimationFrame(paso);
      })(t0);
    });
  }

  /* ---------- Avance en cada página ---------- */
  function fijar(idTxt, idBarra, n, total) {
    $(idTxt).textContent = `${n} de ${total}`;
    $(idBarra).style.width = Math.round((n / total) * 100) + "%";
  }
  function avance() {
    const p = A.perfil;
    fijar("#av-inv", "#bar-inv", A.SECCIONES_INV.filter((s) => p.vistas.includes(s)).length, A.SECCIONES_INV.length);
    fijar("#av-ins", "#bar-ins", p.ins.length, D.insignias.length);
    fijar("#av-cat", "#bar-cat", p.abiertos.length, D.juegos.length);
    $("#mejor").textContent = p.top[0] ? `Mejor puntaje: ${p.top[0].p} · Jugar →` : "Jugar →";
    A.pintarNivel($("#perfil-mini"));
  }

  /* ---------- Pregunta del día (misma para todos ese día) ---------- */
  const numDia = () => { const d = new Date(); return Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 864e5); };
  function ordenDelDia(n) {
    let s = numDia() * 9301 + 49297;
    const azar = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    const a = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const preguntaHoy = () => D.preguntas[numDia() % D.preguntas.length];

  function pintarDiaria() {
    const q = preguntaHoy(), caja = $("#diaria"), p = A.perfil;
    caja.innerHTML = `<span class="fecha"></span><p class="preg"></p>
      <div class="ops">${ordenDelDia(q.o.length).map((i) => `<button class="op" type="button" data-i="${i}"></button>`).join("")}</div>
      <div class="res" hidden></div>`;
    caja.querySelector(".fecha").textContent = "Hoy, " + new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
    caja.querySelector(".preg").textContent = q.q;
    $$(".op", caja).forEach((b) => { b.textContent = q.o[Number(b.dataset.i)]; });
    if (p.diaria && p.diaria.f === A.hoy()) marcar(p.diaria.elegida, false);
  }
  function marcar(elegida, nueva) {
    const q = preguntaHoy(), caja = $("#diaria"), ok = elegida === q.c;
    $$(".op", caja).forEach((b) => {
      const i = Number(b.dataset.i);
      b.disabled = true;
      b.classList.add(i === q.c ? "bien" : i === elegida ? "mal" : "atenua");
    });
    const res = caja.querySelector(".res");
    res.hidden = false;
    res.innerHTML = "<b></b><p class='mb-0 mt-1'></p>";
    res.querySelector("b").textContent = ok ? (nueva ? "¡Correcto! +20 XP" : "¡Acertaste hoy!") : "Esta vez no";
    res.querySelector("p").textContent = (ok ? "" : `La respuesta correcta es: ${q.o[q.c]}. `) + q.e + " Vuelve mañana por otra pregunta.";
    if (!nueva) return;
    A.perfil.diaria = { f: A.hoy(), ok, elegida };
    A.guardar();
    if (ok) { A.sonar("bien"); A.ganarXP(20); A.logro("diaria"); } else A.sonar("mal");
  }

  document.addEventListener("DOMContentLoaded", () => {
    contar(); avance(); pintarDiaria();
    $("#diaria").addEventListener("click", (e) => {
      const b = e.target.closest(".op");
      if (b && !b.disabled) marcar(Number(b.dataset.i), true);
    });
    document.addEventListener("apv:perfil", avance);
  });
})();
