// La descripción del video, tal como está en YouTube, pero diagramada: el
// primer párrafo abre en grande y los renglones que empiezan con → son los
// puntos que deja el episodio. No se cambia ni una palabra.
export default function Descripcion({ children }) {
  const bloques = String(children).trim().split(/\n\s*\n/);
  const salida = [];
  bloques.forEach((b, i) => {
    let puntos = [];
    let texto = [];
    const cerrarP = () => {
      if (puntos.length) salida.push(<ul className="puntos" key={`u${salida.length}`}>{puntos}</ul>);
      puntos = [];
    };
    const cerrarT = () => {
      if (texto.length) salida.push(<p className={i === 0 ? "bajada" : undefined} key={`p${salida.length}`}>{texto.join("\n")}</p>);
      texto = [];
    };
    for (const l of b.split("\n")) {
      const m = l.match(/^\s*→\s*(.+)$/);
      if (!m) { cerrarP(); texto.push(l); continue; }
      cerrarT();
      const c = m[1].indexOf(": ");
      puntos.push(<li key={puntos.length}>{c > 0 ? <><b>{m[1].slice(0, c)}:</b> {m[1].slice(c + 2)}</> : m[1]}</li>);
    }
    cerrarP();
    cerrarT();
  });
  return <div className="ep-desc ep-desc--entera">{salida}</div>;
}
