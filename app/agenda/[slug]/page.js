import Link from "next/link";
import Image from "next/image";
import { notFound, permanentRedirect } from "next/navigation";
import SiteNav from "../../components/SiteNav";
import Footer from "../../components/Footer";
import {
  getEvento,
  getEventos,
  getEventoPorSlugViejo,
  formatRango,
  hoyISO,
  yaPaso,
  youtubeId,
  partirLinea,
  MESES_LARGO,
  nombreConAnio,
  tituloDeEvento,
} from "../../lib/agenda";
import { mejoraDeEvento, parrafosDeEvento } from "../../lib/fichas-mejoradas";
import { SITE } from "../../lib/site";
import { migas } from "../../lib/migas";
import { todosLosCortes, textosDe } from "../cortes";
import SoyOrganizador from "./SoyOrganizador";
import AvisameDeLaFecha from "./AvisameDeLaFecha";
import EnTuCalendario from "./EnTuCalendario";
import InvitacionAlPodcast from "../../components/InvitacionAlPodcast";
import { getEpisodes } from "../../lib/youtube";
import { jsonLdSeguro } from "../../lib/jsonld";
import Escena from "../../components/Escena";
import Palabra from "../../components/Palabra";
import Faltan from "../../components/Faltan";
import FechaGrande, { TiraDeDias, finDe } from "../../components/FechaGrande";

export const revalidate = 3600;

// Menos eventos que esto no justifican ofrecer una suscripción al calendario.
// Es el mínimo más alto de cortes.js (el de las provincias), porque acá lo que
// se promete no es una lista sino que la agenda llegue sola todas las semanas.
const MINIMO_PARA_SUSCRIBIR = 6;

export async function generateStaticParams() {
  const eventos = await getEventos();
  return eventos.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }) {
  const ev = await getEvento(params.slug);
  if (!ev) return { title: "Evento" };
  const lugar = [ev.ciudad, ev.pais].filter(Boolean).join(", ");
  // El año va en el título: "Expo Auto Chino 2026 — fechas…". Es lo que la
  // gente escribe cuando busca, y distingue una edición de la siguiente.
  // El armado está en lib/agenda porque también lo usan el OG y el Twitter:
  // si no, la ficha se comparte sin decir de qué edición es.
  const conAnio = nombreConAnio(ev);

  // El resumen que se ve en Google arranca por la fecha y el lugar.
  //
  // Antes era `ev.descCorta || «…fechas, información oficial…»`, o sea que el
  // evento CON descripción editorial —que son casi todos— nunca mostraba una
  // fecha, y el que no la tenía sí. Estaba al revés: alguien que busca
  // «abastur 2026» quiere saber cuándo es, y el título le prometía «fechas»
  // mientras el resumen le explicaba qué es la feria. Abastur tenía 627
  // impresiones semanales y un 0,64% de clics.
  //
  // Google reescribe el resumen cuando quiere, así que esto no garantiza
  // nada; lo que sí hace es dejar de esconderle el dato que vino a buscar.
  const cuando = formatRango(ev);
  const encabezado = [cuando, lugar].filter(Boolean).join(" · ");
  // Algunas fichas tienen el título y el resumen escritos a mano para la
  // edición que viene. Ver lib/fichas-mejoradas.
  const mejora = mejoraDeEvento(ev);
  const descripcion = mejora?.descripcion || [encabezado, ev.descCorta]
    .filter(Boolean)
    .join(". ")
    .slice(0, 300) ||
    `${conAnio}${lugar ? `, ${lugar}` : ""}. Fechas, información oficial y contactos, en la agenda de ${SITE.name}.`;

  return {
    title: mejora ? { absolute: mejora.titulo } : tituloDeEvento(ev),
    description: descripcion,
    alternates: { canonical: `/agenda/${ev.slug}` },
    openGraph: {
      type: "article",
      title: `${conAnio} — ${formatRango(ev)}`,
      description:
        mejora?.descripcion ||
        ev.descCorta ||
        `${conAnio}${lugar ? `, ${lugar}` : ""}. Fechas, información oficial y contactos.`,
      url: `${SITE.url}/agenda/${ev.slug}`,
      siteName: SITE.name,
      locale: "es_AR",
      // No se declara imagen: Next usa la que genera opengraph-image.js para
      // esta ficha, con el nombre, la fecha y la sede del evento. Antes iba
      // una portada genérica igual para todos, porque el logo de Airtable
      // llega con un link que vence a las pocas horas.
    },
    twitter: {
      card: "summary_large_image",
      title: `${conAnio} — ${formatRango(ev)}`,
      description:
        mejora?.descripcion ||
        ev.descCorta ||
        `${conAnio}${lugar ? `, ${lugar}` : ""}. Fechas e información oficial.`,
    },
  };
}

export default async function Evento({ params }) {
  const ev = await getEvento(params.slug);

  // Antes de rendirse: ¿esta dirección era de un evento al que le cambiaron el
  // nombre? Si es así se redirige, y de forma permanente, que es lo que le
  // pasa a la dirección nueva el posicionamiento que había ganado la vieja.
  //
  // Va acá y no en el middleware a propósito: el middleware corre en CADA
  // pedido del sitio y esto haría que todos leyeran Airtable. Acá solo corre
  // cuando el evento no apareció, que es una vez cada tanto.
  if (!ev) {
    const mudado = await getEventoPorSlugViejo(params.slug);
    // PERMANENTE (308), no temporal. Es lo que hace que la dirección nueva
    // herede el posicionamiento de la vieja; un 307 le dice a Google que siga
    // indexando la vieja, que es lo contrario de lo que queremos.
    if (mudado) permanentRedirect(`/agenda/${mudado.slug}`);
    notFound();
  }

  // Los cortes a los que pertenece este evento: su país, su tipo, su
  // provincia, su mes.
  //
  // Se sacan de todosLosCortes y no se arman a mano con ev.tipo porque una
  // landing solo existe si el grupo llega al mínimo de eventos: armar la URL
  // por las nuestras generaría links a 404 para los tipos con dos eventos.
  //
  // Hasta ahora las 314 fichas no linkeaban a ninguna de las 27 landings. El
  // tipo estaba impreso en el encabezado como texto plano al lado de un link
  // a /agenda. O sea que las páginas pensadas para las búsquedas genéricas
  // ("congresos en Argentina") no recibían nada de las fichas, que son por
  // donde entra el 91% de las visitas de búsqueda.
  const eventos = await getEventos();
  const cortesDelEvento = todosLosCortes(eventos)
    .filter((c) => c.eventos.some((e) => e.slug === ev.slug))
    .map((c) => ({ url: c.url, etiqueta: textosDe(c).etiqueta, tipo: c.tipo }));
  const corteDelTipo = cortesDelEvento.find((c) => c.tipo === "tipo");

  // Cuántos eventos entregaría la suscripción al calendario: exactamente los
  // que entran en el feed, o sea los que tienen fecha y todavía no pasaron.
  // Sale de la lista que esta página YA leyó para los cortes, así que no hay
  // una lectura más de Airtable.
  const vigentes = eventos.filter((e) => e.fechaInicio && !yaPaso(e)).length;

  // El último episodio del podcast, para el bloque del pie.
  //
  // EL ÚLTIMO Y NO "EL QUE HABLA DE ESTE EVENTO", QUE NO EXISTE. En la ficha
  // no hay ningún campo que ate un evento a un episodio, y cruzar "tipo de
  // evento → eje editorial" sería inventar la relación: es la misma regla que
  // ya dice app/lib/enlaces.js y la razón por la que EnTuCalendario, en su
  // momento, descartó sugerir un episodio. Mostrar el último no afirma nada
  // falso, se mantiene fresco solo y le dice a quien cayó buscando una fecha
  // ajena qué más hacemos.
  //
  // Si la lectura viene vacía —sin YOUTUBE_API_KEY el feed RSS puede no
  // contestar desde un datacenter— el bloque no se dibuja y la ficha queda
  // exactamente como estaba. Es lo mismo que hace el mínimo del calendario:
  // antes que ofrecer algo que no tenemos, no ofrecer nada.
  const episodios = await getEpisodes();
  const ultimoEpisodio = episodios[0] || null;

  const lugar = [ev.venue, ev.ciudad, ev.provincia, ev.pais]
    .filter(Boolean)
    .join(" · ");
  const pasado = yaPaso(ev);

  // Schema Event. Se emite solo si sabemos CUÁNDO y DÓNDE.
  //
  // Sin fecha de inicio, Google descarta la ficha entera. Y sin sede ni
  // ciudad no se puede armar una dirección: sale un Event sin location, que
  // es exactamente el error que marca Search Console. Son ocho eventos, casi
  // todos itinerantes o "internacionales", donde de verdad no sabemos dónde
  // se hacen todavía.
  //
  // La ficha se publica igual y se ve igual: lo único que no hacemos es
  // afirmarle a Google una ubicación que no tenemos.
  const sabemosDonde = Boolean(ev.venue || ev.ciudad);
  const jsonLd = ev.fechaInicio && sabemosDonde
    ? {
        "@context": "https://schema.org",
        "@type": "Event",
        name: ev.nombre,
        startDate: ev.fechaInicio,
        // Un evento de un solo día igual tiene fecha de cierre: es la misma
        // que la de inicio. Sin esto, Google lo marca como campo faltante.
        endDate: ev.fechaFin || ev.fechaInicio,
        // Schema.org no tiene un estado para "la fecha todavía no es firme":
        // los estados son programado, pospuesto, movido, cancelado. Poníamos
        // "pospuesto" a todo lo que no estuviera confirmado, así que seis
        // eventos con fecha tentativa le decían a Google —y a las IA— que la
        // organización los había pospuesto. No es un matiz: es una afirmación
        // falsa sobre un evento de un tercero. La fecha tentativa se aclara en
        // el texto de la ficha, que es donde corresponde.
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode:
          "https://schema.org/OfflineEventAttendanceMode",
        ...(ev.descCorta || ev.descLarga
          ? {
              description:
                mejoraDeEvento(ev)?.descripcion ||
                ev.descCorta ||
                ev.descLarga.slice(0, 300),
            }
          : {}),
        // La portada que generamos nosotros, no el adjunto de Airtable: ese
        // link lleva la hora de vencimiento adentro de la propia URL y Google
        // lo leía vivo o muerto según cuándo pasara. Esta sale de nuestro
        // dominio, mide 1200×630 y no vence.
        image: [`${SITE.url}/agenda/${ev.slug}/opengraph-image`],
        // sameAs va con la dirección filtrada, no con el texto crudo: acá se
        // está afirmando ante Google y las IA cuál es el sitio del evento, y
        // un "javascript:..." o un dominio suelto no son un sitio.
        ...(ev.webUrl ? { sameAs: ev.webUrl } : {}),
        // El organizador va con su nombre y nada más.
        //
        // Antes llevaba url: ev.web, que es la web del EVENTO, no la del
        // organizador. O sea que el sitio afirmaba que allaccess.com.ar —una
        // ticketera— es el sitio de DF Entertainment, y lo mismo en otras
        // siete fichas; y en otras 135 atribuía al organizador la web del
        // evento que produce, que tampoco es suya. La web del evento ya está
        // declarada arriba en sameAs, que es donde corresponde.
        //
        // Si alguna vez hace falta la web real del organizador, está en la
        // tabla Organizadores de Airtable, que es otro dato y hay que traerlo
        // de ahí.
        ...(ev.organizador
          ? {
              organizer: {
                "@type": "Organization",
                name: ev.organizador,
              },
            }
          : {}),
        ...(ev.venue || ev.ciudad || ev.provincia || ev.pais
          ? {
              location: {
                "@type": "Place",
                name: ev.venue || ev.ciudad || ev.pais,
                address: {
                  "@type": "PostalAddress",
                  ...(ev.venue ? { streetAddress: ev.venue } : {}),
                  ...(ev.ciudad ? { addressLocality: ev.ciudad } : {}),
                  ...(ev.provincia ? { addressRegion: ev.provincia } : {}),
                  // El código ISO si lo conocemos; si no, el nombre tal cual.
                  // "Internacional" no entra por ninguna de las dos: no es un
                  // país, y ponerlo como tal es declarar algo falso.
                  ...(paisComoDireccion(ev.pais)
                    ? { addressCountry: paisComoDireccion(ev.pais) }
                    : {}),
                },
              },
            }
          : {}),
        url: `${SITE.url}/agenda/${ev.slug}`,
        // Sin isPartOf: Event no tiene esa propiedad —para anidar eventos está
        // superEvent— y además un evento de un tercero no es "parte de"
        // nosotros: nosotros lo listamos. La propiedad se descartaba y la
        // ficha quedaba sin ninguna relación declarada con el sitio; esa
        // relación la da el nodo WebPage de más abajo.
      }
    : null;

  // Cuando el organizador confirmó los datos, lo declaramos también para los
  // buscadores y los asistentes de IA: lastReviewed es la propiedad estándar
  // para "esta página fue revisada para verificar que dice la verdad".
  // La ruta de la ficha. Sale siempre, incluso cuando el evento no llega a
  // tener nodo Event por falta de fecha o de lugar: la jerarquía del sitio no
  // depende de lo completa que esté la ficha.
  // El @context ya lo pone migas(); antes se agregaba acá a mano y esa
  // asimetría era la que dejaba a artículos y episodios sin breadcrumb válido.
  const migasLd = migas([
    ["Agenda", "/agenda"],
    ...(corteDelTipo ? [[corteDelTipo.etiqueta, corteDelTipo.url]] : []),
    [ev.nombre, null],
  ]);

  const jsonLdPagina = ev.verificado
    ? {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${SITE.url}/agenda/${ev.slug}#pagina`,
        url: `${SITE.url}/agenda/${ev.slug}`,
        name: ev.nombre,
        ...(ev.fechaVerificacion ? { lastReviewed: ev.fechaVerificacion } : {}),
        reviewedBy: { "@id": `${SITE.url}/#organization` },
        isPartOf: { "@id": `${SITE.url}/#website` },
      }
    : null;

  const videos = ev.edicionesAnteriores
    .map((l) => ({ linea: l, yt: youtubeId(l) }))
    .filter((x) => x.yt);
  const otrasRefs = ev.edicionesAnteriores.filter((l) => !youtubeId(l));

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdSeguro(jsonLd) }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdSeguro(migasLd) }}
      />
      {jsonLdPagina && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdSeguro(jsonLdPagina) }}
        />
      )}

      <div className="wrap">
        <SiteNav />
      </div>

      <section className={`page-top ficha${pasado ? " ficha--pasada" : ""}`} data-accent="blue">
        <Escena de="ficha" />
        <div className="wrap">
        <div className="ficha__cab">
        <div className="ficha__texto">
          <div className="eyebrow reveal">
            <Link href="/agenda">Agenda</Link>
            {ev.tipo ? (
              <>
                {" / "}
                {corteDelTipo ? (
                  <Link href={corteDelTipo.url}>{ev.tipo}</Link>
                ) : (
                  ev.tipo
                )}
              </>
            ) : null}
          </div>
          {ev.imagen ? (
            <Image
              className="ev-logo"
              src={ev.imagen}
              alt={`Logo de ${ev.nombre}`}
              width={480}
              height={200}
              priority
            />
          ) : null}
          <h1 className={talle(ev.nombre)}>{ev.nombre}</h1>
          {ev.verificado && (
            <Link className="sello reveal" href="/agenda/verificado">
              <span className="sello__tilde" aria-hidden>
                ✓
              </span>
              <span>
                Datos verificados por el organizador
                {ev.fechaVerificacion
                  ? ` · ${mesYAnio(ev.fechaVerificacion)}`
                  : ""}
              </span>
            </Link>
          )}
          <p className="lead reveal" style={{ transitionDelay: ".1s" }}>
            {ev.fechaInicio ? (
              <>
                <strong>{formatRango(ev)}</strong>
                {ev.estadoFechas !== "Confirmadas" ? " (a confirmar)" : ""}
                {pasado ? " — edición pasada" : ""}
              </>
            ) : null}
            {ev.fechaInicio && lugar ? <br /> : null}
            {lugar}
          </p>
          {ev.fechaInicio ? <Faltan desde={ev.fechaInicio} hasta={finDe(ev)} /> : null}
        </div>
        {ev.fechaInicio ? (
          <FechaGrande ev={ev} />
        ) : (
          /* Sin fecha anunciada, la respuesta es esa y va igual de grande. El
             pedido de aviso sube acá, pegado a la pregunta: es lo único que
             esta visita puede hacer y estaba al pie de la página. */
          <div className="sinfecha">
            <p className="sinfecha__txt">
              Fechas por <Palabra acto="apaga">anunciar</Palabra>
            </p>
            <p className="sinfecha__nota">
              {ev.estadoFechas !== "Confirmadas" ? " (a confirmar)" : ""}
              {pasado ? " — edición pasada" : ""}
            </p>
            {!pasado && <AvisameDeLaFecha slug={ev.slug} nombre={nombreConAnio(ev)} />}
          </div>
        )}
        </div>
        {ev.fechaInicio ? <TiraDeDias ev={ev} hoy={hoyISO()} /> : null}
        </div>
      </section>

      <section className="section-p" data-accent="blue">
        <div className="wrap">
          <div className="ev-ficha">
            <div className="ev-ficha__cuerpo reveal">
              {(ev.descLarga || ev.descCorta) && (
                <>
                  <h2 className="ev-h2">De qué se trata</h2>
                  {parrafosDeEvento(ev).map((p, i) => (
                    <p className="ev-parrafo" key={i}>
                      {p}
                    </p>
                  ))}
                </>
              )}

              {videos.length > 0 && (
                <>
                  <h2 className="ev-h2">Ediciones anteriores</h2>
                  <div className="ev-videos">
                    {videos.map(({ linea, yt }) => {
                      const { etiqueta } = partirLinea(linea);
                      return (
                        <figure className="ev-video" key={yt}>
                          <iframe
                            src={`https://www.youtube-nocookie.com/embed/${yt}`}
                            title={etiqueta || `Video de ${ev.nombre}`}
                            loading="lazy"
                            allow="accelerometer; clipboard-write; encrypted-media; picture-in-picture"
                            allowFullScreen
                          />
                          {etiqueta ? (
                            <figcaption>{etiqueta}</figcaption>
                          ) : null}
                        </figure>
                      );
                    })}
                  </div>
                </>
              )}

              {otrasRefs.length > 0 && (
                <>
                  {videos.length === 0 && (
                    <h2 className="ev-h2">Ediciones anteriores</h2>
                  )}
                  <ul className="ev-lista">
                    {otrasRefs.map((l, i) => (
                      <Linea key={i} linea={l} />
                    ))}
                  </ul>
                </>
              )}
            </div>

            <aside className="ev-ficha__datos reveal">
              <h3 className="ev-datos__titulo">Información oficial</h3>

              {/* webUrl y no web: si lo guardado no es una dirección http o
                  https, el botón no existe. Ver urlHttp en app/lib/agenda.js. */}
              {ev.webUrl && (
                <a
                  className="btn"
                  href={ev.webUrl}
                  target="_blank"
                  /* Si el evento contrató el destacado, el link a su sitio
                     es un link pago y hay que declararlo. Google trata como
                     compra de enlaces los que no lo dicen. */
                  rel={
                    ev.destacadoPago
                      ? "noopener noreferrer sponsored"
                      : "noopener noreferrer"
                  }
                >
                  Sitio oficial
                </a>
              )}

              {ev.fechaInicio && !pasado && (
                <a className="btn btn--ghost" href={`/api/agenda/${ev.slug}/ics`}>
                  + Agregar a mi calendario
                </a>
              )}

              <dl className="ev-datos">
                {ev.organizador && (
                  <>
                    <dt>Organiza</dt>
                    <dd>{ev.organizador}</dd>
                  </>
                )}
                {ev.edicion && (
                  <>
                    <dt>Edición</dt>
                    <dd>{ev.edicion}</dd>
                  </>
                )}
                {ev.venue && (
                  <>
                    <dt>Lugar</dt>
                    <dd>{ev.venue}</dd>
                  </>
                )}
              </dl>

              {ev.contactos.length > 0 && (
                <>
                  <h3 className="ev-datos__titulo">Contactos</h3>
                  <ul className="ev-lista">
                    {ev.contactos.map((l, i) => (
                      <Linea key={i} linea={l} />
                    ))}
                  </ul>
                </>
              )}

              {ev.redes.length > 0 && (
                <>
                  <h3 className="ev-datos__titulo">Redes</h3>
                  <ul className="ev-lista">
                    {ev.redes.map((l, i) => (
                      <Linea key={i} linea={l} />
                    ))}
                  </ul>
                </>
              )}
            </aside>
          </div>

          {ev.fuentes.length > 0 && (
            <details className="ev-fuentes reveal">
              <summary>Fuentes de esta ficha</summary>
              <ul className="ev-lista">
                {ev.fuentes.map((l, i) => (
                  <Linea key={i} linea={l} />
                ))}
              </ul>
            </details>
          )}

          {cortesDelEvento.length > 0 ? (
            <section className="sem-bloque reveal" style={{ marginTop: "40px" }}>
              <h2 className="ag-mes">Seguir por acá</h2>
              <p className="sem-nota" style={{ marginBottom: "12px" }}>
                Los otros eventos de la agenda que comparten algo con este:
              </p>
              <div className="ag-chips">
                {cortesDelEvento.map((c) => (
                  <Link key={c.url} href={c.url} className="chip">
                    {c.etiqueta}
                  </Link>
                ))}
              </div>
            </section>
          ) : null}


          {/* La suscripción al calendario, el mismo bloque en todas las
              fichas: el calendario le sirve igual al público general y al
              profesional, que son las dos audiencias que traen las fichas.

              VA DESPUÉS DE "AVISAME CUANDO CONFIRMEN LA FECHA" a propósito. En
              una ficha sin fecha anunciada ese renglón es la visita con la
              intención más clara del sitio, y dos ofertas parecidas una arriba
              de la otra se comen entre ellas: primero la promesa puntual
              —"este evento, un correo"—, después la general. En las fichas con
              fecha, que son la mayoría y las cinco que más tráfico traen,
              Avisame no se dibuja y este bloque queda primero.

              Y SOLO SI HAY AGENDA PARA PROMETER. Es el mismo criterio que los
              mínimos de cortes.js: una landing con dos eventos es una página
              flaca, y un calendario con dos eventos es una suscripción que no
              cumple. Abajo de ese piso se llega, en la práctica, cuando la
              lectura de Airtable vino corta; ahí es mejor no ofrecer nada que
              ofrecer una agenda que no tenemos. */}
          {vigentes >= MINIMO_PARA_SUSCRIBIR && (
            <EnTuCalendario cuantos={vigentes} />
          )}

          {/* El podcast, DEBAJO del calendario y no en su lugar.

              El orden es el mismo criterio de siempre: primero lo que la
              persona vino a buscar —la fecha, y que la agenda le llegue sola—,
              después lo nuestro. Y queda arriba de "¿Organizás este evento?"
              a propósito: ese renglón le habla al organizador, que es una de
              cada cuatrocientas visitas y además lee la ficha entera porque
              está revisando sus propios datos.

              ESTO NO LO AVALA EL ORGANIZADOR. El sello "Datos verificados por
              el organizador" de la cabecera certifica LOS DATOS DEL EVENTO;
              esto es una oferta nuestra. Por eso va en su propia sección, con
              el nombre del podcast arriba de todo, y por eso el texto dice con
              todas las letras que el episodio no es sobre este evento. No se
              suma nada al JSON-LD: el nodo Event y el WebPage con
              lastReviewed/reviewedBy quedan como estaban, que es lo que
              sostiene que el sello signifique algo. */}
          {ultimoEpisodio && (
            <InvitacionAlPodcast
              id={ultimoEpisodio.id}
              titulo={ultimoEpisodio.title}
              encabezado="Esto también lo hacemos nosotros"
              invitacion={`Además de la agenda, ${SITE.name} es un podcast semanal sobre la industria de eventos: cómo se produce, cuánto cuesta y quién lo hace. Este es el último episodio que publicamos. No es sobre ${ev.nombre} —no vamos a inventar una relación que no existe—: es lo que hacemos cuando no estamos armando la agenda.`}
            />
          )}

          {/* El pedido de verificación, al pie y solo si el sello todavía no
              está encendido. Al organizador de un evento ya verificado no se
              le ofrece verificarlo otra vez. */}
          {!ev.verificado && (
            <SoyOrganizador slug={ev.slug} nombre={nombreConAnio(ev)} />
          )}

          <div style={{ marginTop: "40px" }}>
            <Link className="btn" href="/agenda">
              ← Volver a la agenda
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}

// El título se achica con lo largo del nombre: hay eventos de cuatro letras y
// de noventa.
function talle(nombre) {
  const n = String(nombre).length;
  return n <= 16 ? "t-xl" : n <= 34 ? "t-l" : n <= 60 ? "t-m" : "t-s";
}

// Una línea de texto que puede traer "Etiqueta: valor" y/o una URL.
function Linea({ linea }) {
  const { etiqueta, texto, url } = partirLinea(linea);
  const visible = texto.replace(url || "", "").trim();
  return (
    <li>
      {etiqueta ? <span className="ev-etq">{etiqueta}</span> : null}
      {url ? (
        <a href={url} target="_blank" rel="noopener noreferrer">
          {visible || acortar(url)}
        </a>
      ) : (
        <span>{visible}</span>
      )}
    </li>
  );
}

// "agosto de 2026" — el día no aporta nada en un sello de verificación.
function mesYAnio(fechaISO) {
  const [a, m] = String(fechaISO).slice(0, 10).split("-").map(Number);
  return `${MESES_LARGO[m - 1].toLowerCase()} de ${a}`;
}

// Google prefiere el código ISO de dos letras en addressCountry. Solo los
// países que efectivamente aparecen en la agenda; el resto se omite antes que
// inventar un código equivocado.
const PAISES_ISO = {
  Argentina: "AR",
  Brasil: "BR",
  Chile: "CL",
  Uruguay: "UY",
  Paraguay: "PY",
  Bolivia: "BO",
  Perú: "PE",
  Colombia: "CO",
  México: "MX",
  Panamá: "PA",
  "El Salvador": "SV",
  "Estados Unidos": "US",
  España: "ES",
  Francia: "FR",
  Italia: "IT",
  Alemania: "DE",
  Jamaica: "JM",
  "Emiratos Árabes Unidos": "AE",
};

function paisISO(nombre) {
  return PAISES_ISO[String(nombre || "").trim()] || null;
}

// Lo que se puede declarar como país en una dirección.
//
// La lista de la agenda tiene entradas que no son países: "Internacional" es
// una etiqueta nuestra para los eventos que rotan de sede. Ponerla en
// addressCountry sería afirmarle a Google que existe un país llamado así.
const NO_SON_PAISES = new Set(["Internacional", "Itinerante", "Otro"]);

function paisComoDireccion(nombre) {
  const limpio = String(nombre || "").trim();
  if (!limpio || NO_SON_PAISES.has(limpio)) return null;
  return paisISO(limpio) || limpio;
}

function acortar(url) {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}
