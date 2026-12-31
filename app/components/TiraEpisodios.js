import Link from "next/link";
import { PORTADAS } from "../lib/portadas";
import { partirTitulo } from "../lib/youtube";
import { Pieza, Forma } from "./Escena";
import { PIEZAS } from "../lib/piezas";

const GRANDES = ["bombilla", "franjas", "m"];
const FORMAS = ["audio", "zigzag", "recta", "escalera"];
const LUCES = [[30, 30], [70, 20], [20, 80], [80, 70], [50, 40]];

// La tapa de un episodio: la portada nueva si la tiene, y si no el nombre del
// invitado con las piezas del mate, que es la miniatura de la marca.
export function Tapa({ ep, i = 0 }) {
  const p = PORTADAS[ep.id];
  const { invitado, tema } = partirTitulo(ep.title);
  if (p)
    return (
      <span className="tapa">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="cubre" src={p.tapa} alt={`Portada del episodio: ${p.alt}`} width={1120} height={630} loading="lazy" />
      </span>
    );
  const [x, y] = LUCES[i % 5];
  const g = PIEZAS[GRANDES[i % 3]];
  return (
    <span className="tapa tapa--nombre" aria-hidden="true" style={{ "--x": `${x}%`, "--y": `${y}%` }}>
      <svg className="tapa__pz" viewBox={g.v} fill="none" strokeWidth={g.w}>{g.d.map((d, k) => <path key={k} d={d} />)}</svg>
      <Forma de={FORMAS[i % 4]} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="logo" src="/marca/logo.svg" alt="" width={812} height={1040} loading="lazy" />
      <span className="tapa__nom" data-largo={(invitado || tema).length > 24 ? "si" : undefined}>{invitado || tema}</span>
    </span>
  );
}

export default function TiraEpisodios({ titulo, episodios }) {
  return (
    <section className="tira" data-tira="">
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
        {episodios.map((ep, i) => {
          const t = partirTitulo(ep.title);
          return (
            <li key={ep.id}>
              <Link className="epi" href={`/episodios/${ep.id}`}>
                <Tapa ep={ep} i={i} />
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
    </section>
  );
}
