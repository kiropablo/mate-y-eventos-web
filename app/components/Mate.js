"use client";

import { useEffect, useRef } from "react";

const cl = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);

// El mate blanco, con su humo. El mate es una foto (armada con dos fotos
// reales del set: el borde, la yerba y la bombilla de una, el cuerpo de la otra) con el logo grabado.
// El humo se dibuja en el momento, encima: sube siempre despacio, y con el scroll
// crece y se apura. Sin permiso para moverse queda quieto; sin WebGL, no hay humo.
const VERTICES = "attribute vec2 p;varying vec2 q;void main(){q=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
const HUMO = `precision highp float;varying vec2 q;uniform float t,p,asp;
float h(vec2 a){vec3 c=fract(vec3(a.xyx)*.1031);c+=dot(c,c.yzx+33.33);return fract((c.x+c.y)*c.z);}
float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float m(vec2 x){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*n(x);x=mat2(1.6,-1.2,1.2,1.6)*x+vec2(7.1,3.7);a*=.5;}return s/.875;}
void main(){float y=q.y,x=(q.x-.5)*asp;
x-=(.10*sin(y*3.1-t*.5)+.05*sin(y*6.3-t*.83+1.7))*y*1.5-.05*y;
float w=.085+.30*pow(y,1.25),s=x/w,u=x*4.2/(1.+1.3*y),v=y*1.25-t*.26;
float a=m(vec2(u*.9+1.3,v)),b=m(vec2(u*.8-4.2,v*.9+8.1-t*.05));
float c=m(vec2(u+1.5*(a-.5),v*1.1+.9*(b-.5)+t*.04));
float f=1.-abs(2.*m(vec2(u*1.25+1.9*(b-.5)+5.,v*.8+1.1*(a-.5)-t*.05))-1.);
float d=(smoothstep(.28,.78,c)*.66+.10*(1.-y))+pow(smoothstep(.62,1.,f),1.5)*.5*smoothstep(.3,.62,c);
float e=exp(-s*s*1.15)*smoothstep(0.,.07,y)*(1.-smoothstep(.35,1.,y/(.6+.5*p)));
e*=smoothstep(.5,.40,abs(q.x-.5))*(1.-smoothstep(.55,.98,y));
d=clamp(d*e*(.72+.42*p),0.,1.)*.86;
gl_FragColor=vec4(vec3(.95,.93,1.)*d,d);}`;

export default function Mate({ children, fondo }) {
  const ref = useRef(null);

  useEffect(() => {
    const zona = ref.current, lienzo = zona.querySelector("canvas");
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gl = lienzo.getContext("webgl", { alpha: true, antialias: false, depth: false, powerPreference: "low-power" });
    let avance = quieto ? 0.7 : 0;
    const lee = () => {
      const r = zona.getBoundingClientRect(), sobra = r.height - innerHeight;
      // Empieza cuando el mate asoma, no recién cuando la pantalla se queda quieta.
      return cl((innerHeight * 0.6 - r.top) / Math.max(sobra + innerHeight * 0.6, 1));
    };
    const mueve = () => zona.style.setProperty("--p", avance.toFixed(4));
    if (!gl) {
      if (quieto) { mueve(); return; }
      const f = () => { avance = lee(); mueve(); };
      f();
      addEventListener("scroll", f, { passive: true });
      return () => removeEventListener("scroll", f);
    }
    const pieza = (tipo, texto) => {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, texto);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, pieza(gl.VERTEX_SHADER, VERTICES));
    gl.attachShader(prog, pieza(gl.FRAGMENT_SHADER, HUMO));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(prog, 0, "p");
    gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
    const [uT, uP, uA] = ["t", "p", "asp"].map((k) => gl.getUniformLocation(prog, k));

    // El humo es suave: con la mitad de los puntos alcanza y no pesa.
    const mide = () => {
      const w = lienzo.offsetWidth, hh = lienzo.offsetHeight;
      const k = Math.min(1, 620 / Math.max(w, 1));
      lienzo.width = Math.max(1, Math.round(w * k));
      lienzo.height = Math.max(1, Math.round(hh * k));
      gl.viewport(0, 0, lienzo.width, lienzo.height);
    };
    let reloj = 6, antes = 0, id = 0, ultimo = scrollY;
    const pinta = () => {
      gl.uniform1f(uT, reloj);
      gl.uniform1f(uP, avance);
      gl.uniform1f(uA, lienzo.width / lienzo.height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const cuadro = (ahora) => {
      const dt = Math.min(ahora - (antes || ahora), 60) / 1000;
      antes = ahora;
      avance += (lee() - avance) * Math.min(1, dt * 6);
      const salto = scrollY - ultimo;
      ultimo = scrollY;
      // Bajar empuja el humo para arriba; subir casi lo frena, nunca lo da vuelta.
      reloj += Math.max(dt * 0.25, dt * 1.5 + cl(salto, -60, 60) * 0.0022);
      mueve();
      pinta();
      id = requestAnimationFrame(cuadro);
    };
    mide();
    const oR = new ResizeObserver(() => { mide(); pinta(); });
    oR.observe(lienzo);
    if (quieto) { mueve(); pinta(); return () => oR.disconnect(); }
    // Solo trabaja mientras está en pantalla.
    const oV = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(id);
      id = 0;
      if (e.isIntersecting) { antes = 0; ultimo = scrollY; id = requestAnimationFrame(cuadro); }
    });
    oV.observe(zona);
    return () => {
      oV.disconnect();
      oR.disconnect();
      cancelAnimationFrame(id);
    };
  }, []);

  return (
    <section className="mate" ref={ref}>
      <div className="mate__sala">
        {fondo}
        <div className="mate__mesa" aria-hidden="true" />
        <div className="wrap mate__cols">
          <div className="mate__texto">{children}</div>
          <div className="mate__foto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/marca/mate-blanco.webp" srcSet="/marca/mate-blanco-celu.webp 620w, /marca/mate-blanco.webp 1104w" sizes="(max-width:820px) 60vw, 38vh" width={1104} height={2856} alt="Mate blanco con el logo de Mate y Eventos grabado en plateado" loading="lazy" />
            <canvas aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
