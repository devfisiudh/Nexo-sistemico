# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Principal:** estudiantes de la Facultad de Ingeniería de Sistemas e Informática (FISI) de la Universidad de Huánuco (PAISI). Llegan desde el móvil, muchas veces desde un enlace compartido en WhatsApp o redes, a enterarse de un aviso, una noticia o un evento concreto.
- **Secundarios:** docentes y egresados de la facultad; postulantes que quieren conocer la facultad.
- **Internos:** administradores del panel, con rol EDITOR o ADMINISTRADOR (más una cuenta maestra). Publican y corrigen contenido; no son el público del portal público.

## Product Purpose

Portal informativo de la PAISI: reúne noticias, eventos, anuncios y el histórico de lo archivado en un solo lugar, publicado directamente desde un panel administrativo.

El éxito, confirmado por el equipo, tiene dos caras:

1. **Que nada se pierda:** ningún aviso, evento o comunicado de la facultad llega tarde ni se queda sin publicar.
2. **Ser la fuente oficial:** que la comunidad consulte el portal en vez de depender de cadenas de WhatsApp o de publicaciones dispersas en redes.

## Positioning

Una sola fuente de verdad: el contenido vive en Supabase y se publica desde `/admin`, sin editar archivos a mano ni reconstruir el sitio. El visitante no tiene cuenta: lee con una clave publishable y las políticas RLS deciden qué ve (solo PUBLICADO o PROGRAMADO dentro de su ventana de vigencia). La v4 eliminó la separación anterior entre JSON estáticos y base de datos.

## Operating Context

- El contenido sigue el calendario académico: congresos, hackathons, comunicados oficiales, convocatorias y eventos con fecha de inicio y fin.
- Cada registro tiene dos ejes independientes: `estado` editorial (BORRADOR, PROGRAMADO, PUBLICADO, ARCHIVADO) y fechas de vigencia. "Publicado" no siempre significa visible; el panel calcula el estado derivado (Publicado / Por publicar / Vencido).
- El panel es una SPA con rutas por hash (`#/noticias/editar/<id>`) y sesión verificada una vez por entrada.
- Desarrollo local: `python -m http.server 5501` (el proyecto usa módulos ES; `file://` no funciona). Despliegue en Vercel.
- Idioma del producto y del contenido: español (es-PE).

## Capabilities and Constraints

- Sitio estático **sin framework y sin build**: HTML, CSS y módulos ES servidos tal cual. Debe seguir siendo desplegable en Vercel sin paso de compilación.
- Backend: Supabase (Auth, Postgres, Storage, RLS). En el navegador solo se usa la clave publishable; la `service_role` nunca se expone.
- Seguridad: RLS es la barrera real (la UI solo es cortesía); sanitización allowlist en dos capas (al guardar y al mostrar); CSP en `vercel.json`; los DAO cortan la espera a 5 s y muestran error en vez de contenido viejo.
- Rutas públicas ya compartidas que no deben romperse: `/noticias`, `/eventos`, `/comunidad`, `/nosotros`, `/contacto`, `/historico` y las páginas de detalle.
- Tema: la identidad actual es oscura. El producto **debe ofrecer modo oscuro y/o claro disponible** (requisito confirmado; la implementación concreta está por definir).
- Pendientes conocidos, explícitamente no implementados: menú "Documentos" y la consola de "Rastreo Bus" (maqueta). Las categorías de noticias son texto libre.
- Límite conocido: el detalle se pinta en el cliente, así que compartir un artículo en redes que no ejecutan JavaScript muestra los metadatos genéricos de la plantilla.

## Brand Commitments

- Nombre: **Nexo Sistémico UDH**, de la PAISI — Facultad de Ingeniería de Sistemas e Informática, Universidad de Huánuco.
- Identidad "dark tech": fondos casi negros, rojo escarlata de marca (#E31C25 / #e63946) reservado para bordes y decoración, y rojos legibles para texto (#FF4149, #D62839).
- Tipografías: Inter para texto e interfaz, JetBrains Mono para detalles técnicos.
- Activos existentes: `assets/img/logo-nexo.png`, `assets/icons/favicon.png`, `assets/img/compartir.png` (1200×630).
- Tono: institucional y directo, en español; la voz la firma la comunidad de la facultad, no una marca comercial.
- Autoría del proyecto: Notch & K. Clemente. Soporte: dev.fisi.udh@gmail.com.

## Evidence on Hand

- `README.txt`: documentación funcional completa (arquitectura, estados, RLS, SQL, decisiones y pendientes).
- Contenido real en Supabase: noticias, eventos y anuncios publicados, más su histórico.
- Panel administrativo funcional en `admin/`.
- Captura social real en `assets/img/compartir.png`.

No hay testimonios, métricas de audiencia, casos de estudio ni precios: cualquier trabajo futuro no debe inventarlos.

## Product Principles

1. **La base de datos es la verdad.** Si un contenido no está publicado ahí, no existe; nada de duplicar en archivos.
2. **El contenido se gobierna solo.** Estados y fechas de vigencia deciden visibilidad sin intervención manual.
3. **La seguridad vive en RLS, no en la interfaz.** Ocultar un botón no protege nada.
4. **Accesibilidad AA es el piso.** Contraste, foco visible y jerarquía correcta no son un extra.
5. **Cero build.** Cualquier mejora debe seguir funcionando como archivos estáticos.

## Accessibility & Inclusion

- WCAG 2.1 nivel AA como requisito documentado y verificado en el código.
- Contraste: tokens de texto pensados para fondos oscuros; el rojo de marca no se usa como color de letra.
- Foco visible global (`:focus-visible`), skip-link, jerarquía h1 → h2 sin saltos, navbar con `aria-expanded` y `aria-current`, y diálogos `role="alertdialog"` con trampa de Tab y devolución de foco.
- El público llega principalmente desde el móvil y en condiciones de conectividad variable.
