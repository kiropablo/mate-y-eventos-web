import { Fragment } from "react";
import { anchoEm } from "../lib/medidas";
import PalabraViva from "./PalabraViva";

// La palabra que actúa: la única en rosa de cada pantalla.
//
// ES TEXTO, NO UNA IMAGEN, y en el HTML va entera: lo que leen Google, un
// asistente o quien copia el título es la palabra tal cual. El ancho sale de
// lib/medidas.js, que tiene medida la fuente: por eso ocupa justo su columna
// desde el primer cuadro, sin medir nada en el navegador.
//
// "entera" es para los títulos de las páginas que más entran por Google (los
// cortes de la agenda y los términos del glosario): ahí no se separa nunca.
//
// LAS LETRAS VAN SIEMPRE DERECHAS Y PAREJAS (pedido de Pablo, 31/12): ninguna se
// estira ni se achata. La palabra actúa con cómo entra (sube, cae, se abre, se
// llena), no con la forma. El movimiento vive en globals.css y se apaga con
// prefers-reduced-motion.

// Una palabra sola va en un renglón; un término de varias se reparte en dos o
// tres para que las letras salgan lo más grandes posible.
function renglones(texto) {
  const p = texto.split(" ");
  const cuantos = p.length < 2 || texto.length < 9 ? 1 : texto.length < 26 ? 2 : 3;
  if (cuantos === 1) return [texto];
  let mejor = null;
  const probar = (cortes) => {
    const r = [];
    let a = 0;
    for (const c of [...cortes, p.length]) { r.push(p.slice(a, c).join(" ")); a = c; }
    const peor = Math.max(...r.map((x) => anchoEm(x.toUpperCase())));
    if (!mejor || peor < mejor[0]) mejor = [peor, r];
  };
  for (let i = 1; i < p.length; i++) {
    if (cuantos === 2 || p.length === 2) probar([i]);
    else for (let j = i + 1; j < p.length; j++) probar([i, j]);
  }
  return mejor[1];
}

// Los actos que mueven cada letra por separado. En el HTML la palabra viaja
// entera; las letras se separan recién en el navegador, cuando entra en
// pantalla (ver PalabraViva).
const POR_LETRA = new Set(["sube", "aprieta", "entra", "abre", "suena"]);

export default function Palabra({ children, acto = "entra", tope = "3.2em", entera = false }) {
  const texto = String(children);
  const separa = !entera && POR_LETRA.has(acto);
  const filas = renglones(texto);
  const em = Math.max(...filas.map((r) => anchoEm(r.toUpperCase())));
  const props = {
    className: `palabra palabra--${acto}${separa ? "" : " palabra--entera"}`,
    style: { "--em": +(em * 1.012).toFixed(3), "--tope": tope, "--sube": /[áéíóúñü]/i.test(texto) ? 0.17 : 0 },
  };
  // "diseña" se va llenando letra por letra, como un plano que se pinta. Los
  // cortes salen de lo que mide cada letra: es un fondo, el texto sigue entero.
  if (acto === "disena") {
    const letras = [...texto.toUpperCase()];
    const total = anchoEm(letras.join(""));
    let x = 0;
    props.style["--pasos"] = letras
      .map((l, i) => {
        const a = x, tono = i === letras.length - 1 ? 1 : +(0.13 * i).toFixed(2);
        x += anchoEm(l);
        return `rgb(250 70 145/${tono}) ${((a / total) * 100).toFixed(2)}% ${((x / total) * 100).toFixed(2)}%`;
      })
      .join(",");
  }
  if (separa) return <PalabraViva {...props} filas={filas} />;
  return (
    <span {...props}>
      {filas.map((r, j) => (
        <Fragment key={j}>{j > 0 ? " " : null}<span className="ren" style={{ "--i": j }}>{r}</span></Fragment>
      ))}
    </span>
  );
}
