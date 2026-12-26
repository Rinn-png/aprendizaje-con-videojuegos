# El aprendizaje con videojuegos

Sitio web de 4 páginas sobre un proyecto de investigación: cómo los videojuegos, los juegos serios y la gamificación favorecen la motivación y el aprendizaje. El sitio también está gamificado: leer, jugar y explorar da experiencia (XP), sube de nivel y desbloquea insignias.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Bootstrap 5.3](https://img.shields.io/badge/Bootstrap_5.3-7952B3?logo=bootstrap&logoColor=white)
![APIs REST](https://img.shields.io/badge/APIs-Wikipedia_·_Open_Trivia_DB-2563d9)

**🔗 Sitio en vivo:** https://rinn-png.github.io/aprendizaje-con-videojuegos/

![Página de inicio](docs/capturas/inicio.jpg)

## Qué hace

| Página | Funciones |
|---|---|
| **Inicio** (`index.html`) | Ilustración pixel art hecha con código, cifras animadas, avance del visitante en cada página, pregunta del día y perfil con nivel e insignias. |
| **Investigación** (`investigacion.html`) | Conceptos, actividad para clasificar ejemplos, datos de México, gráfica de tamaños del efecto, institución consultada, carrusel de casos de éxito con filtros, conclusiones y fuentes en APA con botón para copiar. Menú de secciones con ScrollSpy y marca de secciones leídas. |
| **Juega** (`juega.html`) | Reto de preguntas dentro de una consola dibujada en CSS: 3 modos (banco propio, API en vivo e IA), dificultad, temporizador, vidas, rachas, puntuación, 12 insignias, estadísticas y tabla de puntajes. |
| **Catálogo** (`catalogo.html`) | 12 juegos educativos con búsqueda, filtros por área, orden, favoritos y ficha en ventana modal con resumen en vivo de Wikipedia. Buscador de cualquier juego en Wikipedia. |

| Reto | Investigación | Catálogo |
|---|---|---|
| ![Reto](docs/capturas/juega.jpg) | ![Investigación](docs/capturas/investigacion.jpg) | ![Catálogo](docs/capturas/catalogo.jpg) |

Diseño adaptable a celular y con tema claro u oscuro automático:

![Vista en celular](docs/capturas/movil.jpg)

> Las capturas se tomaron sin conexión a internet, por eso el catálogo muestra la descripción incluida en lugar del resumen en vivo.

## Tecnologías

- **HTML5** semántico con atributos de accesibilidad (ARIA, enlace para saltar al contenido, foco visible).
- **CSS3**: variables, `light-dark()` para el tema oscuro, `clamp()` para tipografía fluida, Grid y Flexbox, animaciones que se desactivan con `prefers-reduced-motion`.
- **JavaScript** sin frameworks: módulos con funciones autoejecutables, `fetch` con `AbortController`, `IntersectionObserver`, `localStorage`, `CustomEvent`, Web Audio API y Canvas.
- **Bootstrap 5.3.3** local: navbar colapsable, rejilla, ScrollSpy, Collapse, Modal, Toast, Progress, grupos de botones, switch y spinner.
- **APIs REST** públicas: Wikipedia REST API, Wikipedia Action API y Open Trivia DB.
- **Python** para generar la ilustración pixel art (`herramientas/pixel_art.py`).

## Cómo verlo

```bash
git clone https://github.com/Rinn-png/aprendizaje-con-videojuegos.git
cd aprendizaje-con-videojuegos
# Abre index.html en el navegador (doble clic) o usa un servidor local:
python3 -m http.server 8000   # y entra a http://localhost:8000
```

No necesita instalación: Bootstrap y las fuentes vienen incluidos. Solo las APIs en vivo necesitan internet; si no responden, el sitio usa los datos de `js/datos.js` y lo indica en pantalla.

## Estructura

```
├── index.html · investigacion.html · juega.html · catalogo.html
├── estilos/        general.css (todo el sitio) + un CSS por página + fuentes.css
├── js/             datos.js · comun.js (código compartido) + un JS por página
├── librerias/      bootstrap/ (CSS y JS 5.3.3)
├── fuentes/        Pixelify Sans y Nunito Sans (woff2, licencia OFL)
├── herramientas/   pixel_art.py (genera la ilustración de la portada)
└── docs/           DOCUMENTACION.md y capturas/
```

La explicación completa del código, línea por línea en las partes importantes, está en **[docs/DOCUMENTACION.md](docs/DOCUMENTACION.md)**.

## Autor

**Ricardo Enrique Rincón Aldama**, estudiante de Ingeniería en Sistemas Computacionales, Tecnológico de Estudios Superiores de Cuautitlán Izcalli (TESCI).
Proyecto de la asignatura Taller de Investigación II, 2026.

## Créditos y licencias de terceros

- [Bootstrap](https://getbootstrap.com/) 5.3.3, licencia MIT.
- Fuentes [Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans) y [Nunito Sans](https://fonts.google.com/specimen/Nunito+Sans), licencia SIL Open Font License.
- Textos de [Wikipedia](https://es.wikipedia.org/) y preguntas de [Open Trivia DB](https://opentdb.com/), licencia CC BY-SA 4.0.
- Desarrollo y documentación con apoyo de Claude (Anthropic).
