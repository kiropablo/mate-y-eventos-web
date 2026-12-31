"use client";

import { useEffect, useRef } from "react";

// Los números de la audiencia, como un apagón antes del show: la luz baja, el
// contador sube cada vez más rápido y al llegar pega el golpe: se prende todo,
// la caja se sacude una vez y las piezas del mate saltan a su lugar. Después
// caen los otros dos. Las letras no cambian de tamaño: el golpe es luz y peso.
//
// El HTML del servidor trae los números finales, que es lo que leen Google y las
// IA. Sin JavaScript o con menos movimiento se ven así, prendidos, desde el principio.
const fmt = (n) => n.toLocaleString("es-AR");
// Mientras sube se completa con ceros, como un marcador: así el ancho no salta.
const conCeros = (n, hasta) => {
  const largo = fmt(hasta).replace(/\d/g, "0");
  const t = fmt(n);
  if (t.length >= largo.length) return t;
  const cifras = String(n).padStart(String(hasta).length, "0").split("");
  return largo.replace(/0/g, () => cifras.shift());
};

export default function Marcador({ numeros, em = 2.36, piezas, children, nota }) {
  const ref = useRef(null);

  useEffect(() => {
    const caja = ref.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const nums = [...caja.querySelectorAll(".marc__n")];
    const cifras = nums.map((n) => n.querySelector(".cnt"));
    const r = nums[0].getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) return; // ya está a la vista: no se apaga
    let id = 0, reloj = 0;

    const pone = (i, n) => { cifras[i].textContent = conCeros(n, numeros[i].n); };
    const sube = (i, ms) => new Promise((listo) => {
      const hasta = numeros[i].n;
      let t0 = 0;
      const paso = (t) => {
        if (!t0) t0 = t;
        const p = Math.min((t - t0) / ms, 1);
        // Arranca despacio y llega con todo: el golpe tiene que tener de dónde venir.
        pone(i, Math.round(hasta * p ** 1.7));
        if (p < 1) id = requestAnimationFrame(paso);
        else {
          cifras[i].textContent = fmt(hasta);
          nums[i].classList.add("llego");
          listo();
        }
      };
      id = requestAnimationFrame(paso);
    });

    caja.classList.add("marc--apagado");
    numeros.forEach((_, i) => pone(i, 0));
    const ojo = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      ojo.disconnect();
      caja.classList.add("marc--sube");
      await sube(0, 1700);
      caja.classList.remove("marc--apagado", "marc--sube");
      caja.classList.add("marc--golpe");
      for (let i = 1; i < numeros.length; i++) {
        await new Promise((r) => { reloj = setTimeout(r, i === 1 ? 420 : 90); });
        await sube(i, 620);
      }
    }, { threshold: 0.6 });
    ojo.observe(nums[0]);

    return () => {
      ojo.disconnect();
      cancelAnimationFrame(id);
      clearTimeout(reloj);
      caja.classList.remove("marc--apagado", "marc--sube", "marc--golpe");
      numeros.forEach((x, i) => { cifras[i].textContent = fmt(x.n); });
    };
    // Los números vienen del servidor y no cambian con la página abierta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className="marc" ref={ref} style={{ "--em": em }}>
      <div className="marc__luz" aria-hidden="true" />
      <div className="marc__flash" aria-hidden="true" />
      {piezas}
      <div className="marc__caja">
        <div className="marc__cab">{children}</div>
        <dl className="marc__nums">
          {numeros.map((x) => (
            <div className="marc__item" key={x.que}>
              <dd className="marc__n">
                {x.antes}
                <span className="cnt">{fmt(x.n)}</span>
                {x.despues}
              </dd>
              <dt className="marc__l">{x.que}{x.extra ? <small>{x.extra}</small> : null}</dt>
            </div>
          ))}
        </dl>
        {nota}
      </div>
    </section>
  );
}
