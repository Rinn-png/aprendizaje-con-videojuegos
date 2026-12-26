# Documentación técnica · El aprendizaje con videojuegos

Esta guía explica cómo está construido el sitio: la estructura de carpetas, cómo se conectan HTML, CSS, JavaScript y Bootstrap, cómo funcionan el sistema de experiencia y el reto, y cómo se consumen las APIs. Los fragmentos de código son copias exactas de los archivos del proyecto; junto a cada uno se indica el archivo y la línea donde empieza.

## Índice

1. [Cómo se hizo](#1-cómo-se-hizo)
2. [Estructura del proyecto](#2-estructura-del-proyecto)
3. [Cómo se carga una página](#3-cómo-se-carga-una-página)
4. [HTML y componentes de Bootstrap](#4-html-y-componentes-de-bootstrap)
5. [CSS: colores, tema oscuro y estilo de videojuego](#5-css-colores-tema-oscuro-y-estilo-de-videojuego)
6. [JavaScript compartido: `comun.js`](#6-javascript-compartido-comunjs)
7. [JavaScript de cada página](#7-javascript-de-cada-página)
8. [Manejo de APIs](#8-manejo-de-apis)
9. [Integración con otras aplicaciones](#9-integración-con-otras-aplicaciones)
10. [Seguridad y accesibilidad](#10-seguridad-y-accesibilidad)
11. [Pruebas realizadas](#11-pruebas-realizadas)
12. [Publicarlo en GitHub Pages](#12-publicarlo-en-github-pages)
13. [Posibles mejoras](#13-posibles-mejoras)

---

## 1. Cómo se hizo

1. **Contenido.** Se partió del reporte de investigación de campo del proyecto: conceptos, datos de México, dos metaanálisis, la institución consultada (Instituto para el Futuro de la Educación del Tec de Monterrey) y casos de éxito.
2. **Idea de diseño.** Como el tema son los videojuegos, el sitio usa la estética de un juego de plataformas: tipografía pixelada, bloques de ladrillo, monedas, una consola portátil dibujada con CSS y una paleta de cielo, ladrillo y moneda.
3. **Primera versión.** Una sola página con todo el contenido, el reto y el catálogo.
4. **Versión actual.** Se separó en 4 páginas, se integró Bootstrap 5.3 de forma local, los estilos quedaron en la carpeta `estilos/` (uno general y uno por página) y el JavaScript en `js/` (uno compartido y uno por página). Los datos se separaron en `js/datos.js` para poder editarlos sin tocar la lógica.
5. **Pruebas.** Se revisó cada página con un navegador automatizado (Playwright con Chrome) en escritorio, en celular y en tema oscuro, y se jugó una ronda completa para comprobar puntos, XP e insignias (ver sección 11).

## 2. Estructura del proyecto

```
aprendizaje-con-videojuegos/
├── index.html            Inicio
├── investigacion.html    Investigación
├── juega.html            Reto
├── catalogo.html         Catálogo
├── estilos/
│   ├── fuentes.css         @font-face de las tipografías locales
│   ├── general.css         Variables de color, tema, navbar, botones, panel, pie (todas las páginas)
│   ├── inicio.css          Solo index.html
│   ├── investigacion.css   Solo investigacion.html
│   ├── juega.css           Solo juega.html
│   └── catalogo.css        Solo catalogo.html
├── js/
│   ├── datos.js            Datos: preguntas, juegos, casos, insignias, niveles, fuentes
│   ├── comun.js            Código compartido (objeto global APV)
│   ├── inicio.js · investigacion.js · juega.js · catalogo.js
├── librerias/bootstrap/  bootstrap.min.css y bootstrap.bundle.min.js (incluye Popper)
├── fuentes/              6 archivos .woff2 y su licencia
├── herramientas/
│   └── pixel_art.py        Genera la ilustración SVG de la portada
└── docs/
    ├── DOCUMENTACION.md
    └── capturas/
```

**Por qué así:** cada página carga solo el CSS y el JS que necesita, y todo lo que se repite (colores, barra de navegación, sistema de XP) vive en un solo lugar (`general.css` y `comun.js`). Si se cambia un color en `general.css`, cambia en las 4 páginas.

## 3. Cómo se carga una página

Todas las páginas siguen el mismo orden. Ejemplo de `investigacion.html`:

```html
<link rel="stylesheet" href="librerias/bootstrap/css/bootstrap.min.css">   <!-- 1. Bootstrap -->
<link rel="stylesheet" href="estilos/fuentes.css">                          <!-- 2. Tipografías -->
<link rel="stylesheet" href="estilos/general.css">                          <!-- 3. Estilos del sitio -->
<link rel="stylesheet" href="estilos/investigacion.css">                    <!-- 4. Estilos de esta página -->
...
<script src="librerias/bootstrap/js/bootstrap.bundle.min.js"></script>      <!-- 5. JS de Bootstrap -->
<script src="js/datos.js"></script>                                         <!-- 6. Datos -->
<script src="js/comun.js"></script>                                         <!-- 7. Código compartido -->
<script src="js/investigacion.js"></script>                                 <!-- 8. Código de la página -->
```

- El orden de los CSS importa: `general.css` va **después** de Bootstrap para poder sobrescribir sus estilos.
- Los `<script>` van al final del `<body>` para que el HTML ya exista cuando el código lo busque.
- `datos.js` crea `window.DATOS`; `comun.js` lo usa y crea `window.APV`; el JS de la página usa ambos. Por eso ese orden es obligatorio.

Además, en el `<head>` de cada página hay un script corto que aplica el tema oscuro **antes** de dibujar la página, para que no se vea un destello blanco:

```html
<script>(function(){var r=document.documentElement,t=r.getAttribute("data-theme")||(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");r.setAttribute("data-bs-theme",t);})();</script>
```

| Parte | Qué hace |
|---|---|
| `document.documentElement` | Toma la etiqueta `<html>`. |
| `getAttribute("data-theme")` | Si el visor (por ejemplo, Claude) ya indicó un tema, lo usa. |
| `matchMedia("(prefers-color-scheme: dark)")` | Si no, pregunta al sistema operativo si está en modo oscuro. |
| `setAttribute("data-bs-theme", t)` | Bootstrap 5.3 cambia sus colores con este atributo. |

## 4. HTML y componentes de Bootstrap

### Barra de navegación (las 4 páginas)

```html
<nav class="navbar navbar-expand-lg sticky-top barra" aria-label="Principal">
  ...
  <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menu"
          aria-controls="menu" aria-expanded="false" aria-label="Abrir menú">
  ...
  <div class="collapse navbar-collapse" id="menu">
    <ul class="navbar-nav ms-lg-4 gap-lg-1">
      <li class="nav-item"><a class="nav-link active" href="index.html" aria-current="page">Inicio</a></li>
```

- `navbar-expand-lg`: en pantallas grandes (≥ 992 px) los enlaces se ven en línea; en celular se esconden y aparece el botón de menú.
- `data-bs-toggle="collapse"` + `data-bs-target="#menu"`: Bootstrap abre y cierra el `div#menu` sin escribir JavaScript propio.
- `sticky-top`: la barra se queda arriba al hacer scroll.
- `active` + `aria-current="page"`: marcan la página actual, visualmente y para lectores de pantalla.

### Rejilla (grid)

```html
<div class="container-xl">
  <div class="row g-4 g-xl-5 align-items-center">
    <div class="col-lg-5"> texto </div>
    <div class="col-lg-7"> ilustración </div>
```

En celular cada columna ocupa el 100 % del ancho; desde `lg` se reparten 5/12 y 7/12. `g-4` es el espacio entre columnas.

### Otros componentes usados

| Componente | Dónde | Cómo se activa |
|---|---|---|
| **ScrollSpy** | Menú de secciones de `investigacion.html` | Atributos en `<body>`: `data-bs-spy="scroll" data-bs-target="#subnav"`. Bootstrap pone la clase `active` al enlace de la sección visible. |
| **Collapse** | «¿Qué es el tamaño del efecto?» | `data-bs-toggle="collapse" data-bs-target="#que-es"` |
| **Modal** | «Cómo se juega» y la ficha de cada juego | En HTML con `data-bs-toggle="modal"`; desde JS con `bootstrap.Modal.getOrCreateInstance(el).show()` |
| **Toast** | Avisos de XP e insignias | Desde JS en `comun.js` con `bootstrap.Toast.getOrCreateInstance(el, { delay: 3200 }).show()` |
| **Progress** | Avance por página en el inicio | `<div class="progress"><div class="progress-bar" style="width:…%">` |
| **Button group / btn-check** | Selector de dificultad | Dos `input type="radio"` con `class="btn-check"` y su `label class="btn"` |
| **Form switch / select** | «Solo favoritos» y «Ordenar» en el catálogo | `form-check form-switch`, `form-select` |
| **Spinner** | Mientras carga Wikipedia | `<span class="spinner-border spinner-border-sm">` |

## 5. CSS: colores, tema oscuro y estilo de videojuego

### Variables de color con tema claro y oscuro (`estilos/general.css`, línea 7)

```css
:root{
  color-scheme:light dark;
  --bg:light-dark(#ffffff,#0d1b22);
  --ink:light-dark(#14161f,#eef3f6);
  ...
  --moneda:#fcbc3c;
  --acento:light-dark(#e0301e,#ff6b4a);
```

- Cada variable (`--bg`, `--ink`…) se usa en todo el sitio con `var(--bg)`.
- `light-dark(claro, oscuro)` elige automáticamente el valor según el tema. Así el modo oscuro no necesita reglas duplicadas.

### Bootstrap toma los colores del sitio (línea 38)

```css
:root,[data-bs-theme=light],[data-bs-theme=dark]{
  --bs-body-font-family:var(--f-texto);
  --bs-body-bg:var(--bg);
  --bs-body-color:var(--ink);
```

Bootstrap 5.3 usa variables CSS (`--bs-…`). En lugar de modificar `bootstrap.min.css`, se sobrescriben esas variables con las del sitio. Así se puede actualizar Bootstrap sin perder el diseño.

### Botones de videojuego sobre Bootstrap (línea 79)

```css
.btn-juego,.btn-juego-claro,.btn-lcd{
  --bs-btn-padding-x:22px; ... --bs-btn-font-family:var(--f-titulo);
  --bs-btn-border-width:3px; --bs-btn-border-color:var(--sombra);
  min-height:48px; box-shadow:4px 4px 0 var(--sombra); ...}
.btn-juego:active{transform:translate(3px,3px);box-shadow:1px 1px 0 var(--sombra)}
```

Se usan junto con la clase de Bootstrap: `<a class="btn btn-juego">`. La sombra sólida desplazada y el «hundimiento» al presionar imitan un botón físico de consola.

### Otras técnicas

- **Tipografía fluida:** `h1{font-size:clamp(38px,5.4vw,56px)}` crece con la pantalla sin pasar de 38 a 56 px.
- **Fuentes locales:** `estilos/fuentes.css` declara `@font-face` con archivos `.woff2` de la carpeta `fuentes/`, así el sitio se ve igual sin internet.
- **La consola** de `juega.html` es solo CSS: un degradado rojo con `border-radius:22px 22px 64px 22px`, la pantalla verde tipo LCD, la cruceta hecha con dos `<i>` cruzados y los botones A/B rotados con `transform:rotate(-18deg)`.
- **Movimiento reducido** (línea 67): si la persona lo pide en su sistema, se apagan todas las animaciones.

```css
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
```

## 6. JavaScript compartido: `comun.js`

`comun.js` crea un único objeto global, `window.APV`, con todo lo que usan las páginas. Está escrito como una **función autoejecutable** (IIFE): las variables internas no ensucian el ámbito global y solo se expone lo que se devuelve al final.

```js
window.APV = (() => {
  ...
  return { D, $, $$, esc, mezclar, hoy, pedirJSON, ico, sonar, aviso, confeti, ganarXP, logro, ... };
})();
```

### Utilidades (línea 23)

```js
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const mezclar = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
```

| Función | Explicación |
|---|---|
| `$` / `$$` | Atajos para buscar uno o varios elementos. `$$` convierte el resultado en arreglo para poder usar `map` y `forEach`. |
| `esc` | Escapa caracteres especiales antes de insertar texto en HTML (evita inyección de código, ver sección 10). |
| `mezclar` | Algoritmo **Fisher–Yates**: recorre el arreglo de atrás hacia adelante e intercambia cada elemento con uno al azar. Da una mezcla uniforme; se usa para el orden de preguntas y opciones. |

### Perfil del jugador en `localStorage` (línea 74)

```js
const CLAVE = "apv-perfil-v1";
const nuevoPerfil = () => ({ xp: 0, ins: [], top: [], vistas: [], abiertos: [], sonido: true, nombre: "", fav: [], ... });
const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE) || "null"); } catch (e) { return null; } };
let perfil = Object.assign(nuevoPerfil(), leer() || {});
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(perfil)); } catch (e) { ... } };
const avisarCambio = () => document.dispatchEvent(new CustomEvent("apv:perfil"));
```

1. `localStorage` solo guarda texto, por eso se usa `JSON.stringify` al guardar y `JSON.parse` al leer.
2. `Object.assign(nuevoPerfil(), leer())` mezcla un perfil vacío con lo guardado: si en una versión nueva se agrega un campo (por ejemplo `fav`), los perfiles viejos lo reciben con su valor inicial y no truenan.
3. `try…catch`: en algunos navegadores o modos privados `localStorage` no está disponible; el sitio sigue funcionando y el progreso dura mientras la pestaña esté abierta.
4. `CustomEvent("apv:perfil")`: cada vez que cambia el perfil se lanza un evento propio. Cada página lo escucha (`document.addEventListener("apv:perfil", …)`) para redibujar sus paneles. Así `comun.js` no necesita saber qué hay en cada página.

### Experiencia, niveles e insignias (línea 135)

```js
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
```

- Los niveles están en `datos.js` (`Novato` 0 XP, `Aprendiz` 120, `Explorador` 320, `Estratega` 650, `Experto` 1100, `Leyenda` 1700). `nivelDe` devuelve el índice del último nivel alcanzado.
- `ganarXP` compara el nivel antes y después de sumar: si subió, muestra aviso, toca un sonido y lanza confeti.
- `logro(id)` agrega una insignia solo si no se tenía (`includes`) y devuelve `true` cuando es nueva; el reto usa ese valor para listar las insignias ganadas en la ronda.
- El porcentaje de la barra de XP: `(xp − xp del nivel actual) / (xp del siguiente − xp del actual) × 100`.

### XP por leer secciones con `IntersectionObserver` (línea 186)

```js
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
```

`IntersectionObserver` avisa cuando un elemento entra en pantalla sin tener que revisar el scroll a cada momento (más eficiente). Las secciones que dan XP tienen el atributo `data-xp="conceptos"`, etc. Cuando el 30 % de una sección es visible (`threshold: .3`) por primera vez, se suman 10 XP; al completar las 6 secciones de la investigación se gana la insignia «Investigador».

### Sonido 8 bits con Web Audio API (línea 84)

No hay archivos de audio: los sonidos se generan. Para cada nota se crea un **oscilador** de onda cuadrada (`o.type = "square"`, el sonido típico de las consolas antiguas) y un **control de volumen** que se apaga rápido (`exponentialRampToValueAtTime`). Las notas de cada efecto se definen como pares `[frecuencia en Hz, duración en s]`, por ejemplo `bien: [[660, .07], [990, .12]]`.

### Confeti con Canvas (línea 118)

Crea un `<canvas>` del tamaño de la ventana, genera 140 cuadritos con posición, velocidad y color al azar, y los redibuja en cada cuadro con `requestAnimationFrame` durante 2.6 s; al terminar elimina el canvas. No se ejecuta si el sistema pide movimiento reducido.

## 7. JavaScript de cada página

Cada archivo es una IIFE que empieza tomando lo necesario de `APV`:

```js
const A = window.APV, D = A.D, $ = A.$, $$ = A.$$, esc = A.esc;
```

y arranca cuando el HTML terminó de cargar con `document.addEventListener("DOMContentLoaded", …)`.

### `inicio.js`

- **Cifras animadas** (`contar`, línea 6): cuentan de 0 a su valor en 1.3 s con una curva de desaceleración `1 − (1 − k)³`, usando `requestAnimationFrame`. Los valores salen de atributos HTML: `<dt data-contar="73.8" data-dec="1" data-suf=" M">`.
- **Pregunta del día** (línea 36): la misma pregunta para todos durante un día.

```js
const numDia = () => { const d = new Date(); return Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 864e5); };
const preguntaHoy = () => D.preguntas[numDia() % D.preguntas.length];
```

`getTime()` da milisegundos desde 1970; al dividir entre 86 400 000 (`864e5`, los milisegundos de un día) se obtiene el número de día. El residuo (`%`) entre el total de preguntas elige una distinta cada día. El orden de las opciones se mezcla con un generador pseudoaleatorio que usa ese número como semilla, para que también sea el mismo todo el día. Solo hay un intento: la respuesta se guarda en `perfil.diaria` con la fecha.

### `investigacion.js`

- **Gráfica de tamaños del efecto** (línea 7): son filas de HTML con una barra cuyo ancho es `valor / 0.6 × 100 %`. Las líneas punteadas marcan 0.2 (efecto pequeño) y 0.5 (mediano). La barra de motivación lleva un rayado gris porque la diferencia no fue significativa. Las barras se llenan con animación cuando la gráfica entra en pantalla (`IntersectionObserver`).
- **Actividad de clasificar** (línea 31): seis ejemplos de `datos.js`; cada botón guarda la elección en `perfil.clasif`, marca la respuesta correcta en verde y la incorrecta en rojo y muestra la explicación. Al completar los seis da 30 XP y la insignia «Clasificador».
- **Carrusel de casos** (línea 68): un contenedor con `overflow-x:auto` y `scroll-snap-type:x mandatory`; los botones ‹ › y las flechas del teclado llaman a `scrollBy` con el ancho de una tarjeta. Los filtros vuelven a dibujar solo los casos del grupo elegido.
- **Barra de avance de lectura**: `scrollY / (alto total − alto de ventana) × 100`.
- **Copiar referencias**: `navigator.clipboard.writeText(D.fuentes.join("\n\n"))` dentro de un `try…catch`, porque el navegador puede negar el permiso.

### `juega.js`: el motor del reto

El reto funciona como una **máquina de estados** con un objeto `partida`:

```
menu()  →  iniciar(modo)  →  pregunta()  →  responder(k)  →  siguiente() ─┬→ pregunta()
                                                                          └→ final()
```

```js
partida = { modo, qs, i: 0, pts: 0, vidas: VIDAS, racha: 0, maxRacha: 0, aciertos: 0, resp: false, nuevas: [], lim: dificil ? 12 : 20, mult: dificil ? 1.5 : 1 };
```

**Temporizador** (línea 133):

```js
inicioPregunta = performance.now();
reloj = setInterval(() => {
  const restante = p.lim - (performance.now() - inicioPregunta) / 1000, barra = $("#tiempo");
  if (!barra) return detener();
  barra.firstElementChild.style.width = Math.max(0, (restante / p.lim) * 100) + "%";
  barra.classList.toggle("poco", restante <= 5);
  if (restante <= 0) responder(-1);
}, 100);
```

- `performance.now()` mide el tiempo con precisión de milisegundos y no depende del reloj del sistema.
- Cada 100 ms se calcula el tiempo restante y se ajusta el ancho de la barra; con 5 s o menos se pone roja (`poco`).
- Si llega a 0 se llama `responder(-1)`: `-1` significa «sin respuesta» y cuenta como error.

**Puntuación** (dentro de `responder`, línea 142):

```js
const mult = (p.racha >= 5 ? 2 : p.racha >= 3 ? 1.5 : 1) * p.mult;
ganados = Math.round((100 + Math.max(0, p.lim - seg) * 5) * mult);
```

- Base de 100 puntos más 5 por cada segundo que sobró.
- Multiplicador por racha: ×1.5 desde 3 aciertos seguidos y ×2 desde 5; en modo difícil todo vale ×1.5 más.
- Ejemplo: tercer acierto seguido, respondido en 6 s en modo normal → `(100 + 14 × 5) × 1.5 = 255` puntos.

**Al terminar** (`final`): la XP es `aciertos × 10`, más 20 si se terminó con vidas y 30 más si fue perfecta. Se actualizan estadísticas (`perfil.stats`), se otorgan insignias y se puede guardar el puntaje en la tabla (los 5 mejores, ordenados con `sort`).

**Teclado:** las teclas 1 a 4 responden y Enter avanza. El código ignora las teclas si hay una ventana modal abierta o si se está escribiendo en un campo.

### `catalogo.js`

- **Lista filtrada** (`lista`, línea 16): aplica en cadena el área elegida, «solo favoritos» y el texto de búsqueda (busca en nombre, área, mecánica, descripción y nivel), y después ordena con `localeCompare(…, "es")` para que los acentos se ordenen bien.
- **Favoritos** (`alternarFav`, línea 44): agrega o quita el id en `perfil.fav` y actualiza el botón con `aria-pressed`, sin volver a dibujar todo el catálogo.
- **Ficha** (`abrirFicha`, línea 60): llena el modal con los datos del juego, lo abre con Bootstrap y consulta Wikipedia (sección 8). La primera vez que se abre cada ficha da 15 XP.

## 8. Manejo de APIs

### Función base: `fetch` con límite de tiempo (`comun.js`, línea 30)

```js
async function pedirJSON(url, ms = 8000) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctl.signal });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return await r.json();
  } finally { clearTimeout(t); }
}
```

| Línea | Explicación |
|---|---|
| `new AbortController()` | Permite cancelar la petición. |
| `setTimeout(() => ctl.abort(), ms)` | Si la API tarda más de `ms` milisegundos, se cancela; sin esto, una API caída dejaría la página esperando. |
| `fetch(url, { signal })` | Hace la petición HTTP GET; la señal conecta el `fetch` con el controlador. |
| `if (!r.ok) throw …` | `fetch` no falla con errores 404 o 500, por eso se revisa `r.ok` a mano. |
| `await r.json()` | Convierte la respuesta en un objeto de JavaScript. |
| `finally { clearTimeout(t) }` | Siempre limpia el temporizador, haya salido bien o mal. |

Todas las APIs se usan a través de esta función y siempre dentro de `try…catch`. Si algo falla, el sitio muestra los datos incluidos en `datos.js` y avisa en pantalla (**degradación elegante**).

### Wikipedia REST API: resumen de un artículo

Petición: `GET https://es.wikipedia.org/api/rest_v1/page/summary/Duolingo`

Respuesta (ejemplo simplificado, solo los campos que se usan):

```json
{
  "type": "standard",
  "title": "Duolingo",
  "extract": "Duolingo es una plataforma …",
  "content_urls": { "desktop": { "page": "https://es.wikipedia.org/wiki/Duolingo" } }
}
```

Código (`comun.js`, línea 201):

```js
async function resumenWiki(titulo, max) {
  const d = await pedirJSON("https://es.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(titulo.replace(/ /g, "_")), 7000);
  if (!d || d.type === "disambiguation" || !d.extract) throw new Error("Sin resumen");
  return { texto: recortar(d.extract, max), url: (d.content_urls && d.content_urls.desktop && d.content_urls.desktop.page) || urlWiki(titulo) };
}
```

- Los títulos de Wikipedia usan guion bajo en lugar de espacios, y `encodeURIComponent` codifica acentos y signos para la URL.
- Si el artículo es una página de desambiguación (`"type": "disambiguation"`) se descarta.
- `recortar` corta el texto en el último punto antes de 330 caracteres para que la tarjeta no crezca demasiado.
- Cada juego de `datos.js` tiene una lista de títulos posibles (`wiki: ["Minecraft Education", "Minecraft: Education Edition", "Minecraft"]`); `resumenDe` prueba uno por uno hasta que alguno existe.

**Varias peticiones a la vez sin saturar** (`catalogo.js`, línea 100):

```js
const cola = [...D.juegos];
const trabajador = async () => { while (cola.length) await resumenDe(cola.shift()); };
await Promise.all([trabajador(), trabajador(), trabajador()]);
```

Tres «trabajadores» toman juegos de una cola compartida; así nunca hay más de 3 peticiones al mismo tiempo, y `Promise.all` espera a que terminen los tres para redibujar el catálogo.

### Wikipedia Action API: búsqueda

```
GET https://es.wikipedia.org/w/api.php?action=query&list=search&srsearch=Oregon%20Trail%20videojuego&srlimit=6&format=json&origin=*
```

| Parámetro | Para qué |
|---|---|
| `action=query&list=search` | Pedir una búsqueda. |
| `srsearch` | El texto; el sitio agrega la palabra «videojuego» para enfocar los resultados. |
| `srlimit=6` | Máximo 6 resultados. |
| `format=json` | Respuesta en JSON. |
| `origin=*` | **Obligatorio en el navegador**: le pide a Wikipedia que permita la petición desde otro dominio (CORS). |

La respuesta trae `query.search[]` con `title` y `snippet`. El `snippet` viene con HTML (`<span class="searchmatch">`), así que se convierte a texto plano antes de mostrarlo:

```js
const textoPlano = (html) => new DOMParser().parseFromString(String(html), "text/html").body.textContent || "";
```

### Open Trivia DB: preguntas en vivo (`juega.js`, línea 69)

```
GET https://opentdb.com/api.php?amount=8&category=15&type=multiple&encode=url3986
```

- `amount=8`: 8 preguntas · `category=15`: videojuegos · `type=multiple`: 4 opciones.
- `encode=url3986`: los textos llegan codificados como URL y se decodifican con `decodeURIComponent`. Esto evita recibir entidades HTML como `&quot;` y que se cuele HTML en la página.
- Respuesta: `{ "response_code": 0, "results": [ { "question", "correct_answer", "incorrect_answers": [ … ], "difficulty" } ] }`.
- `response_code`: 0 = correcto; 5 = demasiadas peticiones (la API acepta una cada 5 segundos por dirección IP). Con código 5, el sitio espera 5.2 s y reintenta **una sola vez**:

```js
if (r.response_code === 5 && reintento) { cargando("La API pide esperar unos segundos…"); await new Promise((ok) => setTimeout(ok, 5200)); return preguntasTrivia(false); }
```

- Se juntan la correcta y las incorrectas, se mezclan con `mezclar` y se guarda la posición de la correcta con `indexOf`, para usar el mismo formato que el banco propio `{ q, o, c, e }`.
- Al cargar `juega.html` se consulta `https://opentdb.com/api_category.php` solo para saber si hay conexión y cambiar el texto del botón, sin gastar una partida.

### ¿Qué es CORS y por qué estas APIs funcionan?

Por seguridad, el navegador bloquea que una página lea respuestas de otro dominio a menos que ese servidor lo autorice con el encabezado `Access-Control-Allow-Origin`. Wikipedia (REST y con `origin=*`) y Open Trivia DB lo envían, por eso el sitio puede consultarlas directamente desde el navegador, incluso abriendo `index.html` desde el disco.

## 9. Integración con otras aplicaciones

- **Wikipedia y Open Trivia DB:** se consumen desde el navegador, sin clave ni servidor propio (sección 8).
- **Portapapeles del sistema:** «Copiar referencias en APA» y «Copiar resultado» usan `navigator.clipboard.writeText`, que necesita un clic del usuario y puede ser negado; por eso van en `try…catch` y avisan si no se pudo.
- **Claude (versión publicada en Claude):** cuando el sitio se abre dentro de Claude, existe el objeto `window.claude`. El reto lo detecta y activa el modo «Ronda creada con IA»:

```js
if (window.claude && typeof window.claude.use === "function") {
  window.claude.use("sample").then((s) => {
    if (!s) return;
    sampleIA = s;
    ...
```

  `sampleIA.json(instrucción)` le pide a Claude 6 preguntas en JSON con las mismas claves `{ q, o, c, e }`. La respuesta **se valida** antes de usarla: debe ser un arreglo, cada pregunta con texto, exactamente 4 opciones y un índice correcto entre 0 y 3; si quedan menos de 3 válidas, se muestra un error. Fuera de Claude (GitHub Pages, archivo local) ese objeto no existe y el modo simplemente no aparece.
- **Recarga en caliente de Claude:** `window.claude.hot.snapshot(() => ({ partida }))` guarda la partida en curso para que, si la página se actualiza, se continúe en la misma pregunta.
- **Política de seguridad del visor de Claude:** dentro de Claude las páginas no pueden conectarse a sitios externos, por eso ahí Wikipedia y la trivia usan los datos incluidos. En GitHub Pages o abriendo la carpeta, funcionan en vivo.

## 10. Seguridad y accesibilidad

**Seguridad (prevención de XSS).** Todo texto que viene de una API, de la IA o de lo que escribe el usuario (por ejemplo, el nombre en la tabla de puntajes) se inserta con `textContent` o pasa por `esc()` antes de unirse a HTML. Así, si alguien escribe `<script>` como nombre, se muestra como texto y no se ejecuta. Los enlaces externos usan `rel="noopener"`.

**Accesibilidad.**

- Enlace «Saltar al contenido» al inicio de cada página.
- Foco visible en amarillo (`:focus-visible`) para navegar con teclado.
- `aria-label`, `aria-pressed`, `aria-current` y `aria-live` (los resultados del reto y de las búsquedas se anuncian a lectores de pantalla).
- Botones de al menos 44 px de alto, fáciles de tocar en celular.
- Las ilustraciones SVG tienen `<title>` con una descripción.
- Respeta `prefers-reduced-motion` y el tema oscuro del sistema.

## 11. Pruebas realizadas

| Prueba | Resultado |
|---|---|
| Carga de las 4 páginas sin errores de JavaScript (Chrome automatizado con Playwright) | Sin errores |
| Escritorio 1280 px, celular 390 px y tema oscuro | Correcto; sin desplazamiento horizontal |
| Ronda completa del reto acertando todo | 8/8, insignias «Primera partida», «En racha», «Velocista» y «Ronda perfecta», confeti |
| Actividad de clasificar, favoritos, filtros, orden y ficha modal | Correcto |
| Sin conexión a las APIs | Muestra los datos incluidos y lo indica en pantalla |
| Navegación entre páginas dentro del visor de Claude | Correcto |

Pendiente de comprobar con internet: la respuesta real de Wikipedia y Open Trivia DB (el entorno de pruebas no tenía acceso a esos sitios).

## 12. Publicarlo en GitHub Pages

1. Crear un repositorio público en GitHub llamado `aprendizaje-con-videojuegos`.
2. Subir todos los archivos de esta carpeta (arrastrándolos en la web de GitHub o con `git add .`, `git commit` y `git push`).
3. En el repositorio: **Settings → Pages → Build and deployment → Deploy from a branch**, rama `main` y carpeta `/ (root)`.
4. En uno o dos minutos el sitio queda en `https://rinn-png.github.io/aprendizaje-con-videojuegos/`, con las APIs funcionando en vivo.
5. Agregar ese enlace en la sección «About» del repositorio y en el README.

## 13. Posibles mejoras

- Tabla de puntajes compartida entre visitantes con un servicio como Firebase o Supabase.
- Más preguntas en `datos.js` y niveles de dificultad por tema.
- Traducción automática de la trivia en vivo, que hoy llega en inglés.
- Pruebas automáticas en el repositorio con GitHub Actions.
