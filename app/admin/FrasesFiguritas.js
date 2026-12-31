"use client";

import { useEffect, useState } from "react";

// La pestaña "Figuritas" del panel: la frase del dorso de cada una, con el
// dorso al lado para ver cómo queda antes de guardar.

const CSS = `
.frases{display:grid;gap:26px;margin:18px 0 24px}
.frases__fila{display:grid;grid-template-columns:minmax(0,340px) minmax(0,1fr);gap:24px;align-items:start}
.frases__dorso{aspect-ratio:16/9;display:flex;flex-direction:column;justify-content:space-between;padding:20px;color:#fff;background:radial-gradient(ellipse 80% 95% at 24% 12%,var(--l),transparent 72%),var(--c)}
.frases__dorso q{quotes:"“" "”";font-weight:620;font-size:25px;line-height:1.08;letter-spacing:-.02em;text-wrap:balance}
.frases__dorso b{font-weight:600}
.frases__fila[data-vacia] .frases__dorso{opacity:.45}
.frases__ojo{color:#ffb35a}
@media(max-width:700px){.frases__fila{grid-template-columns:1fr;gap:12px}}
`;

export default function FrasesFiguritas() {
  const [lista, setLista] = useState(null);
  const [frases, setFrases] = useState({});
  const [largo, setLargo] = useState(110);
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    let va = true;
    fetch("/api/admin/figuritas")
      .then((r) => r.json())
      .then((d) => {
        if (!va) return;
        if (!d.ok) throw new Error(d.error);
        setLista(d.figuritas);
        setLargo(d.largo);
        setFrases(Object.fromEntries(d.figuritas.map((f) => [f.id, f.frase])));
      })
      .catch((e) => va && setAviso({ mal: true, texto: e.message || "No se pudieron leer las frases." }));
    return () => {
      va = false;
    };
  }, []);

  if (!lista) return <div className="adm-vacio">{aviso ? aviso.texto : "Cargando las figuritas…"}</div>;

  const cambiadas = lista.filter((f) => frases[f.id].trim() !== f.frase);

  async function guardar() {
    setGuardando(true);
    setAviso(null);
    try {
      const res = await fetch("/api/admin/figuritas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ frases: Object.fromEntries(cambiadas.map((f) => [f.id, frases[f.id]])) }),
      });
      const d = await res.json();
      if (!d.ok) throw new Error(d.error || "No se pudo guardar.");
      setLista(lista.map((f) => (f.id in d.frases ? { ...f, frase: d.frases[f.id], textual: d.textual[f.id] } : f)));
      setFrases({ ...frases, ...d.frases });
      setAviso({ texto: d.mensaje });
    } catch (e) {
      setAviso({ mal: true, texto: e.message });
    }
    setGuardando(false);
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="frases">
        {lista.map((f) => {
          const frase = frases[f.id];
          const igual = frase.trim() === f.frase;
          return (
            <div className="frases__fila" key={f.id} data-vacia={frase.trim() ? undefined : ""} style={{ "--c": f.color, "--l": f.luz }}>
              <div className="frases__dorso" aria-hidden="true">
                {frase.trim() ? <q>{frase.trim()}</q> : <span>Sin frase: no se muestra</span>}
                <b>{f.nombre}</b>
              </div>
              <div className="adm-campo">
                <label htmlFor={`frase-${f.id}`}>{f.nombre}</label>
                <textarea
                  id={`frase-${f.id}`}
                  rows={3}
                  maxLength={largo}
                  value={frase}
                  onChange={(e) => setFrases({ ...frases, [f.id]: e.target.value })}
                />
                <p className="adm-ayuda">
                  {frase.length} de {largo} letras. Las comillas se ponen solas.
                  {igual ? "" : " Sin guardar."}
                </p>
                {igual && f.textual === false ? (
                  <p className="adm-ayuda frases__ojo">
                    Ojo: así, palabra por palabra, no está en la transcripción del episodio. Escuchala antes de dejarla.
                  </p>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
      {aviso ? <div className="adm-aviso" role="status">{aviso.texto}</div> : null}
      <div className="adm-exportar">
        <span>{cambiadas.length ? `${cambiadas.length === 1 ? "Una frase" : `${cambiadas.length} frases`} sin guardar.` : "Todo guardado."}</span>
        <button type="button" className="adm-btn" onClick={guardar} disabled={!cambiadas.length || guardando}>
          {guardando ? "Guardando…" : "Guardar"}
        </button>
      </div>
    </>
  );
}
