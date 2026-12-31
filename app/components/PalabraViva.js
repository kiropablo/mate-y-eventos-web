"use client";

import { useEffect, useRef, useState } from "react";

// Una palabra que cambia letra por letra. Sale del servidor entera;
// cuando entra en pantalla se abre en letras y cada una llega a su lugar. --m es
// la distancia al centro de la palabra, de -1 a 1.
export default function PalabraViva({ filas, className, style }) {
  const ref = useRef(null);
  const [viva, setViva] = useState(false);
  useEffect(() => {
    const ojo = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setViva(true);
        ojo.disconnect();
      },
      { threshold: 0.4 }
    );
    ojo.observe(ref.current);
    return () => ojo.disconnect();
  }, []);
  let k = 0;
  return (
    <span ref={ref} className={viva ? `${className} viva` : className} style={style}>
      {filas.map((r, j) => (
        <span className="ren" key={j}>
          {viva
            ? [...r].map((c, i, t) => (
                <span className="lt" key={k} style={{ "--i": k++, "--m": +((2 * i) / Math.max(t.length - 1, 1) - 1).toFixed(2) }}>{c}</span>
              ))
            : r}
        </span>
      ))}
    </span>
  );
}
