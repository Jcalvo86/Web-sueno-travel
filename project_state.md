# Estado del Proyecto - Sueño Travel Chile (Web)

Este archivo (`project_state.md`) sirve como el **contexto temporal y registro de estado** del proyecto. 
**Todo agente que trabaje en este repositorio debe leer este archivo al iniciar una sesión** y actualizarlo al finalizar con las decisiones tomadas y los cambios realizados, para mantener un historial coherente y evitar generar código que no se alinee con las directivas establecidas.

---

## 1. Información General del Proyecto
- **Nombre:** Sueño Travel Chile (Sitio Web Público)
- **Arquitectura y Stack Tecnológico:** 
  - HTML5 estático (Vanilla).
  - JavaScript Vanilla (sin frameworks pesados).
  - Tailwind CSS para maquetado principal.
  - CSS personalizado (`styles.css` / `style.css`) para elementos clásicos/específicos.

## 2. Reglas Estrictas (Extraídas de `AGENTS.md`)
- **Maquetación:** SIEMPRE usar HTML5 semántico y clases de Tailwind CSS. NUNCA usar estilos en línea si existe una clase de Tailwind.
- **Componentes JS:** Reutilizar componentes globales inyectados por JS (ej. `global-header.js`). No duplicar lógica de navegación o modales en cada archivo HTML.
- **Internacionalización (i18n):** NUNCA "hardcodear" textos en español o inglés directamente en los HTML. SIEMPRE extraerlos al archivo `locales/es.json` y usar los atributos `data-i18n` y `data-i18n-ns`. Tras modificar `es.json`, se debe recordar ejecutar `node scripts/auto-translate.js` para generar el inglés.

## 3. Directrices de Diseño (Extraídas de `DESIGN.md`)
- **Estética:** Elegancia atemporal, inspiración en destinos de viaje (tonos de mar, desierto, mármol), baja densidad visual y alto espacio en blanco.
- **Paleta Tailwind Principal:**
  - `primary`: `#091524` (Azul Noche Profundo)
  - `secondary`: `#7F5621` (Marrón Dorado / Bronce)
  - `secondary-fixed`: `#FFDDB9` (Crema Arena Clara)
  - `background` / `surface`: `#FBF9F8` (Blanco Hueso / Nácar)
- **Tipografía (Tailwind):** Títulos en `BJ Cree` o `Manrope` (extrabold/bold). Textos en `Plus Jakarta Sans` (regular).
- **Animaciones:** Efectos parallax suaves, transiciones de `300ms` para interacciones (hovers).

---

## 4. Registro de Decisiones y Cambios Recientes (Actualizar en cada sesión)

### [2026-10-04] - Sesión Actual
- **Estado:** Creación del archivo `project_state.md`.
- **Decisión:** Se establece este documento como punto de referencia obligatorio para las sesiones de los agentes con el objetivo de mantener la coherencia del diseño y las normativas del código (como i18n y el uso de Tailwind).
- **Estado (SEO/AEO):** Se ha diseñado y presentado el plan completo de SEO y AEO (`PLAN_SEO_AEO.md`).
- **Decisión (SEO/AEO):** Iniciamos la Fase 1 y 2 creando el módulo `src/js/seo-manager.js` para la inyección dinámica de metaetiquetas en el cliente y esquemas de datos estructurados (JSON-LD). Implementado en `viaje.js` y `destino.html`.
- **Estado (Sitemap):** Se ha completado la Fase 4, creando una API Serverless en Vercel (`api/sitemap.js`) conectada a Firebase REST API para indexar todas las rutas dinámicas, junto con una regla rewrite en `vercel.json` para servirlo en `/sitemap.xml`.

### [2026-10-16] - Sesión Actual
- **Estado (Component Specs & Design System):** Definición del estándar conceptual para fichas técnicas de interfaz (`Component Specs`).
- **Decisión:** Creación del archivo `.agents/components_library/COMPONENT_SPEC_CHECKLIST.md` como rúbrica de calidad ponderada (100 puntos) para validar si una especificación de componente está lista para producción (abarcando tokens, punchout ring, fallbacks, accesibilidad A11y, API tipada y código de referencia).
- **Actualización:** Vinculación de `AvatarGroup.md` y `COMPONENT_SPEC_CHECKLIST.md` en el catálogo principal `.agents/components_library/SKILL.md`.

### [2026-10-18] - Sesión Actual
- **Estado (SEO & Estructura):** Auditoría técnica global completada (estructura, arquitectura, SEO/AEO, diseño y rendimiento).
- **Decisión (Sitemap & Robots):** Corrección de `api/sitemap.js` para reemplazar la ruta obsoleta `/sobre-nosotros.html` por la página oficial `/conocenos.html`, e inclusión de `/itinerarios.html`.
- **Acción (Robots.txt):** Creación del archivo `robots.txt` en la raíz enlazado a `https://suenotravel.cl/sitemap.xml` y protegiendo `/controlpanel/`.
- **Acción (Depuración de Enlaces):** Actualización de enlaces en `itinerario-egipto-el-legado-de-los-faraones.html` y `PLAN_SEO_AEO.md` para apuntar a `conocenos.html`.
- **Limpieza de Archivos Legados:** Archivo/eliminación de `inicio.html` y `sobre-nosotros.html` para evitar colisiones y contenido desactualizado en la raíz.
- **Acción (SEO & Open Graph en HTML Base):** Implementación de etiquetas canónicas (`canonical`), Open Graph (`og:title`, `og:image`, `og:url`, etc.) y Twitter Cards en todas las páginas (`index.html`, `conocenos.html`, `viajes-grupales.html`, `itinerarios.html`, `destino.html`, `viaje.html`, `articulo.html`) para garantizar previsualizaciones sociales inmediatas sin depender de JS.
- **Optimización de Rendimiento en `<head>`:** Adición de `preconnect` a Google Fonts, eliminación de la familia inexistente `BJ Cree` (que causaba error 400) y de llamadas duplicadas, además de retirar `supabase-adapter.js` del frontend público.
- **Transición a Tailwind Compilado:** Creación de `tailwind.config.js` y `src/css/main.css` (unificando directivas de Tailwind con los estilos manuales de `styles.css`), configuración de scripts `build:css` en `package.json` y actualización de `DESIGN.md` con la fuente oficial `Gloock`.
- **Reemplazo Exitoso de Tailwind CDN:** Sustitución de `cdn.tailwindcss.com`, `tailwind-config.js` y estilos incrustados por la hoja estática unificada `dist/styles.css` (48 KB) en todas las páginas públicas (`index.html`, `conocenos.html`, `viajes-grupales.html`, `itinerarios.html`, `destino.html`, `viaje.html`, `articulo.html` e `itinerario-egipto-el-legado-de-los-faraones.html`).
- **Optimización y Organización de Imágenes:** Creación del pipeline en `scripts/optimize-images.js` para reescalar imágenes gigantes a máximo 1920px y comprimir a WebP con calidad 80, migración de `JessicaLagos.jfif` y `Jessica2.jfif` a `.webp` en todo el código y unificación de iconos SVG en `/Imagenes/`.
- **Unificación y Modernización del Blog / Bitácora:**
  - Creación del namespace i18n `locales/blog/es.json` y `locales/blog/en.json` con soporte completo de traducciones para el visor de artículos.
  - Actualización de `articulo.html` vinculando `src/js/i18n.js` y agregando sección dinámica de historias relacionadas ("Otras historias de nuestra bitácora").
  - Actualización de `src/js/articulo.js` con fallback robusto a `window.Glosaurio.SEED_ARTICLES`, inyección dinámica de metaetiquetas Open Graph y esquema estructurado `BlogPosting` JSON-LD vía `SEOManager`, y carga de artículos recomendados.
  - Actualización de las tarjetas de blog en `conocenos.html` para enlazar directamente al visor unificado (`articulo.html?id=egipto-magico`, `articulo.html?id=turquia`, `articulo.html?id=viajar-en-grupo`) con atributos `data-i18n` completos.
  - Actualización de `global-header.js` para mantener activa la pestaña "Conócenos" al navegar dentro de `articulo.html`.
  - Configuración de redirecciones permanentes 301 en `vercel.json` y meta refreshes de fallback en los archivos estáticos legacy (`egipto-magico.html`, `turquia.html`, `viajar-en-grupo.html`) hacia el visor dinámico.
  - Inclusión de las rutas dinámicas del blog (`/articulo.html?id=...`) y colección `cms_posts` en el generador serverless `api/sitemap.js`.
- **Página Dedicada de Bitácora y Acceso desde Menú Superior:**
  - Creación de la página dedicada `blog.html` y su controlador `src/js/blog.js` con filtros por categoría (Todos, Egipto, Turquía, Viajes Grupales), estado de carga y renderizado dinámico de tarjetas conectadas al CMS y seed fallback.
  - Integración de enlace directo **"Bitácora"** en el menú superior (`global-header.js`), tanto en la barra de escritorio como en el drawer móvil, con detección de ruta activa diferenciada.
  - Actualización de `conocenos.html`: asignación de `id="bitacora"` a la sección para acceso por ancla `#bitacora` (mostrando las últimas publicaciones) y adición del botón *"Ver toda la bitácora"* hacia `blog.html`.
  - Inclusión de la URL canónica `/blog.html` en el generador serverless `api/sitemap.js`.
  - **Internacionalización completa:** Actualización en `locales/header/` y `locales/blog/` para español e inglés.

### [2026-10-19] - Sesión Actual
- **Diagnóstico (Menú Superior no responde / no navega):**
  - Al migrar a Tailwind compilado estático (`dist/styles.css`), `tailwind.config.js` no incluía los archivos JavaScript raíz (`./*.js`), omitiendo clases esenciales de interacción de `global-header.js` como `group-hover:opacity-100`, `group-hover:visible`, `group-hover:rotate-180`, `translate-x-full` y `z-[999]`.
  - Como consecuencia, los desplegables de "Viajes" y "Destinos" permanecían con `opacity: 0` y no se abrían al pasar el ratón (hover). Además, los botones de "Viajes" y "Destinos" carecían de interacción al hacer clic (carecían de `href` y de manejador de clic), lo que impedía acceder a sus enlaces tanto en escritorio como en dispositivos móviles/táctiles.
- **Acción (Configuración Tailwind & CSS Robusto):**
  - Actualización de `tailwind.config.js` agregando `"./*.js"` en la propiedad `content`.
  - Implementación de estilos CSS dedicados y puente invisible anti-cierre (`nav-dropdown-menu::before`, `nav-dropdown-group.is-open`, etc.) en `src/css/main.css` y `dist/styles.css` para garantizar funcionamiento independiente sin depender exclusivamente de utilidades purgadas.
- **Acción (Interactividad Accesible en Header Global):**
  - Actualización de `global-header.js`: soporte de apertura tanto por hover como por clic (toggle) y navegación por teclado (Escape y foco), cierre automático al hacer clic fuera del menú y atributos de accesibilidad `aria-expanded`.
  - Inclusión de resaltado activo para rutas de Viajes (`viajes-grupales.html` e `itinerarios.html`).
  - Unificación de `itinerario-egipto-el-legado-de-los-faraones.html` para utilizar el componente global inyectado `<div id="global-header"></div>`.

### [2026-10-21] - Sesión Actual
- **Acción (Entorno de Desarrollo Unificado):** Se agregó el script `"dev": "npm run build:css && npm run dev --prefix controlpanel"` en el `package.json` raíz para compilar el CSS de Tailwind y levantar con un solo comando (`npm run dev`) tanto la web pública (`http://localhost:5173/index.html`) como el Control Panel (`http://localhost:5173/controlpanel/index.html`) a través del servidor Vite.
- **Corrección (Hero Responsive & Logo oculto tras el Header):**
  - Al reducir el ancho de pantalla o en resoluciones medianas/móviles, el texto del Hero ("Tu Próximo Destino Comienza Aquí") se distribuía en varias líneas incrementando la altura total del bloque centrado (`flex items-center`), lo que empujaba el logo hacia arriba y lo ocultaba detrás del header fijo (`h-20` / 80px).
  - Se implementó la clase `.hero-home-section` en `src/css/main.css` y `dist/styles.css` con padding superior calculado (`calc(5rem + 1.5rem)` a `calc(5rem + 2.5rem)`) y altura mínima flexible (`min-h-[85vh]` / `min-h-[80vh]`).
  - Se ajustó la tipografía del H1 en `index.html` para ser responsive (`text-3xl sm:text-4xl md:text-5xl lg:text-[56px]`), junto con el tamaño y márgenes del badge del logo, asegurando un espaciado limpio en cualquier resolución.

- **Ajuste de Escala Visual (Logo Sutil en Hero y Header):**
  - Se sustituyó el contenedor rectangular pesado del logo en el Hero de `index.html` (`h-20`, `p-4`, `shadow-lg`) por una píldora minimalista y sutil (`h-7 sm:h-8` con `px-4 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-white/40 shadow-sm`), devolviendo el protagonismo al titular de lujo.
  - Se calibró también el logo de la barra de navegación superior en `global-header.js` a `h-8 md:h-9` para mantener una estética ligera y proporcionada en todo el sitio.

- **Ajuste de Escala Visual (Reducción del Logo a 1/3 con Regla CSS Dedicada):**
  - En la imagen anterior, al no estar purgada la clase utilitaria `h-7`, el SVG se expandía a su ancho por defecto. Se implementó la clase blindada `.hero-logo-badge` en `src/css/main.css` y `dist/styles.css` con `height: 26px !important` y `max-width: 80px !important`, reduciendo el tamaño a exactamente un tercio de los 80px originales.
  - Se añadieron además atributos explícitos `width="75"` y `height="26"` en `index.html` para evitar saltos de layout (CLS).

- **Corrección de Carga en Blanco y Placeholders i18n (`viajes-grupales.html` e `itinerarios.html`):**
  - **Causa Raíz de Placeholders:** El atributo `data-page-ns="itineraries"` requería el namespace `itineraries`, pero la carpeta `locales/itineraries/` no existía (`404`). Además, la función `applyTranslations()` sobrescribía los textos del DOM con la clave raw en lugar de preservar el texto en español si faltaba la traducción. En el footer, al tener `data-i18n-ns="home"`, el namespace `home` no se precargaba fuera de la página de inicio.
  - **Causa Raíz del Salto de Carga:** El contenedor `#itineraries-grid` comenzaba vacío y sin altura (provocando que el footer se subiera debajo del título), y el `<script>` de carga estaba erróneamente ubicado dentro de la cuadrícula sin cerrar las etiquetas `</div>` ni `<main>`.
  - **Acciones:**
    1. Creación de los archivos oficiales de traducción [locales/itineraries/es.json](file:///c:/andreia/Web-sueno-travel/locales/itineraries/es.json) y [locales/itineraries/en.json](file:///c:/andreia/Web-sueno-travel/locales/itineraries/en.json).
    2. Actualización de [src/js/i18n.js](file:///c:/andreia/Web-sueno-travel/src/js/i18n.js) para precargar permanentemente `['header', 'home']`, proteger el DOM de sobrescrituras con claves raw y exportar `applyTranslations()`.
    3. Integración de 3 tarjetas skeleton (`animate-pulse`) en [viajes-grupales.html](file:///c:/andreia/Web-sueno-travel/viajes-grupales.html) y cierre semántico de etiquetas para garantizar una transición visual fluida y sin CLS.

- **Estandarización Global del Footer (`components/footer.html`):**
  - Se auditó la presencia y estructura del pie de página en todo el sitio web.
  - Se constató que `index.html`, `viaje.html`, `blog.html`, `articulo.html`, `viajes-grupales.html` e `itinerarios.html` cargaban dinámicamente `components/footer.html` (estilo cálido Crema Almendra `#efdfd1` con WhatsApp, correo y redes).
  - En contraste, `conocenos.html` contenía una copia estática manual desincronizada, y `destino.html` tenía un footer antiguo oscuro (`bg-primary text-white`) con columnas diferentes.
  - Se unificaron `conocenos.html` y `destino.html` para inyectar dinámicamente el componente estándar `components/footer.html` con traducción automática `applyTranslations()`, logrando coherencia al 100% en todo el sitio web.

- **Resolución de Placeholders Residuales en `itinerarios.html`:**
  - En las tarjetas de itinerarios figuraba `card.viewProgram` como texto sin traducir. Se agregaron las definiciones `"pageTitle"`, `"card.viewProgram": "Ver Programa"`, `"empty"` y `"error"` en [locales/itineraries/es.json](file:///c:/andreia/Web-sueno-travel/locales/itineraries/es.json) y su contraparte en inglés en [locales/itineraries/en.json](file:///c:/andreia/Web-sueno-travel/locales/itineraries/en.json).
  - Se blindó la función `t()` en [src/js/i18n.js](file:///c:/andreia/Web-sueno-travel/src/js/i18n.js) para que devuelva `null` cuando una clave no exista, permitiendo que las expresiones JavaScript con fallback (`t(...) || 'Texto Default'`) se ejecuten siempre sin mostrar la clave cruda.
  - Se añadieron 3 tarjetas esqueleto (`animate-pulse`) en [itinerarios.html](file:///c:/andreia/Web-sueno-travel/itinerarios.html) para mantener la misma suavidad de carga que en viajes grupales.

- **Depuración de Datos en Firebase Firestore:**
  - Se eliminó el documento de prueba obsoleto `MiXJp1KHyQLEQPGl5NpN` ("Egipto 1") de la colección `cms_products`, evitando que aparezca erróneamente en las guías de destino e itinerarios de Egipto.
  - Se confirmó que el proyecto está conectado y configurado con Firebase en [crm-config.js](file:///c:/andreia/Web-sueno-travel/crm-config.js) (`projectId: "suenotravel"`).
  - Se autenticó exitosamente la sesión de Firebase CLI con la cuenta del usuario (`jcalvo86@gmail.com`).
  - Se creó el archivo [.firebaserc](file:///c:/andreia/Web-sueno-travel/.firebaserc) vinculando automáticamente el proyecto a `suenotravel`.
  - Se inspeccionó y confirmó la base de datos Firestore activa: `projects/suenotravel/databases/(default)` (Modo: `FIRESTORE_NATIVE`, Edición: `STANDARD`, Región: `nam5`).
  - Se comprobó la accesibilidad total a las colecciones de datos: `location` (34 docs), `travel` (4 viajes), `cms_products` (2 productos) y `cms_posts` (2 artículos).

- **Corrección de Carga Infinita en `destino.html`:**
  - **Causa Raíz Principal (Error Fatal de Sintaxis):** En [destino.html](file:///c:/andreia/Web-sueno-travel/destino.html), la constante `const heroBg` estaba redeclarada dos veces dentro de la misma función `renderDestination` (línea 368 y 428). Esto disparaba un `Uncaught SyntaxError: Identifier 'heroBg' has already been declared` al momento de compilar el módulo `<script type="module">`, bloqueando por completo la ejecución de todo el script y dejando el spinner girando indefinidamente.
  - **Causa Secundaria (Timing de Ejecución):** Se utilizaba `window.onload = loadDestinationData;` dentro de un script de tipo módulo. En navegadores modernos o bajo Vite dev server, el evento `load` ya se había disparado antes de resolver las importaciones del módulo, por lo que la función nunca se invocaba.
  - **Dependencia y Seguridad de Slugs:** Se vinculó el script global `app.js` en el `<head>` y se añadió fallback `window.generateSlug ? window.generateSlug(...) : encodeURIComponent(...)` para evitar excepciones al renderizar tarjetas de itinerarios sugeridos.
  - **Internacionalización (i18n):** Se crearon los diccionarios oficiales [locales/destination/es.json](file:///c:/andreia/Web-sueno-travel/locales/destination/es.json) y [locales/destination/en.json](file:///c:/andreia/Web-sueno-travel/locales/destination/en.json) y se validaron con `node scripts/auto-translate.js`.
  - **Control de Ciclo de Vida:** Se reemplazó la asignación a `window.onload` por una comprobación resiliente de `document.readyState` y suscripción al evento `languageChanged`.

- **Reestructuración de "Viajes" en 3 Modalidades Bien Diferenciadas:**
  - **Diagnóstico:** Anteriormente el menú "Viajes" dividía entre "Viajes Grupales" e "Itinerarios", lo cual no reflejaba con claridad las 3 modalidades reales de viaje que ofrece la agencia (Viajes en Grupo acompañados desde Chile, Viajes a Medida privados, y Grupos Abiertos internacionales en destino), dejando "Itinerarios" como un concepto confuso al lado de los viajes grupales.
  - **Decisión de Arquitectura y Nomenclatura:** Se consolidaron las 3 modalidades oficiales:
    1. **Viajes en Grupo** (`viajes-grupales.html`): Grupos exclusivos con fechas fijas, cupos limitados y un Tour Leader de Sueño Travel que viaja desde Chile y acompaña al grupo durante todo el recorrido.
    2. **Viajes a Medida** (`viajes-a-medida.html`): Itinerarios privados diseñados paso a paso con el operador según gustos, días e intereses del viajero.
    3. **Grupos Abiertos** (`grupos-abiertos.html`): Salidas en fechas fijas donde el viajero llega por su cuenta (con asistencia en pasajes aéreos de Sueño Travel) y se integra en destino a un grupo internacional con guía en español.
    4. **Itinerarios Sugeridos** (`itinerarios.html`): Biblioteca y catálogo de programas prediseñados de inspiración, accesible dentro del menú "Viajes" mediante un separador visual y desde las páginas de A Medida y Grupos Abiertos.
  - **Actualización de Navegación Global (`global-header.js`):**
    - Desplegable de escritorio y drawer móvil actualizados con las 3 modalidades + enlace a todos los itinerarios.
    - Detección activa de ruta y apertura por hover y clic para `viajes-grupales.html`, `viajes-a-medida.html`, `grupos-abiertos.html` e `itinerarios.html`.
    - Expansión de `openContactModal` para soportar el contexto `open-group` con mensajes predefinidos en el formulario.
  - **Páginas Creadas y Actualizadas:**
    - `viajes-grupales.html`: Hero reforzado, sección explicativa de 3 pilares del grupo acompañado (Tour leader desde Chile, itinerario riguroso, cupos limitados) y badge en tarjetas de salida.
    - `viajes-a-medida.html`: Nueva página con proceso de co-diseño en 4 pasos, tarjetas de programas de inspiración y formulario/CTA de cotización personalizada.
    - `grupos-abiertos.html`: Nueva página con infografía paso a paso (Vuelo a destino + Asistencia en pasajes + Integración al grupo), ventajas comparativas y listado dinámico de circuitos regulares.
    - `itinerarios.html`: Banner superior interactivo aclarando cómo vivir cada itinerario en cualquiera de las 3 modalidades.
    - `index.html` + `components/modalidades-viaje.html`: Nueva sección de alto impacto en el Home ("3 Formas de Viajar con Nosotros") con 3 tarjetas interactivas enlazando a cada sección.
  - **Internacionalización y SEO:**
    - Nuevos diccionarios y claves en `locales/header/`, `locales/home/` y `locales/itineraries/` para español e inglés.
    - Sincronización automática validada con `node scripts/auto-translate.js`.
    - Indexación de las nuevas rutas en `api/sitemap.js` y redirección permanente 301 de `/egipto-a-medida.html` a `/viajes-a-medida.html` en `vercel.json`.
    - Compilación minificada de CSS ejecutada con `npm run build:css`.

  - **Ajuste de Escala Visual en Menú Desplegable "Viajes":**
    - Se amplió el ancho del menú flotante de `w-56` (224px) a `w-64` (256px), se agregó `whitespace-nowrap` a cada enlace y se ajustó el espaciado a `px-5 py-2.5 rounded-2xl shadow-xl`.
    - Esto evita que los textos largos ("Viajes en Grupo", "Viajes a Medida", "Grupos Abiertos", "Todos los Itinerarios") se quiebren en dos renglones apretados, permitiendo una lectura limpia en una sola línea con márgenes holgados y estética de lujo.

  - **Mejora de Legibilidad y Contraste en Cabeceras Hero:**
    - Se calibró el contraste visual en las cabeceras de `grupos-abiertos.html`, `viajes-a-medida.html`, `viajes-grupales.html` e `itinerarios.html`.
    - Se incrementó la profundidad del degradado oscuro (`from-primary/80 via-primary/60 to-primary/95` más un velo base `bg-primary/20`), eliminando el lavado que generaban las fotografías con textura clara (ruinas, casitas y columnas).
    - Se añadieron sombras cinematográficas suaves (`drop-shadow-[0_3px_12px_rgba(0,0,0,0.8)]` en H1 y `drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]` en subtítulos) para garantizar que las letras blancas resalten con máxima nitidez.
    - Se transformaron los badges superiores a contenedores de alto contraste (`bg-primary/90 text-white border border-white/25 shadow-lg`).

  - **Resolución de Duplicación y Visualización de las 3 Modalidades en cada Itinerario (`viaje.html`):**
    - **Causa Raíz de Duplicación:** Al iniciar la vista, `loadTripData()` se ejecutaba en `DOMContentLoaded` y simultáneamente `i18n.js` disparaba el evento `languageChanged`, ejecutando una segunda llamada concurrente a `renderDepartures()`. Ambas llamadas esperaban de forma asíncrona a `DataSource.getItems('departure')` y luego ambas insertaban sus tarjetas en el DOM, duplicando las fechas y tarjetas privadas.
    - **Solución Técnica:** Se implementó un semáforo de concurrencia (`isTripLoading` / `pendingTripReload`) en `src/js/viaje.js` y se pasó la limpieza `grid.innerHTML = ''` inmediatamente antes de la inserción síncrona en el DOM con deduplicación por ID.
    - **Estructuración de las 3 Modalidades por Itinerario:**
      1. *Viaje en Grupo Acompañado (Cerrado):* Muestra la fecha exacta de salida, cupos disponibles, badge *"Acompañado desde Chile"* y botón *"Reservar Cupo"*. Si no hay salida activa, muestra estado en preparación con botón *"Consultar Próxima Salida"*.
      2. *Viaje Privado a Medida (Propio):* Muestra badge *"100% Personalizado"*, explicación de chofer y guías privados con fechas a elección y botón *"Cotizar a Medida"*.
      3. *Grupo Abierto Internacional:* Muestra badge *"Súmate en Destino"*, explicación de fechas regulares con asistencia en pasajes aéreos y botón *"Consultar Fechas de Grupo Abierto"*.
    - Sincronización automática de i18n (`locales/trip/es.json` y `en.json`) y compilación en `dist/styles.css`.
    - Servidor Vite levantado y validado en `http://localhost:5175/`.

  - **Ajuste de Redacción en 'Viajes a Medida' (Eliminación de chofer y guías privados):**
    - Se eliminó la mención explícita a *"chofer y guías privados"* en todas las descripciones de Viajes a Medida / Viaje Privado en `src/js/viaje.js`, `viajes-a-medida.html`, `itinerarios.html`, `components/modalidades-viaje.html` y en los diccionarios de i18n (`locales/trip/`, `locales/itineraries/`, `locales/home/` tanto en español como en inglés).
    - La redacción ahora se enfoca en la flexibilidad, personalización de ritmo, hoteles y experiencias a gusto del viajero.

  - **Optimización y Reemplazo de Imágenes en Alta Definición para Grecia y Turquía (`#que-visitar` en `index.html`):**
    - **Diagnóstico:** Las imágenes de fondo del carrusel interactivo en la sección "¿Qué Visitar?" de la home cargaban enlaces externos de vista previa de Google AIDA y una URL de Unsplash limitada a `w=600`, provocando pixelación y pérdida de calidad en pantallas de escritorio grandes.
    - **Solución y Reemplazo de Recursos:** Se sustituyeron por archivos WebP locales de resolución completa (1920x1280 / Full HD y calidad 82-85):
      - **Grecia:**
        1. Acrópolis de Atenas: `Imagenes/athens-the-parthenon-on-the-acropolis-2026-03-25-22-47-31-utc.webp` (1920x1280)
        2. Santorini al Atardecer: `Imagenes/santorini-greece-2026-03-24-14-11-27-utc.webp` (1920x1441)
        3. Delos Sagrado: `Imagenes/grecia-constantinos-kollias.webp` (1920x1280)
        4. Islas Griegas: `Imagenes/grecia-johnny-africa.webp` (1920x1440)
      - **Turquía:**
        1. Magia de Estambul: `Imagenes/blue-mosque-in-istanbul-2026-03-17-19-36-03-utc.webp` (1920x1280)
        2. Capadocia en Globo: `Imagenes/balloons-in-love-valley-cappadocia-flights-in-go-2026-03-18-04-25-34-utc.webp` (1920x1280)
        3. Éfeso Antiguo: `Imagenes/efeso-biblioteca-celso.webp` (1920x1336, fachada de la Biblioteca de Celso optimizada en WebP)
        4. Hagia Sophia al Atardecer: `Imagenes/evening-view-of-hagia-sophia-in-istanbul-2026-03-23-22-59-29-utc.webp` (1920x1231)
    - **Mejora Adicional:** Se actualizaron también las imágenes de respaldo `FALLBACK_IMAGES` en `src/js/home.js` con estos mismos recursos WebP de alta definición y se blindó el formateo de destinos en `fetchActiveTrips()`.

  - **Corrección de Duración Errónea (1 Día) en "Egipto y Turquía":**
    - **Causa Raíz:** En la colección Firestore `travel`, el documento de *Egipto y Turquía* (`UM92J1UeKg6kMZAvUq5C`) tenía el campo legado `durationDays` configurado erróneamente en `1` (y `durationNights: 0`), a pesar de tener `duration_days: 16` y 16 días completos detallados en su itinerario. En el código del frontend, las tarjetas leían prioritariamente `trip.durationDays || trip.duration_days`, evaluando `1` como valor verdadero y mostrando "1 Día" en todas las vistas.
    - **Corrección en Base de Datos:** Se actualizó el documento en Firestore vía REST API estableciendo `durationDays: 16` y `durationNights: 15`.
    - **Blindaje Resiliente en Frontend:** Se implementó una lógica de cálculo unificada y resiliente `Math.max(Number(duration_days) || 0, Number(durationDays) || 0, trip.itinerary?.length || 0)` en [itinerarios.html](file:///c:/andreia/Web-sueno-travel/itinerarios.html), [viajes-grupales.html](file:///c:/andreia/Web-sueno-travel/viajes-grupales.html), [viajes-a-medida.html](file:///c:/andreia/Web-sueno-travel/viajes-a-medida.html), [grupos-abiertos.html](file:///c:/andreia/Web-sueno-travel/grupos-abiertos.html), [destino.html](file:///c:/andreia/Web-sueno-travel/destino.html), [src/js/home.js](file:///c:/andreia/Web-sueno-travel/src/js/home.js) y [src/js/viaje.js](file:///c:/andreia/Web-sueno-travel/src/js/viaje.js). De esta manera, el sistema siempre toma la duración real más precisa aun si un campo numérico secundario estuviera desfasado.

  - **Eliminación de Números de Teléfono y Presentación de Dirección:**
    - **Diagnóstico:** En el pie de página global (`components/footer.html`) y archivos estáticos asociados se mostraba un número de teléfono (`+20 111 057 2308` / `+56 9 9999 8888`), en lugar de la dirección oficial de la agencia.
    - **Solución:** Se retiraron todos los números telefónicos impresos y se reemplazaron por la dirección corporativa: `"Santiago, Chile / El Cairo, Egipto"`, acompañada del icono de ubicación (`fa-location-dot`) y de la cuenta de correo oficial `contacto@suenotravel.cl`.
    - **Internacionalización:** Se añadió la clave `"footer.direccion"` en [locales/home/es.json](file:///c:/andreia/Web-sueno-travel/locales/home/es.json) y [locales/home/en.json](file:///c:/andreia/Web-sueno-travel/locales/home/en.json), validado con `node scripts/auto-translate.js`.

### [2026-10-28] - Sesión Actual
- **Incorporación de Susana Cutire y Tarjetas Expandibles de Equipo (`conocenos.html`):**
  - **Requerimiento:** Agregar a una segunda persona (Susana Cutire, "Tu acompañante de viaje") junto a Jessica Lagos en la sección "Conócenos", incorporando la capacidad interactiva de hacer clic en cada tarjeta para extender y contraer información detallada con animación fluida.
  - **Corrección de Imagen Rota:** Se corrigió la ruta del avatar de Jessica en `conocenos.html` (de `Imagenes/Jessica.jpeg` que provocaba imagen rota a `Imagenes/Jessica.webp`), añadiendo además un contenedor de respaldo estilizado con iniciales `JL`.
  - **Diseño de Avatar y Tarjeta de Susana Cutire:** Se integró la tarjeta de Susana Cutire con soporte para imagen `Imagenes/Susana.webp` y fallback automático con iniciales `SC` en tono bronce/dorado (`bg-secondary/15 text-secondary border-2 border-secondary/20`).
  - **Interactividad y Animación Robusta:** 
    - Implementación de `.card-expandable-content` con animación moderna de CSS grid (`grid-template-rows: 0fr` a `1fr`), permitiendo una transición de altura dinámica y fluida sin alturas fijas.
    - Soporte de apertura/cierre por clic en toda la tarjeta y por teclado (`Enter` / `Space`), rotación fluida de 180° del chevron y alternancia de etiqueta ("Conoce más" / "Ver menos").
    - Escucha del evento `languageChanged` para mantener las etiquetas sincronizadas al cambiar de idioma.
  - **Internacionalización Completa (i18n):**
    - Extracción de todas las cadenas de texto (nombres, cargos, lemas, biografías detalladas y botones) a [locales/conocenos/es.json](file:///c:/andreia/Web-sueno-travel/locales/conocenos/es.json) y su traducción completa al inglés en [locales/conocenos/en.json](file:///c:/andreia/Web-sueno-travel/locales/conocenos/en.json).
  - **Integración de Fotos de Perfil Oficiales:**
    - Se procesaron y optimizaron en formato WebP (calidad 85) las fotografías de perfil provistas por el usuario:
      - Foto de Jessica Lagos (en templos de Egipto con gafas de sol redondas): guardada en `Imagenes/Jessica-perfil.webp`.
      - Foto de Susana Cutire (con visera y gafas oscuras frente a las pirámides): guardada en `Imagenes/Susana.webp`.
    - Ambas fotos quedan perfectamente integradas en los avatares circulares de las tarjetas expandibles en `conocenos.html`.
  - **Actualización de Cargos Oficiales:**
    - Jessica Lagos: Cambiado a `"Fundadora y Directora Chile"`.
    - Susana Cutire: Cambiado a `"Travel Planner"`.
    - Sincronizado en `conocenos.html`, `locales/conocenos/es.json` y `locales/conocenos/en.json`.
  - **Compilación de Estilos:** Se ejecutó `npm run build:css` generando el archivo optimizado [dist/styles.css](file:///c:/andreia/Web-sueno-travel/dist/styles.css).

### [2026-11-23] - Sesión Actual
- **Fondos Fotográficos en Tarjetas de Modalidades (`components/modalidades-viaje.html`):**
  - **Optimización de Imágenes:** Conversión a WebP mediante `sharp` (calidad 82, máx. 1600px, conservando los originales) de `Imagenes/Viaje_grupo.jpeg` -> `Imagenes/viaje_grupo.webp` (146.418 bytes), `Imagenes/viaje_pareja.jpeg` -> `Imagenes/viaje_pareja.webp` (289.372 bytes) e `Imagenes/Viaje_paises.jfif` -> `Imagenes/viaje_paises.webp` (169.918 bytes).
  - **Actualización Visual:** Rediseño de las 3 tarjetas (`Viajes en Grupo`, `Viajes a Medida` y `Grupos Abiertos`) en [components/modalidades-viaje.html](file:///d:/andreia/Web-sueno-travel/components/modalidades-viaje.html) con layout en 2 zonas fundidas: fotografía superior nítida con encuadre calibrado (`object-[50%_72%]`, `object-[50%_58%]` y `object-[50%_45%]`), degradado inferior (`h-28`) hacia `bg-primary` y área de texto/CTA separada sobre fondo sólido oscuro, manteniendo intactos los atributos `data-i18n`.
  - **Compilación de Estilos:** Recompilación de [dist/styles.css](file:///d:/andreia/Web-sueno-travel/dist/styles.css) con `npm run build:css`.
- **Estructura de Precios Escalable por Viaje (`pricing_options`):**
  - **Base de Datos (Firestore):** Adición del arreglo opcional `pricing_options` en `travel` y carga inicial en *Egipto y Turquía* (`UM92J1UeKg6kMZAvUq5C`): `Tour completo` (`4400 USD`) y `Tour + pasajes` (`6900 USD`). Viajes sin precios continúan sin mostrar `$0`.
  - **Control Panel (`controlpanel/`):** Soporte de `pricingOptions` / `pricing_options` en `formDefaults.js`, `buildPayload.js`, `CRMControlPanel.jsx` y editor dinámico en `TravelFormEditor.jsx` con botón de plantilla estándar (*Tour completo / Tour + pasajes*). Validado con `npm run build --prefix controlpanel`.
  - **Web Pública, i18n y SEO:** Bloque informativo unificado de tarifas debajo de las 3 modalidades en [components/viaje/viaje-departures.html](file:///d:/andreia/Web-sueno-travel/components/viaje/viaje-departures.html) y [src/js/viaje.js](file:///d:/andreia/Web-sueno-travel/src/js/viaje.js) (con nota *"Valores por persona en base a habitación doble"*, sin botones duplicados), auto-scroll al título del día al expandir el itinerario en `src/js/viaje.js`, eliminación de las 3 tarjetas de características (*Cultura Viva*, *Lujo Superior*, *Guía Privado*) en [components/viaje/viaje-overview.html](file:///d:/andreia/Web-sueno-travel/components/viaje/viaje-overview.html) y carga de descripción bilingüe (`description`/`overview`) en Firestore para *Egipto y Turquía*, unificación de imágenes (`viaje_grupo.webp`, `viaje_pareja.webp`, `viaje_paises.webp`) en las tarjetas de modalidades, ofertas `Offer` JSON-LD en [src/js/seo-manager.js](file:///d:/andreia/Web-sueno-travel/src/js/seo-manager.js), badge `"Desde USD ..."` en [itinerarios.html](file:///d:/andreia/Web-sueno-travel/itinerarios.html), [viajes-grupales.html](file:///d:/andreia/Web-sueno-travel/viajes-grupales.html), [grupos-abiertos.html](file:///d:/andreia/Web-sueno-travel/grupos-abiertos.html), [viajes-a-medida.html](file:///d:/andreia/Web-sueno-travel/viajes-a-medida.html) y [src/js/home.js](file:///d:/andreia/Web-sueno-travel/src/js/home.js), más traducciones ES/EN en `locales/`.
  - **Ajuste de Tarifas (Solo Tour completo + nota de gestión de pasajes):** Se eliminó la opción `Tour + pasajes` de la plantilla estándar en [controlpanel/editors/TravelFormEditor.jsx](file:///d:/andreia/Web-sueno-travel/controlpanel/editors/TravelFormEditor.jsx) y se agregó la nota informativa de gestión de pasajes internacionales (`pricing.flightsAssistanceNote` en `locales/trip/es.json` y `en.json`) en [src/js/viaje.js](file:///d:/andreia/Web-sueno-travel/src/js/viaje.js) cuando no hay opción con pasajes incluidos.
  - **Actualización Egipto y Turquía (Fechas, Duración, Cupos y Corrección UTC):** Se actualizó en Firestore el viaje `UM92J1UeKg6kMZAvUq5C` a **17 días / 16 noches** y su salida `CIEvwwNp5QwqDCU71cu7` del **10 al 27 de abril de 2027** con **6 cupos disponibles** (`capacity: 10`, `passengersCount/passengers_count: 4`). Se corrigió el desfase de zona horaria UTC en `formatDate()` en [src/js/viaje.js](file:///d:/andreia/Web-sueno-travel/src/js/viaje.js) y [viajes-grupales.html](file:///d:/andreia/Web-sueno-travel/viajes-grupales.html), y se añadió el indicador visual de cupos restantes (`departures.onlySpotsLeft` / `departures.spotsAvailable` en `locales/trip/`).
  - **Alineación del Mapa de Ruta (`components/viaje/viaje-overview.html`):** Se cambió `items-center` a `items-start` en la sección de resumen para alinear el mapa interactivo `#overview-map-container` con la parte superior del contenedor sin alterar los pines.
  - **Reordenamiento de Modalidades y Limpieza de Resumen (`src/js/viaje.js` y `components/viaje/viaje-info.html`):** Se reordenaron las tarjetas de `#departures-grid` a **Grupo Abierto Internacional → Viaje en Grupo Acompañado → Viaje Privado a Medida**, se eliminó el precio inline de la tarjeta grupal (y se movió el badge de cupos a `bottom-3 right-3` para evitar solapamiento), y se eliminó el bloque **Costos y Notas** dejando la sección informativa en 3 columnas equilibradas.
- **Viajes Realizados conectados a Crónicas del Blog y Comentarios de Pasajeros:**
  - **Control Panel (`controlpanel/`):**
    - Se añadió el estado `completed` ("Realizado / Viaje Completado"), el selector opcional `blogPostId` (`blog_post_id`) y la opción `useBlogCoverImage` (`use_blog_cover_image`) para usar la imagen de portada del post asociado en salidas cerradas/realizadas en [DepartureFormEditor.jsx](file:///d:/andreia/Web-sueno-travel/controlpanel/editors/DepartureFormEditor.jsx), [formDefaults.js](file:///d:/andreia/Web-sueno-travel/controlpanel/utils/formDefaults.js), [buildPayload.js](file:///d:/andreia/Web-sueno-travel/controlpanel/utils/buildPayload.js), [CRMControlPanel.jsx](file:///d:/andreia/Web-sueno-travel/controlpanel/CRMControlPanel.jsx) y [ItemsTable.jsx](file:///d:/andreia/Web-sueno-travel/controlpanel/components/ItemsTable.jsx).
    - Se extendió el selector visual de punto focal [ImageFocalPointPicker.jsx](file:///d:/andreia/Web-sueno-travel/controlpanel/components/ImageFocalPointPicker.jsx) (`cover_focus_x`, `cover_focus_y`) a todas las imágenes de portada del Control Panel: **Bitácora / Blog** ([BlogFormEditor.jsx](file:///d:/andreia/Web-sueno-travel/controlpanel/editors/BlogFormEditor.jsx)), **Viajes** ([TravelFormEditor.jsx](file:///d:/andreia/Web-sueno-travel/controlpanel/editors/TravelFormEditor.jsx)) y **Destinos** ([LocationFormEditor.jsx](file:///d:/andreia/Web-sueno-travel/controlpanel/editors/LocationFormEditor.jsx)), junto con [buildPayload.js](file:///d:/andreia/Web-sueno-travel/controlpanel/utils/buildPayload.js), [CRMControlPanel.jsx](file:///d:/andreia/Web-sueno-travel/controlpanel/CRMControlPanel.jsx) y [ItemsTable.jsx](file:///d:/andreia/Web-sueno-travel/controlpanel/components/ItemsTable.jsx).
    - En la web pública se aplica `object-position` / `background-position` con el punto focal configurado en [src/js/blog.js](file:///d:/andreia/Web-sueno-travel/src/js/blog.js), [src/js/articulo.js](file:///d:/andreia/Web-sueno-travel/src/js/articulo.js), [viajes-grupales.html](file:///d:/andreia/Web-sueno-travel/viajes-grupales.html), [src/js/viaje.js](file:///d:/andreia/Web-sueno-travel/src/js/viaje.js), [destino.html](file:///d:/andreia/Web-sueno-travel/destino.html), [itinerarios.html](file:///d:/andreia/Web-sueno-travel/itinerarios.html), [viajes-a-medida.html](file:///d:/andreia/Web-sueno-travel/viajes-a-medida.html), [grupos-abiertos.html](file:///d:/andreia/Web-sueno-travel/grupos-abiertos.html) y [src/js/home.js](file:///d:/andreia/Web-sueno-travel/src/js/home.js).
    - **Galería Dinámica por Lugares del Itinerario (`src/js/viaje.js`):** La sección *"Capturando la Eternidad"* (`#gallery-grid`) recolecta dinámicamente las fotos de los lugares visitados en el orden cronológico del itinerario, aplica su punto focal (`cover_focus_x` / `cover_focus_y`) y muestra el nombre de cada lugar.
    - **Portada Automática en Viajes Terminados (`viajes-grupales.html` y `DepartureFormEditor.jsx`):** Los viajes ya realizados (`isCompleted`) usan automáticamente la imagen de portada del post asociado (y su punto focal) si existe, salvo que se desmarque explícitamente.
  - **Web Pública e i18n:**
    - [viajes-grupales.html](file:///d:/andreia/Web-sueno-travel/viajes-grupales.html) detecta automáticamente tanto `status === 'completed'` como salidas cuya fecha ya pasó (`isPastDeparture`), ordena las salidas próximas primero y las realizadas después, oculta duración, fechas y precios en las tarjetas realizadas, muestra el texto `"Conoce cómo fue nuestra experiencia"`, el enlace `"Ver Itinerario"` y el botón `"Ver Crónica"` hacia `articulo.html?id=...` cuando hay un post vinculado.
    - [src/js/viaje.js](file:///d:/andreia/Web-sueno-travel/src/js/viaje.js) excluye salidas realizadas de las reservables y muestra un banner `#completed-chronicle-banner` invitando a leer la crónica y comentarios si existe una salida realizada vinculada.
    - [articulo.html](file:///d:/andreia/Web-sueno-travel/articulo.html), [src/js/articulo.js](file:///d:/andreia/Web-sueno-travel/src/js/articulo.js) y [src/js/blog.js](file:///d:/andreia/Web-sueno-travel/src/js/blog.js) renderizan la fecha del viaje realizado, enlace al itinerario relacionado, formato automático de párrafos y la sección `#passenger-comments-section` con tarjetas de testimonios.
    - Traducciones ES/EN actualizadas en `locales/itineraries/`, `locales/blog/` y `locales/trip/`. Validado con `npm run build:css` y `npm run build --prefix controlpanel`.
- **Instalación y Prueba Inicial de Impeccable (`impeccable.style`):**
  - Se instaló `impeccable` (`v4.10.0` / engine `0.1.27`) a nivel de proyecto para Antigravity en [.agent/skills/impeccable/](file:///d:/andreia/Web-sueno-travel/.agent/skills/impeccable/SKILL.md) usando `npx --yes impeccable install -y --providers=antigravity --scope=project`.
  - Se retiró `.agents/hooks.json` generado por el instalador para mantener limpio el submódulo Git `.agents/`.
  - Se ejecutó una prueba de solo lectura con `impeccable.cmd detect index.html viaje.html` (detectando 4 hallazgos en `index.html`: 3 de contraste estático por texto blanco/arena sobre `#fbf9f8` y 1 de fuente `Plus Jakarta Sans`; y 1 hallazgo en `viaje.html` por `Plus Jakarta Sans`) y `impeccable.cmd context` (confirmando reconocimiento de [DESIGN.md](file:///d:/andreia/Web-sueno-travel/DESIGN.md) y ausencia de `PRODUCT.md`).

### [2026-11-27] - Sesión Actual
- **Mejoras en Editor de Viajes del Control Panel (`TravelFormEditor.jsx`) y Consistencia Pública (`src/js/viaje.js`):**
  - **Resolución dinámica y deduplicación de nombres de lugares:** Se agregó `resolveLocationName` y un `useEffect` de reconciliación automática (con deduplicación de `day.locations` por `id` y nombre) contra el catálogo vivo `locations` en [TravelFormEditor.jsx](file:///d:/andreia/Web-sueno-travel/controlpanel/editors/TravelFormEditor.jsx) (encabezados de día, `computedCountriesList`, píldoras de ubicación y ubicación de actividad) y en el fallback de título de día en [src/js/viaje.js](file:///d:/andreia/Web-sueno-travel/src/js/viaje.js), evitando nombres desactualizados o duplicados tras renombrar un lugar.
  - **Dropdown estricto de categorías de actividad (`ActivityCategorySelect.jsx`):** Se creó [ActivityCategorySelect.jsx](file:///d:/andreia/Web-sueno-travel/controlpanel/components/ActivityCategorySelect.jsx) con búsqueda filtrada, menú en Portal (`createPortal`) para evitar recortes por `overflow-hidden`, validación estricta (sin texto libre inválido) y la nueva categoría **`Alojamiento`** (`accommodation`) con icono `hotel` (priorizada también en `getIcon` de `src/js/viaje.js`).
  - **Eliminación de campo redundante:** Se eliminó el campo *"Tipo de Alojamiento y Régimen"* (`accommodationType`) en `TravelFormEditor.jsx`.

### [2026-12-03] - Sesión Actual
- **Restauración de Módulos de Viajes y Logo en Control Panel (`crm-config.js`, `controlpanel/index.html` y Firestore):**
  - **Diagnóstico:** `crm-config.js` y el documento `cms_config/global` en Firestore tenían configurados los módulos genéricos `["blog", "terms", "products", "design_tokens"]` en lugar de los módulos de Sueño Travel (`travel`, `location`, `departure`, `blog`), y `logoUrl` / favicon apuntaban a `../favicon.png` (inexistente) en vez de `../Imagenes/Favicon.png`.
  - **Solución:** Se actualizaron [crm-config.js](file:///d:/andreia/Web-sueno-travel/crm-config.js) y [controlpanel/index.html](file:///d:/andreia/Web-sueno-travel/controlpanel/index.html) con `activeModules: ["travel", "location", "departure", "blog"]` y `../Imagenes/Favicon.png`, y se sincronizó `cms_config/global` en Firestore (`suenotravel`). Validado con `npm run build --prefix controlpanel`.
- **Derivación Estricta de Ubicaciones por Día y Ajuste de Icono en Selector (`TravelFormEditor.jsx`, `ActivityCategorySelect.jsx`):**
  - Se reemplazó el arreglo acumulativo `day.locations` por la derivación estricta desde `day.activities` (`deriveDayLocations`) como única fuente de verdad en encabezados de día, `computedCountriesList` y reconciliación automática, eliminando ubicaciones fantasma cuando se cambian o eliminan actividades.
  - Se ajustó el padding horizontal explícito del input en [ActivityCategorySelect.jsx](file:///d:/andreia/Web-sueno-travel/controlpanel/components/ActivityCategorySelect.jsx) (`paddingLeft: 2.1rem`, `paddingRight: 1.75rem`) para evitar que el icono se superponga al texto de la categoría.
- **Corrección de 3 Errores Críticos de Producción (`https://www.suenotravel.cl/`):**
  - **Imágenes 404:** Se corrigió la capitalización exacta de `Imagenes/testimonios/Javiera03.jfif` en [testimonials.html](file:///d:/andreia/Web-sueno-travel/components/testimonials.html) (case-sensitive en Linux/Vercel) y se actualizaron `egipto6.jpg` / `egipto8.jpg` a `.webp` en [src/js/home.js](file:///d:/andreia/Web-sueno-travel/src/js/home.js).
  - **Icono de Tripadvisor en Footer:** Se reemplazó `<i class="fa-brands fa-tripadvisor"></i>` (ausente en Font Awesome 6.4.0 Free) por un SVG inline en [footer.html](file:///d:/andreia/Web-sueno-travel/components/footer.html) y se recompiló [dist/styles.css](file:///d:/andreia/Web-sueno-travel/dist/styles.css).
  - **Traducción completa al inglés (`?lang=en`):** Se agregaron atributos `data-i18n` (`header`) a las pestañas de país en [que-visitar.html](file:///d:/andreia/Web-sueno-travel/components/que-visitar.html) y a los chips de destino en [contact.html](file:///d:/andreia/Web-sueno-travel/components/contact.html) y [contact-modal.html](file:///d:/andreia/Web-sueno-travel/components/contact-modal.html); se tradujeron los 4 testimonios y `viewDot` en [locales/home/en.json](file:///d:/andreia/Web-sueno-travel/locales/home/en.json) (y `viewDot` en [locales/home/es.json](file:///d:/andreia/Web-sueno-travel/locales/home/es.json)); se actualizó `aria-label` dinámico en [src/js/home.js](file:///d:/andreia/Web-sueno-travel/src/js/home.js); y se completaron `title_en` y `flavor_text_en` en los 3 viajes publicados en Firestore (`IKEfChJ77BP3nhxRLWWt`, `UM92J1UeKg6kMZAvUq5C` —corrigiendo además `"Egipto y Turquía"`— y `xji2bkvphFWH06NdXQkw`). Validado con `npm run build:css` y `node scripts/auto-translate.js`.
- **Módulo de Testimonios en Control Panel y Web Pública (`cms_testimonials`):**
  - **Control Panel (`controlpanel/`):** Se creó [TestimonialFormEditor.jsx](file:///d:/andreia/Web-sueno-travel/controlpanel/editors/TestimonialFormEditor.jsx) y se registró el módulo `testimonial` en [crm-config.js](file:///d:/andreia/Web-sueno-travel/crm-config.js), [module-registry.js](file:///d:/andreia/Web-sueno-travel/controlpanel/modules/module-registry.js), [formDefaults.js](file:///d:/andreia/Web-sueno-travel/controlpanel/utils/formDefaults.js), [buildPayload.js](file:///d:/andreia/Web-sueno-travel/controlpanel/utils/buildPayload.js), [CRMControlPanel.jsx](file:///d:/andreia/Web-sueno-travel/controlpanel/CRMControlPanel.jsx), [DashboardView.jsx](file:///d:/andreia/Web-sueno-travel/controlpanel/components/DashboardView.jsx) e [ItemsTable.jsx](file:///d:/andreia/Web-sueno-travel/controlpanel/components/ItemsTable.jsx). Permite gestionar textos ES/EN, hasta 3 fotografías con `alt`, orden y asignación de visibilidad (`show_on_home`, `travel_ids`, `location_ids`).
  - **Web Pública e i18n:** Se creó [src/js/testimonials-renderer.js](file:///d:/andreia/Web-sueno-travel/src/js/testimonials-renderer.js) y se conectó a [src/js/home.js](file:///d:/andreia/Web-sueno-travel/src/js/home.js) (con fallback al HTML estático) y a nuevas secciones condicionales (solo visibles si tienen testimonios asignados) en [viaje.html](file:///d:/andreia/Web-sueno-travel/viaje.html) / [src/js/viaje.js](file:///d:/andreia/Web-sueno-travel/src/js/viaje.js) y [destino.html](file:///d:/andreia/Web-sueno-travel/destino.html), con traducciones ES/EN en `locales/trip/` y `locales/destination/`.
  - **Firestore:** Se migraron los 4 testimonios iniciales a `cms_testimonials` (corrigiendo `Javiera03.jfif` y los `alt` de Javiera) y se activó `"testimonial"` en `cms_config/global`. Validado con `npm run build:css`, `npm run build --prefix controlpanel` y `node scripts/auto-translate.js`.

### [2026-12-07] - Sesión Actual
- **Ocultamiento Global de Precios en Representaciones de Viaje:**
  - Se retiró la visualización de precios (`USD $...`, `minPrice`, `priceOverride`) de [grupos-abiertos.html](file:///d:/andreia/Web-sueno-travel/grupos-abiertos.html), [itinerarios.html](file:///d:/andreia/Web-sueno-travel/itinerarios.html), [viajes-grupales.html](file:///d:/andreia/Web-sueno-travel/viajes-grupales.html), [src/js/home.js](file:///d:/andreia/Web-sueno-travel/src/js/home.js), [src/js/viaje.js](file:///d:/andreia/Web-sueno-travel/src/js/viaje.js) (dejando `#trip-pricing-container` oculto y vacío) y de las ofertas `Offer` JSON-LD en [src/js/seo-manager.js](file:///d:/andreia/Web-sueno-travel/src/js/seo-manager.js).
- **Rediseño de `viajes-a-medida.html` (Destinos y Lugares en lugar de Itinerarios Armados):**
  - Se reemplazó la sección de itinerarios de inspiración (`#inspiration-grid`) por `#custom-destinations-grid`, mostrando los 4 destinos principales (**Egipto**, **Jordania**, **Turquía**, **Grecia**) obtenidos desde `location` junto a un segmento compacto de chips clicables con los lugares a visitar dentro de cada país, sin itinerarios armados ni precios.
  - Se agregaron las claves i18n `medida.destinations` en [locales/itineraries/es.json](file:///d:/andreia/Web-sueno-travel/locales/itineraries/es.json) y [locales/itineraries/en.json](file:///d:/andreia/Web-sueno-travel/locales/itineraries/en.json). Validado con `npm run build:css`.
- **Limpieza de Fotos Legacy en Galería "Capturando la Eternidad" (`travel` en Firestore y `src/js/viaje.js`):**
  - Se limpiaron los campos `day.imageUrl` heredados con URLs de stock `images.unsplash.com` en Firestore (`IKEfChJ77BP3nhxRLWWt`: 6 días, `g7FCy1nO2l5ATXowzcJM`: 1 día, `xji2bkvphFWH06NdXQkw`: 1 día) para que la galería muestre únicamente las fotografías reales de los lugares del itinerario.
  - Se agregó un filtro defensivo en `galleryItems` y `galleryUrls` dentro de [src/js/viaje.js](file:///d:/andreia/Web-sueno-travel/src/js/viaje.js) para excluir cualquier URL de `images.unsplash.com`.

### [2026-12-13] - Sesión Actual
- **Login con Firebase Auth en Control Panel (`controlpanel/` — submódulo `Jcalvo86/crm-controlpanel`, rama `SuenoTravel`) y Reglas de Firestore:**
  - **Autenticación REST + Refresco de Token ([firebase-adapter.js](file:///d:/andreia/Web-sueno-travel/controlpanel/adapters/firebase-adapter.js)):** Se implementaron `signIn(email, password)` (`accounts:signInWithPassword`), `refreshIdToken()` (`securetoken.googleapis.com/v1/token`), `setSession`, `clearSession`, `_ensureValidToken` y `_fetchWithAuth` con envío de `Authorization: Bearer <idToken>` en todas las operaciones del Control Panel (manteniendo lectura pública anónima en la web) y reintento automático ante `401`.
  - **Flujo de Sesión y UI ([main.jsx](file:///d:/andreia/Web-sueno-travel/controlpanel/main.jsx), [CRMControlPanel.jsx](file:///d:/andreia/Web-sueno-travel/controlpanel/CRMControlPanel.jsx), [AppHeader.jsx](file:///d:/andreia/Web-sueno-travel/controlpanel/components/AppHeader.jsx), [LoginView.jsx](file:///d:/andreia/Web-sueno-travel/controlpanel/components/LoginView.jsx)):** Se exigió `LoginView` también para `provider === 'firebase'`, se persistió la sesión en `localStorage` (`crm_session_firebase_suenotravel`), se sincronizó la renovación automática de tokens y se habilitó el botón **Cerrar Sesión** en el header.
  - **Seguridad en Firestore ([firestore.rules](file:///d:/andreia/Web-sueno-travel/firestore.rules) y [firebase.json](file:///d:/andreia/Web-sueno-travel/firebase.json)):** Lectura pública para las colecciones de la web (`travel`, `location`, `departure`, `cms_posts`, `cms_products`, `cms_testimonials`, `cms_config`, `terms`, `design_tokens`) y escritura restringida a usuarios autenticados en la whitelist (`jcalvo86@gmail.com`). Validado con `npm run build --prefix controlpanel`.

### [2026-12-15] - Sesión Actual
- **Rediseño del Footer Global con Olas Superiores (`components/footer.html` y `Imagenes/footer-waves.webp`):**
  - Se extrajo la franja superior de olas de la gráfica provista (`1024x64`, WebP lossless con transparencia superior) en [footer-waves.webp](file:///c:/andreia/Web-sueno-travel/Imagenes/footer-waves.webp) para asegurar una transición sin costuras hacia el fondo sólido `#bb864e`.
  - Se actualizó [footer.html](file:///c:/andreia/Web-sueno-travel/components/footer.html) con la franja de olas superior y el bloque de información sobre fondo café `#bb864e`, ajustando textos, divisores e iconos de ubicación y correo a `#2a2118` para mantener alto contraste y preservando los atributos `data-i18n`.
  - Se recompiló [dist/styles.css](file:///c:/andreia/Web-sueno-travel/dist/styles.css) con `npm run build:css`.
  - Se aplicó superposición negativa superior (`-mt-[40px] sm:-mt-[52px] md:-mt-[64px]`, `relative z-20`) y altura controlada en la franja de olas de [footer.html](file:///c:/andreia/Web-sueno-travel/components/footer.html) para que la transparencia superior se funda con el fondo de la sección previa sin mostrar esquinas blancas del `body`.
- **Reordenamiento de Secciones en el Home (`index.html`):**
  - Se invirtió el orden de las secciones principales en [index.html](file:///c:/andreia/Web-sueno-travel/index.html) para mostrar primero los destinos/viajes (`#section-destinations`) y luego los formatos/modalidades de viaje (`#section-modalidades`).

### [2026-12-16] - Sesión Actual
- **Menú Superior de Destinos Dinámico (`global-header.js` y `conocenos.html`):**
  - Se actualizó [global-header.js](file:///c:/andreia/Web-sueno-travel/global-header.js) para consultar la colección `location` vía `DataSource`, filtrar las regiones/países publicados (`type === 'region'`), ordenarlos por `order` / alfabéticamente y poblar dinámicamente tanto el desplegable de escritorio (`#nav-destinos-list`) como el menú móvil (`#mobile-nav-destinos-list`), manteniendo soporte bilingüe (`languageChanged`) y resaltado activo por ID/slug.
  - Se agregaron `crm-config.js` y `controlpanel/data-source-config.js` en [conocenos.html](file:///c:/andreia/Web-sueno-travel/conocenos.html) para garantizar la carga dinámica de destinos también en esa página.
- **Equilibrio del Bento Grid del Home (`components/destinations.html` y `src/js/home.js`):**
  - Se reemplazaron las proporciones extremas `8 / 4` y altura fija `md:h-[1000px]` por proporciones equilibradas (`md:col-span-7` / `md:col-span-5`, `md:col-span-6` o `md:col-span-4` según la cantidad de viajes mediante `getBentoSpans`) con altura consistente `h-[380px] md:h-[420px]` en [destinations.html](file:///c:/andreia/Web-sueno-travel/components/destinations.html) y [home.js](file:///c:/andreia/Web-sueno-travel/src/js/home.js).
  - Se recompiló [dist/styles.css](file:///c:/andreia/Web-sueno-travel/dist/styles.css) con `npm run build:css`.
- **Reordenamiento de Secciones en Destinos (`destino.html`):**
  - Se movió la sección de itinerarios (`#itineraries-section`) y su enlace en el índice lateral (`#toc-link-itineraries`) antes de la sección de lugares a visitar (`#explore-section` / `#toc-link-explore`).
- **Paginador en "Qué Visitar" (`destino.html`, `locales/destination/`):**
  - Se agregó paginación (`EXPLORE_PAGE_SIZE = 6`, controles `#explore-pagination` con Anterior, números de página, Siguiente y resumen `"Página X de Y"`) integrada con los filtros de `#explore-filter-container` y traducciones ES/EN en [es.json](file:///c:/andreia/Web-sueno-travel/locales/destination/es.json) y [en.json](file:///c:/andreia/Web-sueno-travel/locales/destination/en.json).
  - Se recompiló [dist/styles.css](file:///c:/andreia/Web-sueno-travel/dist/styles.css) con `npm run build:css`.
- **Recomendaciones vinculables a Bitácoras (`controlpanel/` y `src/js/articulo.js`):**
  - Se agregó el campo `blog_post_ids` (`blogPostIds`) en [formDefaults.js](file:///c:/andreia/Web-sueno-travel/controlpanel/utils/formDefaults.js), [buildPayload.js](file:///c:/andreia/Web-sueno-travel/controlpanel/utils/buildPayload.js), [CRMControlPanel.jsx](file:///c:/andreia/Web-sueno-travel/controlpanel/CRMControlPanel.jsx), [ItemsTable.jsx](file:///c:/andreia/Web-sueno-travel/controlpanel/components/ItemsTable.jsx) y el selector de chips *"Bitácoras donde aparece"* en [TestimonialFormEditor.jsx](file:///c:/andreia/Web-sueno-travel/controlpanel/editors/TestimonialFormEditor.jsx).
  - En [articulo.js](file:///c:/andreia/Web-sueno-travel/src/js/articulo.js) se consultan los testimonios publicados filtrando por `blog_post_ids` y se renderizan en `#passenger-comments-grid` manteniendo el formato de comentario de la bitácora (texto + una sola imagen, usando la primera fotografía del testimonio).
  - Validado con `npm run build:css` y `npm --prefix controlpanel run build`.
- **Reordenamiento de Secciones en Viajes (`viaje.html` y `src/js/viaje.js`):**
  - Se reorganizó el orden completo en [viaje.html](file:///c:/andreia/Web-sueno-travel/viaje.html) (contenido e índice lateral `#viaje-index-nav`) y en `setupScrollSpy` de [viaje.js](file:///c:/andreia/Web-sueno-travel/src/js/viaje.js) a: **Nuestra Ruta → Itinerario → Modalidades/Salidas → Servicios → Resumen/Cobertura → Testimonios (condicional) → Galería**.

### [2026-12-17] - Sesión Actual
- **Integración Completa de Google Analytics 4 (`G-6912MMLTGB`):**
  - Se creó el módulo centralizado [src/js/analytics.js](file:///c:/andreia/Web-sueno-travel/src/js/analytics.js) (`window.SuenoAnalytics`) sin dependencias ni envío de PII, con listener delegado para capturar automáticamente `whatsapp_click`, `contact_email_click`, `social_click` (`facebook`, `instagram`, `tripadvisor`) y `language_switch`.
  - Se insertó la etiqueta oficial `gtag.js` (`G-6912MMLTGB`) junto a `src/js/analytics.js` en el `<head>` de las 11 páginas HTML públicas (`index.html`, `viajes-grupales.html`, `viajes-a-medida.html`, `grupos-abiertos.html`, `itinerarios.html`, `viaje.html`, `destino.html`, `conocenos.html`, `blog.html`, `articulo.html`, `itinerario-egipto-el-legado-de-los-faraones.html`), excluyendo `controlpanel/` y desactivando automáticamente el envío en `localhost`/`127.0.0.1`/`file:` salvo que se pase `?ga_debug=1`.
  - Se conectaron los eventos de conversión `contact_modal_open` y `generate_lead` en [global-header.js](file:///c:/andreia/Web-sueno-travel/global-header.js) (con contexto de modalidad, itinerario, fecha y destinos) y `generate_lead` en [src/js/home.js](file:///c:/andreia/Web-sueno-travel/src/js/home.js).

*(Agrega nuevas entradas aquí al finalizar tus tareas en futuras sesiones)*

