// js/home-latest.js — Portada: aviso vigente, última noticia y próximo evento.
//
// Tres fuentes independientes de Supabase. Si una falla, las otras siguen
// pintando: el objetivo del producto es que nada se pierda, no que un timeout
// deje la portada entera sin contenido.
//
// Los anuncios viven en el tablón de Comunidad, pero un "se suspende el examen
// de mañana" pertenece a la portada: la franja de aviso es el primer contenido
// después del hero.

import { obtenerUltimaNoticia } from './data/noticias.js';
import { obtenerProximoEvento } from './data/eventos.js';
import { listarAnuncios } from './data/anuncios.js';
import { escapar, urlSegura } from './utils/formato.js';
import { prepararContenido } from './utils/sanitizar.js';

document.addEventListener('DOMContentLoaded', () => {

    const grilla = document.getElementById('latest-grid');

    if (!grilla) return;

    // Un solo listener para el botón de reintento del estado de error.
    grilla.addEventListener('click', (evento) => {

        if (evento.target.closest('[data-reintentar]')) cargarUltimo();

    });

    cargarAviso();
    cargarUltimo();

});


/* ── Aviso vigente ─────────────────────────────────────────────────────────── */

async function cargarAviso() {

    const franja = document.getElementById('aviso-strip');

    if (!franja) return;

    try {

        const [anuncio] = await listarAnuncios({ limite: 1 });

        if (!anuncio) return;

        franja.innerHTML = plantillaAviso(anuncio);
        franja.hidden = false;

    } catch (error) {

        // La franja es opcional: si falla, la portada sigue sin ella.
        console.error('[home] No se pudo cargar el aviso:', error);

    }

}


function plantillaAviso(anuncio) {

    const resumen = textoPlano(anuncio.texto);

    // El destino del panel se vuelve a validar aquí (ver urlSegura).
    const destino = urlSegura(anuncio.destinoUrl);
    const tieneDestino = anuncio.destinoTipo !== 'ninguno' && Boolean(destino);

    const externo = tieneDestino && anuncio.destinoTipo !== 'email';
    const atributos = tieneDestino
        ? `href="${escapar(destino)}"${externo ? ' target="_blank" rel="noopener noreferrer"' : ''}`
        : 'href="/comunidad"';

    const textoEnlace = tieneDestino
        ? escapar(anuncio.destinoLabel)
        : 'Ver tablón';

    return `
        <div class="container aviso-strip-inner">
            <span class="aviso-strip-tag">
                ${anuncio.tipo === 'urgente' ? 'Aviso urgente' : 'Aviso'}
            </span>
            <p class="aviso-strip-texto">
                ${anuncio.titulo ? `<strong>${escapar(anuncio.titulo)}</strong> ` : ''}
                ${escapar(resumen)}
            </p>
            <a class="aviso-strip-link" ${atributos}>${textoEnlace} →</a>
        </div>
    `;

}


/** Texto plano y acotado de un anuncio con HTML del editor. */
function textoPlano(html, maximo = 180) {

    if (!html) return '';

    const caja = document.createElement('div');

    caja.innerHTML = prepararContenido(html);

    const texto = (caja.textContent ?? '').replace(/\s+/g, ' ').trim();

    return texto.length > maximo
        ? `${texto.slice(0, maximo).trimEnd()}…`
        : texto;

}


/* ── Lo último ─────────────────────────────────────────────────────────────── */

async function cargarUltimo() {

    const grilla = document.getElementById('latest-grid');

    if (!grilla) return;

    grilla.setAttribute('aria-busy', 'true');
    grilla.innerHTML = '<p class="latest-status" role="status">Cargando lo último…</p>';

    const [resultadoNoticia, resultadoEvento] = await Promise.allSettled([
        obtenerUltimaNoticia(),
        obtenerProximoEvento()
    ]);

    const noticia = resultadoNoticia.status === 'fulfilled' ? resultadoNoticia.value : null;
    const evento = resultadoEvento.status === 'fulfilled' ? resultadoEvento.value : null;
    const huboFallo = resultadoNoticia.status === 'rejected'
        || resultadoEvento.status === 'rejected';

    if (resultadoNoticia.status === 'rejected') {
        console.error('[home] No se pudo cargar la última noticia:', resultadoNoticia.reason);
    }

    if (resultadoEvento.status === 'rejected') {
        console.error('[home] No se pudo cargar el próximo evento:', resultadoEvento.reason);
    }

    grilla.setAttribute('aria-busy', 'false');

    if (!noticia && !evento) {
        grilla.innerHTML = huboFallo ? estadoError() : estadoVacio();
        return;
    }

    grilla.innerHTML = [
        noticia ? tarjetaNoticia(noticia) : '',
        evento ? tarjetaEvento(evento) : ''
    ].filter(Boolean).join('');

}


function estadoVacio() {

    return `
        <div class="latest-empty" role="status">
            <p class="latest-empty-title">Todavía no hay contenido publicado.</p>
            <p class="latest-empty-text">
                Cuando la facultad publique una noticia o un evento, aparecerá aquí.
            </p>
            <div class="latest-empty-actions">
                <a href="/noticias" class="latest-empty-link">Ver noticias →</a>
            </div>
        </div>
    `;

}


function estadoError() {

    return `
        <div class="latest-empty" role="alert">
            <p class="latest-empty-title">No pudimos cargar el contenido.</p>
            <p class="latest-empty-text">
                Puede ser tu conexión o una pausa del servidor. Inténtalo otra vez.
            </p>
            <div class="latest-empty-actions">
                <button type="button" class="latest-retry" data-reintentar>Reintentar</button>
                <a href="/noticias" class="latest-empty-link">Ir a Noticias →</a>
            </div>
        </div>
    `;

}


/* ── Tarjetas ──────────────────────────────────────────────────────────────── */

function tarjetaNoticia(noticia) {

    const portada = noticia.imagenUrl
        ? `<img src="${escapar(noticia.imagenUrl)}" alt="" class="latest-cover" loading="lazy" decoding="async">`
        : '';

    return `
        <article class="latest-card">
            <div class="latest-card-badge badge-noticia">Noticia</div>
            <div class="card-color-bar" style="background:${escapar(noticia.color)};">
                ${portada}
            </div>
            <div class="latest-card-body">
                <span class="latest-meta">${escapar(noticia.categoria)} · ${escapar(noticia.fecha)}</span>
                <h3>${escapar(noticia.titulo)}</h3>
                <p>${escapar(noticia.resumen)}</p>
                <a href="/articulo?slug=${encodeURIComponent(noticia.slug)}"
                   class="latest-link"
                   aria-label="Leer noticia: ${escapar(noticia.titulo)}">Leer noticia →</a>
            </div>
        </article>
    `;

}


function tarjetaEvento(evento) {

    const portada = evento.imagenUrl
        ? `<img src="${escapar(evento.imagenUrl)}" alt="" class="latest-cover" loading="lazy" decoding="async">`
        : '';

    const vigencia = etiquetaVigencia(evento.vigencia);

    return `
        <article class="latest-card">
            <div class="latest-card-badge badge-evento">Evento</div>
            ${vigencia
                ? `<span class="latest-vigencia ${escapar(vigencia.clase)}">${escapar(vigencia.texto)}</span>`
                : ''}
            <div class="card-color-bar" style="background:${escapar(evento.color)};">
                ${portada}
            </div>
            <div class="latest-card-body">
                <span class="latest-meta">${escapar(evento.lugar)} · ${escapar(evento.fechaTexto)}</span>
                <h3>${escapar(evento.titulo)}</h3>
                <p>${escapar(evento.resumen)}</p>
                <a href="/evento?slug=${encodeURIComponent(evento.slug)}"
                   class="latest-link"
                   aria-label="Ver evento: ${escapar(evento.titulo)}">Ver evento →</a>
            </div>
        </article>
    `;

}


/**
 * El distintivo de vigencia trae un emoji delante ("🔴 HOY"). En la tarjeta el
 * color ya comunica la urgencia; el emoji sobra y el lector de pantalla lo
 * anunciaría como "círculo rojo".
 */
function etiquetaVigencia(vigencia) {

    if (!vigencia?.etiqueta) return null;

    const texto = vigencia.etiqueta.replace(/^[^\p{L}\p{N}]+/u, '').trim();

    return texto ? { texto, clase: vigencia.clase } : null;

}
