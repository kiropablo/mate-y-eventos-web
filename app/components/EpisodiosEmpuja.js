import Link from "next/link";
import { PORTADAS } from "../lib/portadas";
import { partirTitulo } from "../lib/youtube";
import { PIEZAS } from "../lib/piezas";
import Empuja from "./Empuja";

const GRANDES = ["tres", "m", "bombilla"];

function Dibujo({ de, clase }) {
  const p = PIEZAS[de];
  return (
    <svg className={clase} viewBox={p.v} fill="none" strokeWidth={p.w} aria-hidden="true">
      {p.d.map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}

const dia = (f) => new Date(f).toLocaleDateString("es-AR", { day: "numeric", month: "long", timeZone: "America/Argentina/Buenos_Aires" });

// Los que tienen portada nueva y color: los únicos que pueden ir a pantalla entera.
export const conColor = (episodios) => episodios.filter((e) => PORTADAS[e.id]?.empuja);

// Cada episodio ocupa la pantalla con su color y, al scrollear, empuja al anterior
// de costado. Sin JavaScript o con menos movimiento quedan uno abajo del otro.
export default function EpisodiosEmpuja({ episodios }) {
  return (
    <Empuja>
      {episodios.map((ep, i) => {
        const p = PORTADAS[ep.id], e = p.empuja;
        const { tema, invitado } = partirTitulo(ep.title);
        // "Diego Abdo, Grupo Exponenciar": el nombre va grande y lo demás con la fecha.
        const [quien, ...resto] = invitado.split(",");
        const de = resto.join(",").trim().replace(/\.$/, "");
        return (
          <article className="emp" key={ep.id} style={{ "--c": e.color, "--l": e.luz, "--em": e.em, "--set": `url(${e.fondo})` }}>
            <div className="emp__luz" aria-hidden="true" />
            <Dibujo de={GRANDES[i % 3]} clase="emp__pz emp__pz--a" />
            <Dibujo de={GRANDES[(i + 1) % 3]} clase="emp__pz emp__pz--b" />
            <p className="emp__ape" aria-hidden="true" data-ape={e.apellido} />
            <div className="emp__fila">
              <div className="emp__tapa">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.tapa} srcSet={`${p.tapa} 1120w, ${p.grande} 1600w`} sizes="(max-width:820px) 100vw, 64vw" width={1600} height={900} alt={`Portada del episodio con ${quien}: ${tema}`} loading="lazy" decoding="async" />
              </div>
              <div className="emp__datos">
                <h2>
                  <span className="emp__quien">{quien}</span>{" "}
                  <Link className="emp__tit" href={`/episodios/${ep.id}`}>{tema}</Link>
                </h2>
                <p className="emp__fecha">{de ? `${de[0].toUpperCase()}${de.slice(1)}. ` : ""}{dia(ep.published)}</p>
                <a className="btn" href={`https://www.youtube.com/watch?v=${ep.id}`} target="_blank" rel="noopener noreferrer" aria-label={`Ver en YouTube el episodio con ${quien}`}>
                  <svg viewBox="0 0 20 22" aria-hidden="true"><path d="M2 1v20l17-10z" /></svg>
                  Ver en YouTube
                </a>
              </div>
            </div>
          </article>
        );
      })}
    </Empuja>
  );
}
