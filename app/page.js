import Link from "next/link";
import SiteNav from "./components/SiteNav";
import Footer from "./components/Footer";
import NewsletterForm from "./components/NewsletterForm";
import { getEpisodes, partirTitulo, formatDate } from "./lib/youtube";
import { getArticulos, formatFecha } from "./lib/articulos";
import {
  getEventos,
  formatRango,
  hoyISO,
  enCurso,
  yaPaso,
} from "./lib/agenda";
import { STATS, fechaCorta } from "./lib/site";
import { jsonLdSeguro } from "./lib/jsonld";
import { radiografia } from "./lib/radiografia";
import { PORTADAS } from "./lib/portadas";
import Palabra from "./components/Palabra";
import { Luz, Piezas, Forma } from "./components/Escena";
import TiraEpisodios from "./components/TiraEpisodios";
import Mate from "./components/Mate";
import Figuritas from "./components/Figuritas";
import { getFiguritas } from "./lib/figuritas";
import Marcador from "./components/Marcador";
import FotoViva from "./components/FotoViva";
import EpisodiosEmpuja, { conColor } from "./components/EpisodiosEmpuja";

export const revalidate = 3600;

export const metadata = {
  alternates: { canonical: "/" },
};

export default async function Home() {
  const episodes = await getEpisodes();
  // Lo que se viene y lo último escrito, para que la home mande tráfico a las
  // dos secciones que hoy no linkea desde ningún lado.
  const hoy = hoyISO();
  const eventos = await getEventos();
  const proximos = eventos
    .filter((e) => e.fechaInicio && !yaPaso(e))
    .sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio))
    .slice(0, 4);
  // Los que faltan, que es lo que muestra la agenda. Se redondea para abajo a
  // la centena: el número se mueve todos los días y "+300" envejece mucho
  // mejor que una cifra exacta que mañana es otra.
  const vigentes = eventos.filter((e) => !yaPaso(e));
  const eventosEnAgenda = Math.floor(vigentes.length / 100) * 100;
  // Cuántas de esas fichas tienen la fecha anunciada. Se dice aparte del total
  // a propósito: la home afirmaba que las 300+ tenían "fecha, sede y
  // organizador" mientras la radiografía del mismo sitio publicaba que 113 no
  // tienen fecha. Dos páginas diciendo cosas incompatibles sobre la misma
  // base, y encima una de ellas adentro del FAQ, que es el texto que levanta
  // una IA.
  // Con fecha, sí; "confirmada por la organización", no siempre. La agenda
  // distingue Confirmadas de Estimadas, y la home contaba las dos juntas y las
  // llamaba confirmadas: hoy 9 de 219 no lo están. Es poco, pero es una
  // afirmación sobre el evento de un tercero, y va adentro del FAQ, que es el
  // texto que levanta una IA para citarnos.
  const conFecha = vigentes.filter((e) => e.fechaInicio);
  const conFechaConfirmada = conFecha.filter(
    (e) => e.estadoFechas === "Confirmadas"
  ).length;
  const conFechaEstimada = conFecha.length - conFechaConfirmada;
  // Se guarda la lista entera además de los tres que se muestran: el texto
  // de la sección dice cuántos hay publicados, y ese número tiene que salir
  // del contenido y no escrito a mano, para que no envejezca solo.
  const todosLosArticulos = getArticulos();
  const ultimosArticulos = todosLosArticulos.slice(0, 3);

  // El último episodio que ya tiene retrato y portada nueva: es el que abre la
  // página en grande. Cambia solo cuando se suma uno en lib/portadas.js.
  const conCara = episodes.find((e) => PORTADAS[e.id]?.retrato);
  // Los que van a pantalla entera; el resto sigue en la tira, sin repetirse.
  const empujan = conColor(episodes).filter((e) => e !== conCara).slice(0, 5);
  const enLaTira = episodes.filter((e) => e !== conCara && !empujan.includes(e)).slice(0, 16);
  // Un adelanto de Invitados: tres figuritas, las mismas frases de esa página.
  const figuritas = getFiguritas().slice(0, 3);
  const r = radiografia(eventos);
  const bi = r.bimestre;

  const latestHref =
    episodes.length > 0 ? `/episodios/${episodes[0].id}` : "/episodios";


  const faqItems = [
    {
      q: "¿Qué es Mate y Eventos?",
      a: "Mate y Eventos es un medio audiovisual y podcast argentino especializado en la industria de eventos de Latinoamérica, creado y conducido por Pablo Quiroga y Alexis Vidal. Cada semana comparte conversaciones sobre producción, estrategia, tecnología y el lado humano del rubro.",
    },
    {
      q: "¿Cada cuánto sale un episodio nuevo?",
      a: "Publicamos un episodio nuevo cada miércoles, con una duración aproximada de 20 minutos.",
    },
    {
      q: "¿Dónde puedo escuchar o ver el podcast?",
      a: "Está disponible en YouTube, Spotify y Apple Podcasts. Además publicamos clips y contenido complementario en Instagram, TikTok y LinkedIn.",
    },
    {
      q: "¿De qué temas habla Mate y Eventos?",
      a: "Cada episodio gira en torno a cuatro ejes: el lado humano de los eventos, estrategia y negocio, técnica y producción, y tendencias y tecnología aplicadas a la industria.",
    },
    {
      q: "¿Quiénes son Pablo Quiroga y Alexis Vidal?",
      a: "Son los dos productores que hacen Mate y Eventos. Pablo lleva más de 18 años en la industria: empezó como productor técnico en shows masivos y hoy trabaja en el sector corporativo; en el medio lleva la visión editorial. Alexis es productor y creativo, especializado en la operación real de los eventos, donde la técnica y la creatividad conviven todo el tiempo.",
    },
    {
      q: "¿Qué es la agenda de Mate y Eventos y quién la mantiene?",
      a: `Es una agenda pública con más de 300 congresos, expos, festivales y grandes producciones de Argentina y Latinoamérica, con su sede, su organizador y el link al sitio oficial cuando están anunciados. Hoy ${conFechaConfirmada} tienen la fecha confirmada por la organización y ${conFechaEstimada} una fecha estimada que todavía no confirmaron; el resto son eventos que todavía no publicaron ninguna. La mantiene el equipo de Mate y Eventos, y los organizadores pueden confirmar los datos de su propio evento: cuando lo hacen, la ficha lleva el sello Verificado con el mes en que se confirmó.`,
    },
    {
      q: "¿Cómo se sugiere un evento para la agenda?",
      a: "Desde mateyeventos.com/agenda/sugerir, completando el formulario con el nombre, la fecha y el sitio oficial del evento. No hace falta pagar nada ni ser sponsor: la agenda es gratuita y abierta a cualquier evento de la industria de la región.",
    },
    {
      q: "¿Cómo puedo sponsorear el podcast o ser invitado?",
      a: "Podés escribirnos a mateyeventos@gmail.com o desde las páginas Para marcas y Contacto del sitio. Buscamos marcas alineadas con la comunidad y voces con experiencia real en la industria.",
    },
  ];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <>
      {/* ---------- PORTADA ---------- */}
      <section className="hero sala">
        <div className="escena" aria-hidden="true">
          <Luz foto="set" de="62% 38% 62% 82% 96% 4%" />
          <Piezas lista={[["bombilla", 0.03, "14%", null, -1.16, "2%", "min(34vw,240px)"], ["franjas", 0.98, "17%", null, 0.84, "4%", "min(34vw,240px)"], ["tres", 0.64, "4%"]]} />
        </div>
        <div className="wrap">
          <SiteNav />
        </div>
        <div className="wrap hero__grid">
          <FotoViva alt="Pablo Quiroga y Alexis Vidal, conductores de Mate y Eventos" />
          <span className="sala__luz" aria-hidden="true" />
          <div className="hero__texto">
            {/* El h1 dice qué es esto y va entero, como siempre. Lo que se ve
                en grande es la frase, que es lo que hace que alguien se quede. */}
            <h1>
              Mate y Eventos <span>&mdash; El medio de la industria de eventos en Latinoamérica</span>
            </h1>
            <p className="gigante">
              <span className="linea">El backstage</span> <span className="linea">de la industria,</span> en voz <Palabra acto="sube">alta.</Palabra>
              <Forma de="audio" style={{ right: 0, top: ".1em", height: ".92em" }} />
            </p>
            <p className="hero__sub">
              Un episodio nuevo cada miércoles, la agenda de la región y artículos para aplicar el lunes.
            </p>
            <div className="botones">
              <Link className="btn" href={latestHref}>
                <svg viewBox="0 0 20 22" aria-hidden="true"><path d="M2 1v20l17-10z" /></svg>
                Mirá el último episodio
              </Link>
              <Link className="btn btn--ghost" href="/agenda">Ver la agenda</Link>
            </div>
            <p className="hero__tipo">Podcast · Industria de eventos · LATAM</p>
          </div>
        </div>
      </section>

      {/* ---------- EL EPISODIO CON CARA ---------- */}
      {conCara ? (
        <section className="cara sala">
          <Luz foto="foco" funde de="24% 46% 42% 58% 60% 20%" />
          <Piezas lista={[["m", -1.2, "12%", null, -1.2, "4%"], ["bombilla", 1.07, "26%", null, 0.72, "5%"], ["tres", 0.62, "7%"]]} />
          <div className="wrap cara__grid">
            <div className="cara__foto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={PORTADAS[conCara.id].retrato} width={900} height={1030} alt={partirTitulo(conCara.title).invitado} loading="lazy" />
            </div>
            <span className="sala__luz" aria-hidden="true" />
            <div className="cara__texto">
              <p className="cara__quien">{partirTitulo(conCara.title).invitado}</p>
              <p className="gigante gigante--cara">
                {PORTADAS[conCara.id].pregunta[0]}{" "}
                <Palabra acto="manda">{PORTADAS[conCara.id].pregunta[1]}</Palabra>{" "}
                <span className="aplastada">{PORTADAS[conCara.id].pregunta[2]}</span>
                <Forma de="zigzag" style={{ right: "2%", top: ".36em", height: ".4em" }} />
              </p>
              <div className="cara__real">
                <Link href={`/episodios/${conCara.id}`}>{partirTitulo(conCara.title).tema}</Link>
                <p>{partirTitulo(conCara.title).codigo}, {formatDate(conCara.published)}</p>
                <Link className="btn" href={`/episodios/${conCara.id}`}>
                  <svg viewBox="0 0 20 22" aria-hidden="true"><path d="M2 1v20l17-10z" /></svg>
                  Mirar el episodio
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {empujan.length > 1 ? <EpisodiosEmpuja episodios={empujan} /> : null}

      {enLaTira.length > 0 ? (
        <TiraEpisodios titulo="Más episodios" episodios={enLaTira} />
      ) : null}

      <div className="marq">
        <div className="wrap">
          <span>Producción</span> <span>Estrategia</span> <span>Tecnología</span> <span>Backstage</span>{" "}
          <span>Creatividad</span> <span>Comunidad</span>
        </div>
      </div>

      {/* ---------- MANIFIESTO ---------- */}
      <section className="manif">
        <Luz foto="flores" funde de="88% 50% 46% 50% 8% 40%" />
        <Piezas lista={[["franjas", -1.36, "20%"], ["bombilla", 1.04, "34%", null, 0.62, "74%", "min(29vw,150px)"], ["tres", 0.3, "4%"]]} />
        {/* Dos columnas de 1100px para arriba: el título a la izquierda y el
            texto a la derecha. En una pantalla ancha, apilado, la mitad
            derecha quedaba vacía y la sección medía casi mil píxeles de alto.
            Abajo de 1100 los dos bloques son divs comunes y queda apilado
            exactamente como estaba. */}
        <div className="wrap manif__cols">
          <div className="manif__izq">
            <div className="eyebrow reveal">Lo que defendemos
            </div>
            <h2 className="gigante">
              Un medio hecho desde <Palabra acto="entra">adentro</Palabra> de la industria.
              <Forma de="escalera" style={{ right: "1%", bottom: ".2em", height: ".74em" }} />
            </h2>
          </div>
          <div className="manif__der">
          {/* El párrafo que faltaba: qué es esto, en castellano llano y sin
              depender del resto de la página. Hasta ahora la única definición
              del sitio estaba en la primera pregunta del FAQ, al pie. Un
              lector nuevo y un modelo tienen el mismo problema: leen los
              títulos primero, y los títulos no decían nada. */}
          <p className="body reveal" style={{ transitionDelay: ".06s" }}>
            <strong>Mate y Eventos</strong> es un medio audiovisual argentino
            especializado en la <em>industria de eventos de Latinoamérica</em>.
            Lo hacen <strong>Pablo Quiroga y Alexis Vidal</strong>, productores
            con más de 18 años en el rubro. Publican un episodio de unos 20
            minutos por semana; además mantienen la agenda de eventos de la
            región —<strong>más de 300 fichas</strong> con sede y organizador, y{" "}
            {conFechaConfirmada} de ellas ya con la fecha confirmada por la
            organización—, un glosario del oficio y artículos que amplían cada
            conversación.
          </p>
          <p className="body reveal" style={{ transitionDelay: ".1s" }}>
            Mate y Eventos nace de años viviendo los eventos desde el backstage,
            y de entender que gran parte de ese conocimiento nunca se comparte.
            Lo transformamos en herramientas, ideas y conversaciones que ayudan a
            toda la industria a crecer.
          </p>
          <Link
            href="/sobre"
            className="btn btn--ghost reveal"
            style={{ transitionDelay: ".18s", marginTop: "34px" }}
          >
            Conocé el proyecto
          </Link>
          </div>
        </div>
      </section>

      {/* ---------- EL MATE ---------- */}
      <Mate fondo={<Luz foto="cortina" funde de="70% 34% 40% 52% 20% 20%" />}>
        <p className="gigante">
          Siempre con un <Palabra acto="sube">mate</Palabra> de por medio.
        </p>
      </Mate>

      {/* ---------- INVITADOS ---------- */}
      {figuritas.length ? (
        <section className="section-p">
          <Luz foto="cortina" funde de="50% 44% 60% 56% 92% 20%" />
          <div className="wrap">
            <div className="eyebrow reveal">Invitados</div>
            <h2>Lo dijeron en el mate</h2>
            <p className="lead">Cada figurita tiene atrás una frase del invitado. Dalas vuelta.</p>
            <Figuritas lista={figuritas} adelanto />
            <Link className="btn" href="/invitados">Ver todos los invitados</Link>
          </div>
        </section>
      ) : null}

      {/* ---------- PRÓXIMOS EVENTOS ---------- */}
      {proximos.length > 0 && (
        <section className="section-p">
          <Luz foto="expo" funde de="6% 40% 48% 46% 60% 90%" />
          <div className="wrap dos">
            <div>
            <div className="eyebrow reveal">La agenda
            </div>
            <h2>
              La agenda de la industria, actualizada todos los días.
            </h2>
            <p className="body reveal">
              <em>Congresos, expos, festivales</em> y grandes producciones de
              Argentina y Latinoamérica, con su sede, su organizador y el link
              al sitio oficial cuando están anunciados. Hoy hay{" "}
              <strong>más de 300 eventos cargados</strong> y{" "}
              <strong>{conFechaConfirmada}</strong> con la fecha confirmada por
              la organización. A
              los organizadores les escribimos uno por uno para que confirmen
              los datos de su ficha.
            </p>
            <Link className="btn" href="/agenda">
              Ver la agenda completa
            </Link>
            </div>
            <div className="ag-tabla">
              {proximos.map((ev) => (
                <Link
                  href={`/agenda/${ev.slug}`}
                  key={ev.slug}
                  className="ag-fila"
                >
                  <span className="ag-fila__fecha">
                    {Number(ev.fechaInicio.slice(8, 10))}
                    <small data-mes={formatRango({ fechaInicio: ev.fechaInicio }).split(" ")[2]} />
                  </span>
                  <span className="ag-fila__cuerpo">
                    <span className="ag-fila__nombre">
                      {enCurso(ev, hoy) ? (
                        <span className="ev-star">● </span>
                      ) : null}
                      {ev.nombre}
                    </span>
                    <span className="ag-fila__meta">
                      {formatRango(ev)}
                      {[ev.ciudad || ev.provincia, ev.pais]
                        .filter(Boolean)
                        .join(", ")
                        ? ` · ${[ev.ciudad || ev.provincia, ev.pais].filter(Boolean).join(", ")}`
                        : ""}
                    </span>
                  </span>
                  <span className="ag-fila__flecha" aria-hidden>
                    →
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Un dato propio, de los que no tiene nadie más: la pregunta arriba
              y lo que la contesta en blanco pleno. Sale de la misma cuenta que
              /agenda/radiografia, así que no puede decir otra cosa. */}
          {bi && bi.n > 0 ? (
            <div className="wrap dato">
              <p className="gigante">
                ¿Cuándo se <Palabra acto="aprieta">aprieta</Palabra> el calendario?
              </p>
              <div>
                <div className="radio-barras crece" aria-hidden="true">
                  {r.porMes.map((m) => (
                    <div className={m === bi.desde || m === bi.hasta ? "radio-barra pico" : "radio-barra"} key={m.mes} style={{ "--h": +(m.n / r.pico).toFixed(3) }}>
                      <span className="radio-barra__mes">{m.nombre.slice(0, 3)}<span>{m.nombre.slice(3)}</span></span>
                      <i className="radio-barra__valor" />
                      <span className="radio-barra__n">{m.n}</span>
                    </div>
                  ))}
                </div>
                <p className="dato__resp">
                  {mayus(bi.desde.nombre.split(" ")[0])} y {bi.hasta.nombre.split(" ")[0]} juntan {bi.n} eventos. Si el tuyo cae ahí, reservá salón y técnica antes.
                </p>
                <p className="sem-nota">
                  Sobre los {r.enLosDoceMeses} eventos que arrancan en los próximos doce meses. Fuente:{" "}
                  <Link href="/agenda/radiografia">agenda de Mate y Eventos</Link>, al {fechaCorta(r.hoy)}.
                </p>
              </div>
            </div>
          ) : null}
        </section>
      )}

      {/* ---------- ÚLTIMOS ARTÍCULOS ---------- */}
      {ultimosArticulos.length > 0 && (
        <section className="section-p">
          <Luz foto="tubos" funde de="92% 30% 50% 46% 40% 70%" />
          <div className="wrap">
            <div className="eyebrow reveal">Últimos artículos
            </div>
            <h2>
              Artículos que amplían cada episodio.
            </h2>
            <p className="body reveal">
              Cada conversación del podcast se convierte en un análisis con
              preguntas frecuentes al final. Ya hay{" "}
              <strong>{todosLosArticulos.length} publicados</strong> sobre{" "}
              <em>presupuestos, proveedores, producción</em>, liderazgo y
              tecnología.
            </p>
            <div className="home-arts">
              {ultimosArticulos.map((art, i) => (
                <Link
                  className="home-art reveal"
                  href={`/articulos/${art.id}`}
                  key={art.id}
                  style={{ transitionDelay: `${i * 0.06}s` }}
                >
                  <span className="home-art__eje">{art.eje}</span>
                  <h3 className="home-art__tit">{art.titulo}</h3>
                  <p className="home-art__baj">{art.bajada}</p>
                  <span className="home-art__pie">
                    {formatFecha(art.fecha)} · {art.lectura} min
                  </span>
                </Link>
              ))}
            </div>
            <div>
              <Link className="btn" href="/articulos">
                Ver todos los artículos
              </Link>
            </div>

            {/* Tres secciones hechas para ser encontradas que la home ignoraba:
                desde acá no se llegaba a ninguna salvo por el menú. */}
            <div className="home-otros reveal">
              <Link href="/glosario">
                Glosario del rubro
                <span>Qué quiere decir cada palabra del oficio</span>
              </Link>
              <Link href="/imperdibles">
                Los imperdibles del mes
                <span>Los pocos que elegimos, con el motivo de cada uno</span>
              </Link>
              <Link href="/agenda/esta-semana">
                Esta semana en eventos
                <span>Qué pasa en la industria en los próximos días</span>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ---------- MÉTRICAS ---------- */}
      {/* Las tres cifras cambian de criterio. Antes acá iban las vistas de
          YouTube: el número de un canal chico, puesto justo en el bloque
          donde el proyecto se presenta como medio. La agenda y los
          artículos son propios, no los tiene nadie más en la región y
          crecen todas las semanas. Las métricas de audiencia siguen
          teniendo todo el sentido en /sponsors, que es donde las mira
          quien las tiene que mirar.

          Los dos primeros se cuentan del contenido, así que no envejecen
          solos; el tercero es de STATS y por eso lleva la fecha de corte
          abajo. Un número sin fecha es un pasivo: una IA que lo cite lo va
          a citar viejo y no tiene cómo saber que envejeció. */}
      <Marcador
        em={2.36}
        piezas={<Piezas lista={[["franjas", 0.98, "9%", "min(30vw,460px)", 0.72, "4%"], ["bombilla", -1.4, "48%"], ["tres", 0.62, "8%"]]} />}
        numeros={[
          { antes: "+", n: eventosEnAgenda, que: "Eventos en la agenda" },
          { n: todosLosArticulos.length, que: "Artículos publicados" },
          { n: STATS.paises, que: "Países en la audiencia" },
        ]}
        nota={
          <p className="sem-nota">
            Eventos y artículos, al día de hoy. Países en la audiencia, dato al{" "}
            {fechaCorta(STATS.actualizado)}.
          </p>
        }
      >
        <div className="eyebrow">Alcance</div>
        <h2>Una audiencia que decide.</h2>
      </Marcador>

      {/* ---------- CTA SPONSORS ---------- */}
      <section className="cta">
        <Luz foto="set" funde de="40% 50% 72% 50% 92% 30%" />
        <Piezas lista={[["m", 1.05, "16%", null, 0.66, "72%", "min(30vw,150px)"], ["franjas", 0.36, "6%", "min(15vw,230px)"], ["tres", 0.68, "22%"]]} />
        <div className="wrap">
          <div className="eyebrow reveal">Para marcas
          </div>
          <h2 className="gigante">
            Llegá a los que <Palabra acto="manda">deciden</Palabra> en eventos.
            <Forma de="audio" style={{ right: "4%", bottom: ".06em", height: ".84em" }} />
          </h2>
          <p
            className="body reveal"
            style={{ transitionDelay: ".1s", marginTop: "18px" }}
          >
            Una comunidad específica de profesionales del rubro en Latinoamérica.
            Si tu marca vive de los eventos, están todos acá.
          </p>
          <Link
            href="/sponsors"
            className="btn reveal"
            style={{ transitionDelay: ".18s" }}
          >
            Quiero ser sponsor
          </Link>
        </div>
      </section>

      {/* El mail es el único canal que no depende de un algoritmo, y la home
          nunca lo pedía. */}
      <section className="section-p" data-accent="blue">
        <div className="wrap">
          <div className="eyebrow reveal">Newsletter
          </div>
          <h2>
            Lo de la semana, en tu mail.
          </h2>
          <p className="body reveal">
            El episodio nuevo, los artículos y los eventos que se vienen.{" "}
            <strong>Sin spam</strong> y con un click para darte de baja.
          </p>
          <NewsletterForm />
        </div>
      </section>

      <section className="faq" data-accent="blue">
        <div className="wrap">
          <div className="eyebrow reveal">Preguntas frecuentes
          </div>
          <h2>Preguntas frecuentes sobre Mate y Eventos.</h2>
          <div className="faq-list">
            {faqItems.map((item, i) => (
              <div className="faq-item reveal" key={i}>
                <h3 className="faq-q">{item.q}</h3>
                <p className="faq-a">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdSeguro(faqSchema) }}
      />

      <Footer />
    </>
  );
}

function mayus(s) {
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}
