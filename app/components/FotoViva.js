"use client";

import { useEffect, useRef, useState } from "react";

// La foto que abre el inicio, viva: cada uno respira y se balancea por su lado,
// y la luz del escenario les va pasando. Ninguna cara se deforma ni se cambia.
// Primero carga la foto de siempre, que es la que ve Google; las dos capas entran
// después, cuando la página ya terminó, y son iguales a la foto en el mismo lugar,
// así que el cambio no se nota. Sin JavaScript, con menos movimiento o con ahorro
// de datos queda la foto quieta.
const TAU = Math.PI * 2;
// Tiempos en segundos que no repiten juntos, y dónde tiene la cara cada uno (en %).
const GENTE = [
  { n: "alexis", t: [6.3, 9.8, 14.3], f: 2.1, cx: 63, cy: 32, cerca: 0.55 },
  { n: "pablo", t: [5.4, 8.7, 13.1], f: 0, cx: 36, cy: 30, cerca: 1 },
];

export default function FotoViva({ alt }) {
  const caja = useRef(null);
  const [capa, setCapa] = useState(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData) return;
    let sigue = true, reloj = 0;
    const trae = () => {
      reloj = setTimeout(() => {
        const c = matchMedia("(max-width:820px)").matches ? "-celu" : "";
        Promise.all(GENTE.map((g) => {
          const i = new Image();
          i.src = `/marca/vivo-${g.n}${c}.webp`;
          return i.decode();
        })).then(() => sigue && setCapa(c), () => {});
      }, 400);
    };
    if (document.readyState === "complete") trae();
    else addEventListener("load", trae, { once: true });
    return () => {
      sigue = false;
      clearTimeout(reloj);
      removeEventListener("load", trae);
    };
  }, []);

  useEffect(() => {
    if (capa === null) return;
    const el = caja.current, capas = [...el.querySelectorAll(".vivo")];
    let mx = 0, my = 0, tx = 0, ty = 0, id = 0, seVe = false, t0 = 0;
    // Con el mouse encima la luz va con el mouse; sin mouse, les pasa sola.
    let lx = 50, ly = 32, encima = false, con = 0;
    const sala = el.closest(".sala") || el;
    const cuadro = (t) => {
      if (!t0) t0 = t;
      const s = (t - t0) / 1000;
      const k = Math.min(s / 2.5, 1), va = k * k * (3 - 2 * k); // arranca de a poco
      mx += (tx - mx) * 0.05;
      my += (ty - my) * 0.05;
      con += ((encima ? 1 : 0) - con) * 0.12;
      GENTE.forEach((g, i) => {
        const o = (j, d = 0) => Math.sin((s / g.t[j]) * TAU + g.f + d);
        const giro = va * (0.5 * o(1) + 0.22 * o(2, 1.3));
        const x = va * (0.28 * o(2, 0.4) + mx * 0.9 * g.cerca);
        const y = va * my * 0.35 * g.cerca;
        const aire = 1 + va * 0.0065 * (o(0) * 0.5 + 0.5);
        const e = capas[i].style;
        e.transform = `translate(${x.toFixed(3)}%,${y.toFixed(3)}%) rotate(${giro.toFixed(3)}deg) scale(${aire.toFixed(5)})`;
        e.setProperty("--lx", `${((g.cx + 16 * o(1, 0.9)) * (1 - con) + lx * con).toFixed(2)}%`);
        e.setProperty("--ly", `${((g.cy + 9 * o(2, 2)) * (1 - con) + ly * con).toFixed(2)}%`);
      });
      id = seVe ? requestAnimationFrame(cuadro) : 0;
    };
    // Solo trabaja mientras se ve.
    const ojo = new IntersectionObserver(([e]) => {
      seVe = e.isIntersecting;
      if (seVe && !id) id = requestAnimationFrame(cuadro);
    });
    ojo.observe(el);
    const mueve = (e) => {
      tx = e.clientX / innerWidth - 0.5;
      ty = e.clientY / innerHeight - 0.5;
      encima = sala.contains(e.target);
      if (!encima) return;
      const r = el.getBoundingClientRect();
      lx = ((e.clientX - r.left) / r.width) * 100;
      ly = ((e.clientY - r.top) / r.height) * 100;
    };
    const mouse = matchMedia("(hover:hover)").matches;
    if (mouse) addEventListener("pointermove", mueve, { passive: true });
    return () => {
      ojo.disconnect();
      cancelAnimationFrame(id);
      removeEventListener("pointermove", mueve);
    };
  }, [capa]);

  return (
    <div ref={caja} className={`hero__caras${capa === null ? "" : " vivos"}`}>
      <picture>
        <source media="(max-width:820px)" srcSet="/marca/pablo-y-alexis-celu.webp" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/marca/pablo-y-alexis.webp" width={1500} height={922} alt={alt} fetchPriority="high" />
      </picture>
      {capa === null ? null : (
        <div className="vivos__capas" aria-hidden="true">
          {GENTE.map((g) => (
            <div key={g.n} className={`vivo vivo--${g.n}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/marca/vivo-${g.n}${capa}.webp`} alt="" />
              <i className="vivo__luz" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
