"use client";

// De cliente por peso, no por comportamiento: así los trazos viajan una sola
// vez en el JavaScript compartido y no repetidos en los datos de cada página.
// En el HTML del servidor sale igual, entero.
import { PIEZAS, FORMAS } from "../lib/piezas";

// La escenografía de cada página: la luz violeta y las piezas del mate.
// Es puro decorado (aria-hidden) y va siempre atrás: nunca toca una cara, una
// letra ni el logo. Las piezas se encienden al entrar y se corren apenas con
// el scroll; con prefers-reduced-motion quedan quietas y completas.
//
// Cada pieza: [cuál, k, y, alto, k en celular, y en celular, alto en celular].
// k es el lugar a lo ancho: -1 es el borde izquierdo del texto y 1 el derecho.
const TRES = ["tres", 0.56, "15%"];
const ESCENAS = {
  episodios: { luz: "78% 30% 60% 80% 12% 0%", foto: "set", p: [["franjas", 0.72, "14%", "min(30vw,460px)", 0.62, "5%"], ["bombilla", 1.06, "44%"], ["tres", 0.3, "15%"]] },
  episodio: { luz: "30% 34% 66% 66% 92% 6%", foto: "tubos", p: [["m", 1.09, "78%", null, 0.8, "88%"], ["bombilla", -1.52, "70%"]] },
  articulos: { luz: "20% 40% 58% 78% 94% 6%", foto: "flores", p: [["m", 0.8, "10%", "min(34vw,520px)", 0.6, "4%"], ["tres", 0.44, "68%"]] },
  agenda: { luz: "70% 26% 66% 70% 4% 60%", foto: "expo", p: [["bombilla", 0.6, "4%", "min(36vw,560px)", 0.56, "4%"], ["franjas", -1.38, "46%"], ["tres", 0.34, "8%"]] },
  ficha: { luz: "76% 40% 60% 74% 8% 0%", foto: "expo", p: [["m", -1.46, "46%"], ["bombilla", 1.07, "7%", null, 0.72, "3%"]] },
  semana: { luz: "30% 30% 62% 74% 92% 30%", foto: "expo", p: [["franjas", 0.86, "10%", "min(30vw,460px)", 0.7, "4%"], ["tres", 0.5, "15%"]] },
  numeros: { luz: "84% 44% 50% 80% 20% 0%", foto: "expo", p: [["m", 0.84, "14%", "min(30vw,460px)", 0.66, "4%"], ["tres", 0.42, "15%"]] },
  glosario: { luz: "24% 34% 60% 80% 90% 70%", foto: "flores", p: [["franjas", 0.78, "8%", "min(34vw,520px)", 0.62, "5%"], ["bombilla", -1.46, "48%"], TRES] },
  termino: { luz: "50% 46% 74% 74% 96% 0%", foto: "flores", p: [["bombilla", 1.0, "8%", "min(27vw,420px)", 0.74, "3%"], ["tres", 0.52, "15%"]] },
  sobre: { luz: "64% 40% 56% 80% 96% 6%", foto: "tubos", p: [["bombilla", 0.13, "12%", null, -1.16, "46%"], ["franjas", 0.98, "14%", null, 0.86, "50%"], ["tres", 0.64, "4%"]] },
  persona: { luz: "78% 46% 50% 78% 6% 20%", foto: "foco", p: [["franjas", 0.98, "8%", null, 0.76, "3%"], ["m", -1.46, "44%"]] },
  marcas: { luz: "36% 46% 72% 66% 96% 20%", foto: "set", p: [["franjas", 0.86, "4%", "min(30vw,460px)", 0.7, "4%"], ["m", -1.46, "52%"], ["tres", 0.66, "72%"]] },
  contacto: { luz: "50% 40% 80% 72% 96% 0%", foto: "foco", p: [["bombilla", 1.04, "28%", null, 0.72, "4%"], ["m", -1.46, "10%"], TRES] },
  correo: { luz: "40% 50% 74% 80% 90% 0%", foto: "flores", p: [["bombilla", 0.62, "6%", "min(40vw,620px)", 0.5, "5%"], ["tres", 0.34, "15%"]] },
  prensa: { luz: "22% 40% 58% 78% 90% 10%", foto: "set", p: [["m", 0.72, "8%", "min(32vw,480px)", 0.62, "4%"], ["tres", 0.42, "64%"]] },
  invitados: { luz: "76% 34% 58% 80% 8% 4%", foto: "tubos", p: [["bombilla", 0.76, "8%", "min(32vw,480px)", 0.62, "4%"], ["tres", 0.5, "15%"]] },
  imperdibles: { luz: "30% 40% 68% 76% 94% 4%", foto: "expo", p: [["m", 0.88, "6%", "min(30vw,460px)", 0.7, "4%"], ["franjas", -1.46, "50%"], ["tres", 0.62, "70%"]] },
  legal: { luz: "86% 20% 46% 70% 10% 0%", foto: "cortina", p: [["bombilla", 1, "10%", null, 0.74, "4%"]] },
};

function Trazo({ de, className, style }) {
  const p = PIEZAS[de] || FORMAS[de];
  const [, , w, h] = p.v.split(" ");
  return (
    <svg className={className} style={style} viewBox={p.v} width={w} height={h} fill="none" strokeWidth={p.w} aria-hidden="true">
      {p.d.map((d, i) => (
        <path key={i} d={d} pathLength="1" style={{ "--i": i }} />
      ))}
    </svg>
  );
}

export function Pieza({ de, k, y, h, mk, my, mh }) {
  const chica = de === "tres" || de === "mate";
  return (
    <Trazo
      de={de}
      className={`pz${chica ? " pz--chica" : ""}${k < -1 ? " pz--izq" : ""}${mk == null ? " pz--compu" : ""}`}
      style={{ "--k": k, "--y": y, ...(h ? { "--h": h } : {}), ...(mk != null ? { "--mk": mk, "--my": my } : {}), ...(mh ? { "--mh": mh } : {}) }}
    />
  );
}

export function Forma({ de, style }) {
  return <Trazo de={de} className="forma" style={style} />;
}

// La luz violeta. Con `foto`, atrás se adivina el set: una foto real sin gente,
// tan tenue que es más textura que imagen. Va por CSS, no como imagen de la página.
export function Luz({ de, foto, funde = false }) {
  const [x, y, rx, ry, x2, y2] = de.split(" ");
  return <div className={`fondo${funde ? " fondo--funde" : ""}${foto ? ` fondo--${foto}` : ""}`} aria-hidden="true" style={{ "--x": x, "--y": y, "--rx": rx, "--ry": ry, "--x2": x2, "--y2": y2 }} />;
}

export function Piezas({ lista }) {
  return (
    <div className="piezas" aria-hidden="true">
      {lista.map(([de, k, y, h, mk, my, mh], i) => (
        <Pieza key={i} {...{ de, k, y, h, mk, my, mh }} />
      ))}
    </div>
  );
}

export default function Escena({ de }) {
  const e = ESCENAS[de];
  return (
    <div className="escena" aria-hidden="true">
      <Luz de={e.luz} foto={e.foto} />
      <Piezas lista={e.p} />
    </div>
  );
}
