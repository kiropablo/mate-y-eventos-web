"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// El movimiento del sitio. Todo lo que hay acá es un agregado: sin JavaScript
// las páginas se ven enteras, y con prefers-reduced-motion quedan quietas.
export default function Motion() {
  const pathname = usePathname();
  const primera = useRef(true);

  // Cuánto se leyó de la página, de 0 a 1, en --p. Lo usan la raya de arriba y
  // el mate de los artículos, que se va llenando.
  useEffect(() => {
    const raiz = document.documentElement;
    let pedido = 0;
    const cuadro = () => {
      pedido = 0;
      const h = raiz.scrollHeight - window.innerHeight;
      raiz.style.setProperty("--p", h > 0 ? Math.min(window.scrollY / h, 1).toFixed(4) : "0");
    };
    const alMover = () => {
      if (!pedido) pedido = requestAnimationFrame(cuadro);
    };
    window.addEventListener("scroll", alMover, { passive: true });
    window.addEventListener("resize", alMover);
    cuadro();
    return () => {
      window.removeEventListener("scroll", alMover);
      window.removeEventListener("resize", alMover);
      cancelAnimationFrame(pedido);
    };
  }, []);

  useEffect(() => {
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // El barrido de luz, solo al pasar de una página a otra.
    const barrido = document.getElementById("barrido");
    if (!primera.current && barrido && !quieto) {
      barrido.classList.remove("va");
      void barrido.offsetWidth;
      barrido.classList.add("va");
    }
    primera.current = false;

    const contar = (el) => {
      const hasta = +el.dataset.to;
      if (quieto) return;
      let t0 = null;
      const paso = (t) => {
        if (!t0) t0 = t;
        const p = Math.min((t - t0) / 1400, 1);
        el.textContent = Math.round(hasta * (1 - Math.pow(1 - p, 4))).toLocaleString("es-AR");
        if (p < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    };
    const entrar = (el) => {
      if (el.classList.contains("palabra")) el.classList.add("actua");
      else el.classList.add("in");
      if (el.classList.contains("stat")) el.querySelectorAll(".cnt").forEach(contar);
    };

    // Lo que ya está a la vista no se esconde nunca: se marca ANTES de poner
    // html.js, en el mismo bloque, así el navegador no llega a pintarlo apagado.
    const todos = [...document.querySelectorAll(".reveal,.palabra--entera,.crece,.pie__mate")];
    const alto = window.innerHeight;
    for (const el of todos) {
      const r = el.getBoundingClientRect();
      if (r.top < alto && r.bottom > 0) entrar(el);
    }
    document.documentElement.classList.add("js");

    const ojo = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (!e.isIntersecting) continue;
          entrar(e.target);
          ojo.unobserve(e.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    for (const el of todos) if (!el.matches(".in,.actua")) ojo.observe(el);

    // El seguidor: la luz que acompaña al mouse sobre las caras. En un
    // teléfono, donde no hay mouse, se queda donde la puso la página.
    const salas = [...document.querySelectorAll(".sala")];
    const sueltas = [];
    if (!quieto && matchMedia("(hover:hover)").matches) {
      for (const s of salas) {
        // La posición se mide sobre la capa de luz y no sobre la sección: en el
        // inicio la capa es más ancha que la pantalla, y si no la luz se corre.
        const capa = s.querySelector(".sala__luz") || s;
        let x = 0, y = 0, tx = 0, ty = 0, id = 0;
        const sigue = () => {
          x += (tx - x) * 0.12;
          y += (ty - y) * 0.12;
          s.style.setProperty("--mx", x.toFixed(1) + "px");
          s.style.setProperty("--my", y.toFixed(1) + "px");
          id = Math.abs(tx - x) + Math.abs(ty - y) > 0.4 ? requestAnimationFrame(sigue) : 0;
        };
        const mueve = (e) => {
          const r = capa.getBoundingClientRect();
          tx = e.clientX - r.left;
          ty = e.clientY - r.top;
          if (!s.classList.contains("sala--viva")) {
            x = tx;
            y = ty;
            s.classList.add("sala--viva");
          }
          if (!id) id = requestAnimationFrame(sigue);
        };
        const sale = () => s.classList.remove("sala--viva");
        s.addEventListener("pointermove", mueve);
        s.addEventListener("pointerleave", sale);
        sueltas.push(() => {
          s.removeEventListener("pointermove", mueve);
          s.removeEventListener("pointerleave", sale);
          cancelAnimationFrame(id);
        });
      }
    }

    // Las flechas de las tiras corren el scroll de siempre, no lo reemplazan.
    const flechas = (e) => {
      const b = e.target.closest?.("[data-ir]");
      if (!b) return;
      const p = b.closest("[data-tira]").querySelector(".pista");
      const li = p.children;
      if (li.length > 1) p.scrollBy({ left: b.dataset.ir * (li[1].offsetLeft - li[0].offsetLeft), behavior: quieto ? "auto" : "smooth" });
    };
    document.addEventListener("click", flechas);

    return () => {
      ojo.disconnect();
      sueltas.forEach((f) => f());
      document.removeEventListener("click", flechas);
    };
  }, [pathname]);

  return null;
}
