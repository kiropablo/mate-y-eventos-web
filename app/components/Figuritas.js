"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Forma } from "./Escena";

// Las figuritas de los invitados: adelante la portada, atrás la frase y el botón
// al episodio. Con mouse se dan vuelta al pasar; con el dedo o el teclado, al
// tocarlas. Giran con un resorte pesado: arrancan lento, se pasan un poquito y
// se asientan. Sin JavaScript se ven las portadas, y las frases están en el HTML.
export default function Figuritas({ lista, adelanto = false }) {
  const mesa = useRef(null);

  useEffect(() => {
    const fin = new AbortController();
    const oye = (el, que, f) => el.addEventListener(que, f, { signal: fin.signal });
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = matchMedia("(hover:hover)").matches;
    const figus = [...mesa.current.querySelectorAll(".fig")].map((el) => ({
      el, cuerpo: el.querySelector(".fig__cuerpo"), frente: el.querySelector(".fig__frente"),
      dorso: el.querySelector(".fig__dorso"), link: el.querySelector(".btn"),
      a: 0, va: 0, x: 0, y: 0, tx: 0, ty: 0, alto: 0, vuelta: false, encima: false,
    }));
    let id = 0, antes = 0;

    const pinta = (f) => {
      const medio = Math.abs(Math.sin((f.a * Math.PI) / 180)); // 1 = de canto
      const alto = Math.min(1, f.alto * 0.45 + medio * 0.75);
      f.cuerpo.style.transform = `translate3d(0,${(-alto * 10).toFixed(2)}px,${(alto * 70).toFixed(2)}px) rotateX(${f.y.toFixed(2)}deg) rotateY(${(f.a + f.x).toFixed(2)}deg)`;
      const s = f.el.style;
      s.setProperty("--alto", alto.toFixed(3));
      s.setProperty("--ancho", (1 - medio * 0.72).toFixed(3));
      s.setProperty("--brilla", Math.min(0.85, f.alto * 0.7 + medio * 0.5).toFixed(3));
      s.setProperty("--bx", `${(50 - f.x * 5 - (f.a % 180) * 0.5).toFixed(1)}%`);
    };

    const cuadro = (t) => {
      let dt = Math.min(0.05, (t - antes) / 1000 || 0.016), vivo = false;
      antes = t;
      for (const f of figus) {
        const meta = f.vuelta ? 180 : 0, arriba = f.encima || f.vuelta ? 1 : 0;
        for (let r = dt; r > 0; r -= 0.008) {
          const h = Math.min(r, 0.008);
          f.va += (72 * (meta - f.a) - 11.5 * f.va) * h; // peso
          f.a += f.va * h;
        }
        const k = 1 - Math.exp(-dt * 7);
        f.x += (f.tx - f.x) * k; f.y += (f.ty - f.y) * k; f.alto += (arriba - f.alto) * k;
        const sigue = Math.abs(meta - f.a) + Math.abs(f.va) * 0.1 + Math.abs(f.tx - f.x) + Math.abs(f.ty - f.y) + Math.abs(arriba - f.alto) * 10 > 0.06;
        if (sigue || f.sucia) { pinta(f); vivo = vivo || sigue; }
        f.sucia = sigue;
      }
      id = vivo ? requestAnimationFrame(cuadro) : 0;
    };
    const anda = () => { if (!quieto && !id) { antes = 0; id = requestAnimationFrame(cuadro); } };

    const da = (f, si) => {
      if (si) for (const o of figus) if (o !== f && o.vuelta) da(o, false); // de a una
      f.vuelta = si;
      f.el.classList.toggle("vuelta", si);
      f.el.classList.toggle("arriba", si);
      f.frente.setAttribute("aria-expanded", si);
      f.dorso.setAttribute("aria-hidden", !si);
      f.link.tabIndex = si ? 0 : -1;
      anda();
    };

    for (const f of figus) {
      let espera;
      if (mouse) {
        oye(f.el, "pointerenter", () => { f.encima = true; clearTimeout(espera); espera = setTimeout(() => da(f, true), 140); anda(); });
        oye(f.el, "pointermove", (e) => {
          const c = f.el.getBoundingClientRect();
          f.tx = ((e.clientX - c.left) / c.width - 0.5) * 13;
          f.ty = -((e.clientY - c.top) / c.height - 0.5) * 10;
          anda();
        });
        oye(f.el, "pointerleave", () => { clearTimeout(espera); f.encima = false; f.tx = f.ty = 0; da(f, false); });
      }
      // Con el dedo o el teclado: un toque la da vuelta, otro la deja como estaba.
      oye(f.frente, "click", (e) => {
        if (mouse && e.detail) return; // con mouse ya la dio vuelta al pasar
        da(f, true);
        if (!e.detail) f.link.focus({ preventScroll: true });
      });
      oye(f.dorso, "click", (e) => { if (!mouse && !e.target.closest("a")) da(f, false); });
      oye(f.el, "keydown", (e) => { if (e.key === "Escape" && f.vuelta) { da(f, false); f.frente.focus(); } });
      oye(f.el, "focusout", (e) => { if (!f.el.contains(e.relatedTarget) && !f.encima && f.link.matches(":focus-visible") === false && mouse) da(f, false); });
    }
    return () => {
      fin.abort();
      cancelAnimationFrame(id);
    };
  }, []);

  return (
    <ul className={adelanto ? "mesa mesa--tres" : "mesa"} ref={mesa}>
      {lista.map((f) => (
        <li className="fig" key={f.id} style={{ "--c": f.color, "--l": f.luz }}>
          <div className="fig__sombra" aria-hidden="true" />
          <div className="fig__cuerpo">
            <button className="fig__cara fig__frente" type="button" aria-expanded="false" aria-label={`${f.nombre}: dar vuelta la figurita`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.tapa} width={1280} height={720} alt={`Portada del episodio con ${f.nombre}`} loading="lazy" />
              <i className="fig__brillo" aria-hidden="true" />
            </button>
            <div className="fig__cara fig__dorso" aria-hidden="true">
              <Forma de={f.pieza} />
              <i className="fig__brillo" aria-hidden="true" />
              <blockquote>“{f.frase}”</blockquote>
              <div className="fig__pie">
                <b>{f.nombre}</b>
                <Link className="btn" tabIndex={-1} href={`/episodios/${f.id}`}>
                  <svg viewBox="0 0 20 22" aria-hidden="true"><path d="M2 1v20l17-10z" /></svg>
                  Ver el episodio
                </Link>
              </div>
            </div>
            {["d", "i", "a", "b"].map((l) => (
              <i className={`fig__canto fig__canto--${l}`} key={l} aria-hidden="true" />
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}
