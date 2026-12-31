import { anchoEm } from "../lib/medidas";
import { MESES_LARGO } from "../lib/agenda";

// La fecha, que es a lo que vino la persona, del tamaño de la página.
//
// La raya entre los dos números dura lo que dura el evento: un congreso de dos
// días tiene una raya corta y una temporada, una larga. Todo este bloque es
// aria-hidden porque el texto de la ficha ya dice la fecha con palabras: acá
// se dibuja, no se repite.
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const partes = (iso) => iso.split("-").map(Number);
const utc = (iso) => { const [a, m, d] = partes(iso); return new Date(Date.UTC(a, m - 1, d)); };
const mes = (m) => MESES_LARGO[m - 1].toLowerCase();
const dia = (iso) => DIAS[utc(iso).getUTCDay()];

export function finDe(ev) {
  return ev.fechaFin && ev.fechaFin > ev.fechaInicio ? ev.fechaFin : null;
}

export default function FechaGrande({ ev }) {
  const fin = finDe(ev);
  const [a1, m1, d1] = partes(ev.fechaInicio);
  const [a2, m2, d2] = fin ? partes(fin) : [];
  const dias = fin ? Math.round((utc(fin) - utc(ev.fechaInicio)) / 864e5) + 1 : 1;
  const raya = fin ? Math.min(0.3 + 0.13 * Math.sqrt(dias), 1.15) : 0;
  const em = anchoEm(d1) + (fin ? anchoEm(d2) + raya + 0.24 : 0);
  const mismoMes = fin && m1 === m2 && a1 === a2;
  return (
    <div className="fecha" aria-hidden="true" style={{ "--em": +Math.max(em, 1.25).toFixed(3) }}>
      <div className="fecha__num">
        <span className="fecha__d">{d1}</span>
        {fin ? <i style={{ "--r": +raya.toFixed(2) }} /> : null}
        {fin ? <span className="fecha__d">{d2}</span> : null}
      </div>
      <div className="fecha__pie">
        {!fin ? (
          <><b>{mes(m1)}</b><span>{dia(ev.fechaInicio)}, {a1}</span></>
        ) : mismoMes ? (
          <><b>{mes(m1)}</b><span>{dia(ev.fechaInicio)} a {dia(fin)}, {a1}</span></>
        ) : (
          <><b>{mes(m1)}{a1 !== a2 ? ` ${a1}` : ""}</b><b>{mes(m2)} {a2}</b></>
        )}
      </div>
    </div>
  );
}

// El mes entero, un trazo por día, con los días del evento prendidos. Si dura
// más de dos meses se dibujan los meses y no los días.
export function TiraDeDias({ ev, hoy }) {
  const fin = finDe(ev) || ev.fechaInicio;
  const [a1, m1] = partes(ev.fechaInicio);
  const [a2, m2] = partes(fin);
  const meses = (a2 - a1) * 12 + (m2 - m1) + 1;
  const celdas = [];
  if (meses <= 2) {
    for (let k = 0; k < meses; k++) {
      const m = ((m1 - 1 + k) % 12) + 1;
      const a = a1 + Math.floor((m1 - 1 + k) / 12);
      const n = new Date(Date.UTC(a, m, 0)).getUTCDate();
      for (let d = 1; d <= n; d++) {
        const iso = `${a}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        const si = iso >= ev.fechaInicio && iso <= fin;
        celdas.push({ k: iso, si, hoy: iso === hoy, t: iso === ev.fechaInicio || iso === fin || d === 1 || d === n ? d : "", finde: [0, 6].includes(utc(iso).getUTCDay()) });
      }
    }
  } else {
    const n = Math.max(12, Math.min(meses, 24));
    for (let k = 0; k < n; k++) celdas.push({ k, si: k < meses, t: MESES_LARGO[(m1 - 1 + k) % 12].slice(0, 3).toLowerCase() });
  }
  return (
    <ol className={`dias${meses > 2 ? " dias--meses" : ""}`} aria-hidden="true" style={{ "--n": celdas.length }}>
      {celdas.map((c, i) => (
        <li key={c.k} className={[c.si ? "si" : "", c.hoy ? "hoy" : "", c.finde ? "finde" : ""].filter(Boolean).join(" ") || undefined} style={{ "--i": i }}>
          <span>{c.t}</span>
        </li>
      ))}
    </ol>
  );
}
