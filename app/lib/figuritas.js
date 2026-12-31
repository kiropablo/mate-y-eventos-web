import fs from "node:fs";
import path from "node:path";
import { PORTADAS } from "./portadas.js";
import { getTranscript } from "./transcripts.js";

// Las figuritas de los invitados: adelante la portada del episodio, atrás una
// frase suya. La frase se edita desde /admin y vive en content/figuritas.json.
// Si una frase está vacía, esa figurita no se muestra.

const ARCHIVO = path.join(process.cwd(), "content", "figuritas.json");
export const LARGO = 110;

function frases() {
  try {
    return JSON.parse(fs.readFileSync(ARCHIVO, "utf8")) || {};
  } catch {
    return {};
  }
}

const tarjeta = (id, frase) => {
  const { figurita, tapa } = PORTADAS[id];
  return { id, tapa, ...figurita, frase };
};

export const idsDeFiguritas = () => Object.keys(PORTADAS).filter((id) => PORTADAS[id].figurita);

// Una frase lista para guardar: sin comillas alrededor, que las pone el diseño.
export function limpiarFrase(v) {
  return String(v ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^["“”«]+|["“”»]+$/g, "")
    .trim()
    .slice(0, LARGO);
}

// Todas, para el panel.
export function getFiguritasPanel() {
  const f = frases();
  return idsDeFiguritas().map((id) => tarjeta(id, limpiarFrase(f[id])));
}

// Las que se muestran en la web.
export const getFiguritas = () => getFiguritasPanel().filter((f) => f.frase);

// ¿El invitado lo dijo así? Se busca en la transcripción, sin mirar mayúsculas,
// signos ni ruidos entre corchetes. null = ese episodio no tiene transcripción.
export function esTextual(id, frase) {
  const t = getTranscript(id);
  if (!t) return null;
  const llano = (s) =>
    s
      .replace(/\[[^\]]*\]/g, " ")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();
  return ` ${llano(t)} `.includes(` ${llano(frase)} `);
}
