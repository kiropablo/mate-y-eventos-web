import Link from "next/link";
import Palabra from "./Palabra";
import { Pieza } from "./Escena";
import { LINKS } from "../lib/site";

// El retrato de cada uno, con el diseño de su página del dossier: la foto de
// estudio en blanco y negro sale del fondo y se funde hacia el texto, y del otro
// lado hay luz violeta. Pablo va a la izquierda y Alexis a la derecha.
//
// Las caras van como son: solo pasan a blanco y negro. La foto es una <img> de
// verdad, con su nombre en el alt, para que Google Imágenes la siga leyendo.
//
// La misma pieza abre /sobre/pablo-quiroga y /sobre/alexis-vidal (ahí el nombre
// es el h1) y presenta a los dos en /sobre (ahí es un h3 con link).
const FOTOS = {
  "pablo-quiroga": { src: "/marca/retrato-pablo", w: 941, h: 1500, lado: "izq" },
  "alexis-vidal": { src: "/marca/retrato-alexis", w: 853, h: 1280, lado: "der" },
};

// La biografía se guarda en texto plano y el link se pone acá, al dibujarla.
export function conLinkAV(texto) {
  return String(texto || "")
    .split("AV Eventos")
    .flatMap((trozo, i) =>
      i === 0
        ? [trozo]
        : [
            <a key={`av-${i}`} href={LINKS.webAvEventos} target="_blank" rel="noopener noreferrer">
              AV Eventos
            </a>,
            trozo,
          ]
    );
}

export default function Retrato({ p, abre = false, migas = null, children }) {
  const f = FOTOS[p.id];
  const [antes, palabra, acto] = p.frase;
  return (
    <section className={`retrato retrato--${f.lado}${abre ? " retrato--abre" : ""}`} data-accent="blue">
      <div className="retrato__luz" aria-hidden="true" />
      <picture>
        <source media="(max-width:820px)" srcSet={`${f.src}-celu.webp`} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="retrato__foto"
          src={`${f.src}.webp`}
          alt={p.nombre}
          width={f.w}
          height={f.h}
          {...(abre ? { fetchPriority: "high" } : { loading: "lazy" })}
        />
      </picture>
      <div className="piezas" aria-hidden="true">
        <Pieza de={f.lado === "izq" ? "franjas" : "bombilla"} k={f.lado === "izq" ? 0.9 : -1.02} y="9%" h="min(17vw,250px)" />
      </div>
      <div className="wrap">
        <div className="retrato__texto">
          {migas}
          <p className="retrato__frase">
            {antes} <Palabra acto={acto} tope="3.3em">{palabra}</Palabra>
          </p>
          <p className="lead reveal">{conLinkAV(p.resumen)}</p>
          {children}
          {abre ? (
            <h1 className="retrato__nombre">{p.nombre}</h1>
          ) : (
            <h3 className="retrato__nombre">
              <Link href={`/sobre/${p.id}`}>{p.nombre}</Link>
            </h3>
          )}
          <p className="retrato__rol">{p.rol}</p>
          <div className="botones">
            {/* Al sitio de la productora, no a su LinkedIn: un botón que se
                llama como la empresa tiene que llevar a la empresa. */}
            {!abre ? <Link className="btn" href={`/sobre/${p.id}`}>Conocé a {p.nombre.split(" ")[0]}</Link> : null}
            {p.perfil ? (
              <a className="btn btn--ghost" href={p.perfil} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            ) : null}
            {abre ? (
              <a className="btn btn--ghost" href={LINKS.webAvEventos} target="_blank" rel="noopener noreferrer">AV Eventos</a>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
