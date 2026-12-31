"use client";

// De cliente por peso, no por comportamiento: así los trazos viajan una sola
// vez en el JavaScript compartido y no repetidos en los datos de cada página.
// En el HTML del servidor sale igual, entero.
import Link from "next/link";
import { SITE, LINKS } from "../lib/site";
import { LOGO } from "../lib/piezas";
import { Luz } from "./Escena";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site">
      <Luz foto="cortina" de="22% 60% 46% 74% 90% 100%" />
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-brand">
            {/* El mate, que anduvo desarmado por toda la página, acá se arma. */}
            <svg className="pie__mate" viewBox="-41 -15 812 1040" width="812" height="1040" aria-hidden="true">
              {LOGO.map(([color, d, x, y], i) => (
                <g key={i} style={{ "--dx": `${x}px`, "--dy": `${y}px`, "--i": i }}>
                  <path fill={color} d={d} transform="matrix(1.9976 0 0 1.9976 -48.3324 -173.765)" />
                </g>
              ))}
            </svg>
            <div className="brand">Mate y Eventos</div>
            <p className="lead">
              {SITE.tagline}. Un proyecto de Pablo Quiroga y Alexis Vidal.
            </p>
          </div>

          <div className="foot-cols">
            <div className="foot-col">
              <h4>Escuchar</h4>
              <a href={LINKS.youtube} target="_blank" rel="noopener noreferrer">
                YouTube
              </a>
              <a href={LINKS.spotify} target="_blank" rel="noopener noreferrer">
                Spotify
              </a>
              <a href={LINKS.apple} target="_blank" rel="noopener noreferrer">
                Apple Podcasts
              </a>
            </div>
            <div className="foot-col">
              <h4>Seguir</h4>
              <a
                href={LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram
              </a>
              <a href={LINKS.tiktok} target="_blank" rel="noopener noreferrer">
                TikTok
              </a>
              <a
                href={LINKS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn
              </a>
            </div>
            {/* Leer y escuchar va antes que Proyecto porque es el contenido:
                hasta ahora el pie no linkeaba a ninguna pieza. Aparece en las
                ~500 páginas del sitio, y la agenda —que es por donde entra el
                91% del tráfico de búsqueda— no tenía una sola salida al
                podcast, a los artículos ni al glosario. Agenda que devolvía a
                la agenda. */}
            <div className="foot-col">
              <h4>Leer y escuchar</h4>
              <Link href="/episodios">Todos los episodios</Link>
              <Link href="/articulos">Artículos</Link>
              <Link href="/glosario">Glosario de la industria</Link>
              {/* Va en el pie y no en el menú de arriba: ese ya tiene nueve
                  entradas y en pantallas medianas se apilan unas sobre otras.
                  La sección igual se encuentra: está en el sitemap y cada
                  episodio linkea a la ficha de quien vino. */}
              <Link href="/invitados">Invitados</Link>
            </div>
            <div className="foot-col">
              <h4>Proyecto</h4>
              <Link href="/imperdibles">Los imperdibles del mes</Link>
              <Link href="/agenda/esta-semana">Esta semana en eventos</Link>
              <Link href="/agenda/calendario">Calendario de eventos</Link>
              <Link href="/agenda/verificado">El sello Verificado</Link>
              <Link href="/sobre">Sobre</Link>
              <Link href="/sponsors">Para marcas</Link>
              <Link href="/newsletter">Newsletter</Link>
              <Link href="/contacto">Contacto</Link>
              <Link href="/privacidad">Privacidad</Link>
              <Link href="/terminos">Términos</Link>
            </div>
          </div>
        </div>

        <div className="foot-bottom">
          <span>
            © {year} {SITE.name} · El medio de la industria de eventos en LATAM
          </span>
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
        </div>
      </div>
    </footer>
  );
}
