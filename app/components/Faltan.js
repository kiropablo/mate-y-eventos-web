"use client";

import { useEffect, useState } from "react";

// Cuánto falta. Se calcula en el navegador y no en el servidor porque la página
// queda guardada una hora: un "faltan 3 días" guardado ayer es falso hoy.
export default function Faltan({ desde, hasta }) {
  const [texto, setTexto] = useState("");
  useEffect(() => {
    const hoy = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Argentina/Buenos_Aires" });
    const dias = Math.round((Date.parse(desde) - Date.parse(hoy)) / 864e5);
    const fin = hasta || desde;
    if (fin < hoy) setTexto("Ya pasó");
    else if (dias === 0) setTexto("Arranca hoy");
    else if (dias < 0) setTexto(fin === hoy ? "Hoy es el último día" : "Está pasando ahora");
    else if (dias === 1) setTexto("Es mañana");
    else setTexto(`Faltan ${dias} días`);
  }, [desde, hasta]);
  return <p className="faltan" aria-live="off">{texto}</p>;
}
