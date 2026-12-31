import Link from "next/link";
import Carrusel from "./Carrusel";
import { PORTADAS } from "../lib/portadas";
import { partirTitulo } from "../lib/youtube";

// La tapa de un episodio: la portada nueva si la tiene, y si no la miniatura de
// YouTube en blanco y negro con luz violeta, igual que en /episodios. La de 640
// alcanza y pesa una quinta parte de la grande; las franjas negras que trae
// arriba y abajo quedan afuera del recorte.
export function Tapa({ ep }) {
  const p = PORTADAS[ep.id];
  return (
    <span className={p ? "tapa" : "tapa tapa--vieja"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="cubre"
        src={p ? p.tapa : `https://i.ytimg.com/vi/${ep.id}/sddefault.jpg`}
        alt={p ? `Portada del episodio: ${p.alt}` : `Miniatura del episodio: ${ep.title}`}
        width={p ? 1120 : 640}
        height={p ? 630 : 480}
        loading="lazy"
        decoding="async"
      />
    </span>
  );
}

export default function TiraEpisodios({ titulo, episodios }) {
  return (
    <Carrusel className="tira">
      <div className="wrap tira__cab">
        <p className="tira__tit">{titulo}</p>
        <div className="flechas">
          <button type="button" data-ir="-1" aria-label="Episodios anteriores">
            <svg viewBox="0 0 22 16" aria-hidden="true"><path d="M22 8H2M9 1L2 8l7 7" /></svg>
          </button>
          <button type="button" data-ir="1" aria-label="Episodios siguientes">
            <svg viewBox="0 0 22 16" aria-hidden="true"><path d="M0 8h20M13 1l7 7-7 7" /></svg>
          </button>
        </div>
      </div>
      <ul className="pista">
        {episodios.map((ep) => {
          const t = partirTitulo(ep.title);
          return (
            <li key={ep.id}>
              <Link className="epi" href={`/episodios/${ep.id}`}>
                <Tapa ep={ep} />
                <span className="epi__tit">{t.tema || ep.title}</span>
                {t.invitado ? <span className="epi__inv">{t.invitado}</span> : null}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="wrap">
        <Link href="/episodios" className="btn btn--ghost">Ver todos los episodios</Link>
      </div>
    </Carrusel>
  );
}
