"use client";

import { useEffect, useRef } from "react";

// El carrusel que gira sin fin, para los dos lados.
//
// No hay copias: cada episodio está una sola vez en la página, y el que sale por un
// lado vuelve a entrar por el otro. Así Google y los lectores de pantalla leen la
// misma lista de siempre, sin links ni títulos repetidos.
// Se mueve con los botones, arrastrando cualquier imagen con el mouse o con el dedo,
// de costado con el trackpad y con el teclado. Sin JavaScript queda la tira común.
export default function Carrusel({ children, className }) {
  const ref = useRef(null);

  useEffect(() => {
    const zona = ref.current, pista = zona.querySelector(".pista"), li = [...pista.children], n = li.length;
    if (n < 3) return;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fin = new AbortController();
    const oye = (el, que, f, o) => el.addEventListener(que, f, { ...o, signal: fin.signal });

    let paso = 1, total = 1, desde = 0, gira = false;
    let pos = 0, meta = 0, id = 0, antes = 0;
    const pinta = () => {
      if (!gira) return;
      li.forEach((el, i) => {
        const x = i * paso, va = ((((x - pos + desde) % total) + total) % total) - desde;
        el.style.transform = `translate3d(${(va - x).toFixed(2)}px,0,0)`;
      });
    };
    const mide = () => {
      pista.classList.remove("pista--gira");
      for (const el of li) el.style.transform = "";
      const viejo = paso;
      paso = li[1].offsetLeft - li[0].offsetLeft;
      total = paso * n;
      const borde = li[0].offsetLeft - pista.offsetLeft;
      // Tiene que haber más episodios que pantalla; si no, queda la tira común.
      gira = total >= pista.clientWidth + paso;
      if (!gira) return;
      pos = meta = Math.round(pos / viejo) * paso;
      // Hasta dónde llegan por la izquierda: el borde de la pantalla y un poco más.
      desde = Math.min(borde + paso, total - (pista.clientWidth - borde));
      pista.scrollLeft = 0;
      pista.classList.add("pista--gira");
      pinta();
    };
    const cuadro = (t) => {
      const dt = Math.min(t - (antes || t - 16), 50);
      antes = t;
      pos += (meta - pos) * (1 - Math.exp(-dt / 130));
      if (Math.abs(meta - pos) < 0.2) pos = meta;
      pinta();
      id = pos === meta ? 0 : requestAnimationFrame(cuadro);
      if (!id) antes = 0;
    };
    const anda = () => {
      if (quieto) { pos = meta; pinta(); }
      else if (!id) id = requestAnimationFrame(cuadro);
    };
    const encaja = (x) => Math.round(x / paso) * paso;

    oye(zona, "click", (e) => {
      const b = e.target.closest("[data-ir]");
      if (!b) return;
      if (!gira) { pista.scrollBy({ left: b.dataset.ir * paso, behavior: quieto ? "auto" : "smooth" }); return; }
      meta = encaja(meta) + b.dataset.ir * paso;
      anda();
    });

    // Arrastrar. Recién cuenta como arrastre después de unos píxeles: un clic común
    // sigue abriendo el episodio, y soltar después de arrastrar no abre nada.
    let toca = null, arrastro = false;
    oye(pista, "pointerdown", (e) => {
      if (!gira || e.button !== 0) return;
      arrastro = false;
      toca = { id: e.pointerId, x: e.clientX, y: e.clientY, pos, ux: e.clientX, ut: e.timeStamp, v: 0 };
    });
    oye(window, "pointermove", (e) => {
      if (!toca || e.pointerId !== toca.id) return;
      const dx = e.clientX - toca.x;
      if (!arrastro) {
        if (Math.abs(dx) < 6) return;
        arrastro = true;
        toca.x = e.clientX;
        toca.pos = pos;
        pista.setPointerCapture(e.pointerId);
        pista.classList.add("pista--agarrada");
        cancelAnimationFrame(id);
        id = 0;
        antes = 0;
        return;
      }
      const dt = e.timeStamp - toca.ut;
      if (dt > 0) toca.v = toca.v * 0.7 + ((e.clientX - toca.ux) / dt) * 0.3;
      toca.ux = e.clientX;
      toca.ut = e.timeStamp;
      pos = meta = toca.pos - dx;
      pinta();
    });
    const suelta = (e) => {
      if (!toca || e.pointerId !== toca.id) return;
      if (arrastro) {
        pista.classList.remove("pista--agarrada");
        // Sigue un poco con el envión que traía, y frena justo en un episodio.
        const v = e.timeStamp - toca.ut > 90 ? 0 : toca.v;
        meta = encaja(pos - Math.min(Math.max(v * 320, -paso * 3), paso * 3));
        anda();
        setTimeout(() => { arrastro = false; }, 0);
      }
      toca = null;
    };
    oye(window, "pointerup", suelta);
    oye(window, "pointercancel", suelta);
    oye(pista, "click", (e) => { if (arrastro) { e.preventDefault(); e.stopPropagation(); } }, { capture: true });
    oye(pista, "dragstart", (e) => e.preventDefault());

    let reloj = 0;
    oye(pista, "wheel", (e) => {
      if (!gira || e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      cancelAnimationFrame(id);
      id = 0;
      pos = meta = pos + e.deltaX;
      pinta();
      clearTimeout(reloj);
      reloj = setTimeout(() => { meta = encaja(pos); anda(); }, 160);
    }, { passive: false });

    // Con el tabulador, el episodio elegido viene solo a la vista por el camino corto.
    oye(pista, "focusin", (e) => {
      if (!gira || !e.target.matches(":focus-visible")) return;
      pista.scrollLeft = 0;
      const i = li.indexOf(e.target.closest("li"));
      const falta = ((((i * paso - meta) % total) + total * 1.5) % total) - total / 2;
      meta = encaja(meta + falta);
      anda();
    });

    mide();
    const ojo = new ResizeObserver(mide);
    ojo.observe(pista);
    return () => {
      fin.abort();
      ojo.disconnect();
      clearTimeout(reloj);
      cancelAnimationFrame(id);
      pista.classList.remove("pista--gira", "pista--agarrada");
      for (const el of li) el.style.transform = "";
    };
  }, []);

  return <section className={className} ref={ref}>{children}</section>;
}
