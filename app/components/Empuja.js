"use client";

import { useEffect, useRef } from "react";

const cl = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);

// El movimiento de los episodios que se empujan, manejado por el scroll de siempre.
// Tres momentos: quieto; después el que viene se asoma y empuja de a poco,
// siguiendo al scroll; y al pasar SUELTA salta como un resorte a su lugar.
// Es igual hacia los dos lados y nunca vuelve a saltar en el mismo punto.
const QUIETO = 0.35, SUELTA = 0.7, ASOMO = 0.24;
// El último también se queda quieto un tramo antes de que la página siga bajando:
// en total, casi una pantalla de scroll, como los demás.
const COLA = 0.5;

export default function Empuja({ children }) {
  const ref = useRef(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const zona = ref.current, sala = zona.querySelector(".empuja__sala"), logo = zona.querySelector(".empuja__logo");
    const epis = [...zona.querySelectorAll(".emp")], n = epis.length;
    const [atras, sigue] = zona.querySelectorAll("[data-va]");
    if (n < 2) return;
    const fin = new AbortController();
    const oye = (el, que, f, o) => el.addEventListener(que, f, { ...o, signal: fin.signal });

    zona.classList.add("empuja--viva");
    // Un poco más de una pantalla de scroll por episodio. Se mide sobre la sala y no
    // sobre la ventana: en el teléfono la ventana cambia al esconderse la barra.
    let paso = 1;
    const mideAlto = () => {
      paso = sala.offsetHeight * 1.35;
      zona.style.height = `${sala.offsetHeight + paso * (n - 1 + COLA)}px`;
    };

    let fijo = 0, descansa = true, reloj = 0;
    let quiere = 0, pos = 0, vel = 0, id = 0, viejo = 0, antes = 0;
    const meta = (q) => {
      if (Math.abs(q - fijo) > SUELTA) fijo = cl(Math.round(q), 0, n - 1);
      const d = q - fijo;
      const x = descansa ? 0 : cl((Math.abs(d) - QUIETO) / (SUELTA - QUIETO));
      return cl(fijo + Math.sign(d) * ASOMO * x ** 1.3, 0, n - 1);
    };
    const pinta = () => {
      const p = cl(pos, 0, n - 1);
      epis.forEach((e, i) => {
        const d = i - p, ve = Math.abs(d) < 0.999;
        e.classList.toggle("ve", ve);
        e.inert = Math.abs(d) > 0.5;
        if (!ve) return;
        e.style.transform = `translate3d(${(d * 100).toFixed(3)}%,0,0)`;
        e.style.setProperty("--d", d.toFixed(4));
      });
      logo.style.setProperty("--giro", `${cl((p - viejo) * -90, -12, 12).toFixed(2)}deg`);
      // Elasticidad: todo se estira un poco al empujar y vuelve a su lugar.
      zona.style.setProperty("--vel", cl((p - viejo) * 3, -1, 1).toFixed(4));
      viejo += (p - viejo) * 0.2;
      const a = Math.round(p);
      atras.disabled = a === 0;
      sigue.disabled = a === n - 1;
    };
    const cuadro = (t) => {
      const dt = Math.min(t - (antes || t), 64);
      antes = t;
      const obj = meta(quiere);
      for (let k = Math.max(1, Math.round(dt / 16.67)); k--; ) {
        vel = (vel + (obj - pos) * 0.08) * 0.74;
        pos += vel;
      }
      if (Math.abs(obj - pos) < 0.0004 && Math.abs(vel) < 0.0004) { pos = obj; vel = 0; }
      pinta();
      id = pos === obj && Math.abs(cl(pos, 0, n - 1) - viejo) < 0.0005 ? 0 : requestAnimationFrame(cuadro);
      if (!id) antes = 0;
    };
    const anda = () => { if (!id) id = requestAnimationFrame(cuadro); };
    const lee = () => cl(-zona.getBoundingClientRect().top / paso, 0, n - 1);
    const mide = () => {
      const q = lee();
      if (q === quiere && pos === quiere) return; // la sección está lejos: nada que hacer
      quiere = q;
      descansa = false;
      // Si se deja de scrollear a mitad del empuje, la pantalla vuelve a su lugar.
      clearTimeout(reloj);
      reloj = setTimeout(() => { descansa = true; anda(); }, 600);
      anda();
    };
    const ir = (i) => scrollTo({ top: scrollY + zona.getBoundingClientRect().top + cl(i, 0, n - 1) * paso, behavior: "smooth" });

    oye(window, "scroll", mide, { passive: true });
    oye(window, "resize", () => { mideAlto(); mide(); });
    oye(zona, "click", (e) => {
      const b = e.target.closest("[data-va]");
      if (b) ir(fijo + +b.dataset.va);
    });
    // Con el teclado: las flechas de costado, solo mientras la sección está en pantalla.
    oye(window, "keydown", (e) => {
      const r = zona.getBoundingClientRect();
      if (e.altKey || e.ctrlKey || e.metaKey || r.top > 40 || r.bottom < innerHeight - 40) return;
      const v = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (v) { e.preventDefault(); ir(fijo + v); }
    });
    // En el teléfono también se puede pasar con el dedo de costado.
    let x0 = 0, y0 = 0;
    oye(zona, "touchstart", (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    oye(zona, "touchend", (e) => {
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.6) ir(fijo - Math.sign(dx));
    }, { passive: true });

    mideAlto();
    quiere = lee();
    pos = viejo = meta(quiere);
    pinta();

    return () => {
      fin.abort();
      clearTimeout(reloj);
      cancelAnimationFrame(id);
      zona.classList.remove("empuja--viva");
      zona.style.height = "";
      for (const e of epis) { e.inert = false; e.style.transform = ""; e.style.removeProperty("--d"); }
    };
  }, []);

  return (
    <section className="empuja" ref={ref} aria-label="Episodios">
      <div className="empuja__sala">
        {children}
        <div className="empuja__logo" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/logo.svg" alt="" width={812} height={1040} loading="lazy" />
        </div>
        <div className="empuja__flechas">
          <button type="button" data-va="-1" aria-label="Episodio anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4M11 5l-7 7 7 7" /></svg></button>
          <button type="button" data-va="1" aria-label="Episodio siguiente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M13 5l7 7-7 7" /></svg></button>
        </div>
      </div>
    </section>
  );
}
