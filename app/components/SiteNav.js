"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "../lib/site";

export default function SiteNav() {
  const [open, setOpen] = useState(false);
  const boton = useRef(null);
  const pathname = usePathname();

  // Con el menú abierto en el celular la página de atrás no se mueve, y Escape
  // lo cierra y devuelve el foco al botón.
  useEffect(() => {
    if (!open) return undefined;
    const tecla = (e) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      boton.current?.focus();
    };
    const ancho = matchMedia("(min-width:1201px)");
    const cierra = () => setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", tecla);
    ancho.addEventListener("change", cierra);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", tecla);
      ancho.removeEventListener("change", cierra);
    };
  }, [open]);

  return (
    <nav className={open ? "nav nav--abierto" : "nav"} aria-label="Principal">
      <Link href="/" className="brand" onClick={() => setOpen(false)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="logo" src="/marca/logo.svg" alt="Isotipo de Mate y Eventos" width={812} height={1040} fetchPriority="high" />
        Mate y Eventos
      </Link>

      <button
        className="menu-btn"
        ref={boton}
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? "Cerrar" : "Menú"}
      </button>

      <div className="menu">
        {NAV.map((item) => {
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={active ? "is-active" : undefined}
              aria-current={active ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
