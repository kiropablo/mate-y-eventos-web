import Link from "next/link";
import { notFound } from "next/navigation";
import SiteNav from "../../components/SiteNav";
import Footer from "../../components/Footer";
import ArticuloCuerpo from "../../components/ArticuloCuerpo";
import InvitacionAlPodcast from "../../components/InvitacionAlPodcast";
import {
  getArticulo,
  getArticulos,
  formatFecha,
  relacionados,
} from "../../lib/articulos";
import { SITE } from "../../lib/site";
import { migas } from "../../lib/migas";
import { terminosDelEpisodio, getTerminos } from "../../lib/glosario";
import { terminosMencionados, terminosDelTema } from "../../lib/enlaces";
import { getInvitados } from "../../lib/invitados";
import {
  conEnlacesAInvitados,
  personasMencionadas,
} from "../../lib/menciones";
import { jsonLdSeguro } from "../../lib/jsonld";
import Escena from "../../components/Escena";
import { PIEZAS } from "../../lib/piezas";

export const revalidate = 3600;

export async function generateStaticParams() {
  return getArticulos().map((a) => ({ id: a.id }));
}

export async function generateMetadata({ params }) {
  const art = getArticulo(params.id);
  if (!art) return { title: "Artículo" };
  // El título que ve Google puede ser distinto del que se lee arriba: el
  // titular tiene voz, y la frase que la gente escribe en el buscador es otra.
  // Ver la explicación entera en lib/articulos.js. Si no hay uno propio, se
  // usa el titular, que es lo que pasa con los que ya arrancan por el tema.
  const paraGoogle = art.tituloSeo || art.titulo;

  return {
    // Misma escalera que en los episodios: si el título ya ocupa lo que
    // Google muestra, sumarle la marca solo consigue que el corte se lleve el
    // final del título en vez de la marca.
    title: {
      absolute:
        `${paraGoogle} · ${SITE.name}`.length <= 70
          ? `${paraGoogle} · ${SITE.name}`
          : paraGoogle,
    },
    description: art.metaDescripcion,
    alternates: { canonical: `/articulos/${art.id}` },
    keywords: art.etiquetas,
    openGraph: {
      type: "article",
      title: art.titulo,
      description: art.metaDescripcion,
      publishedTime: art.fecha,
    },
  };
}

export default function Articulo({ params }) {
  const art = getArticulo(params.id);
  if (!art) notFound();

  const otros = relacionados(art, 3);
  // Los términos del glosario que salieron de este mismo episodio. Van acá
  // porque son la definición corta de las palabras que el artículo usa
  // largo, y hasta ahora las dos secciones no se enlazaban en ninguna
  // dirección aunque salen del mismo capítulo.
  const terminos = terminosDelEpisodio(art.episodio);

  // Y estos son los que el artículo NOMBRA de verdad, salgan del episodio que
  // salgan. Es otra relación: la de arriba es de origen —se definió en el
  // mismo capítulo—, esta es de contenido. Se usa para el schema, que hasta
  // ahora no declaraba en ningún lado de qué habla cada artículo.
  const mencionados = terminosMencionados(art, getTerminos());
  const delTema = terminosDelTema(art, mencionados);

  // Y las personas: los invitados con ficha PUBLICADA a los que este artículo
  // nombra. El nombre se convierte en link adentro del texto, que es donde el
  // lector lo lee, y la misma lista se declara en el schema. Las dos cosas
  // salen de acá, así que lo que dice el código es lo que se ve en la página.
  const fichas = getInvitados();
  const personas = personasMencionadas(art.cuerpo, fichas);
  const cuerpoConEnlaces = conEnlacesAInvitados(art.cuerpo, fichas);

  const url = `${SITE.url}/articulos/${art.id}`;

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: art.titulo,
    description: art.metaDescripcion,
    datePublished: art.fecha,
    dateModified: art.revisado || art.fecha,
    url,
    inLanguage: "es",
    articleSection: art.eje,
    keywords: art.etiquetas.join(", "),
    image: `${url}/opengraph-image`,
    // Firma el equipo, no una persona: es la decisión editorial del proyecto
    // y coincide con cómo se escriben —voz del medio, no de Pablo ni de
    // Alexis—. Va por @id contra la Organización del layout, no repitiendo
    // nombre y URL, para que sea la misma entidad y no otra que se llama igual.
    author: { "@id": `${SITE.url}/#organization` },
    // Y acá aparece la persona, que es lo que faltaba: quién se hace cargo de
    // que esto salga. Pablo revisa, corrige y publica cada artículo desde el
    // panel, así que "editor" es literalmente lo que hace. Con esto el
    // artículo tiene un humano verificable detrás —con su LinkedIn, su cargo y
    // su experiencia declarada— sin contradecir que la firma sea del equipo.
    editor: { "@id": `${SITE.url}/#pablo-quiroga` },
    publisher: { "@id": `${SITE.url}/#organization` },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    isBasedOn: `${SITE.url}/episodios/${art.episodio}`,
    // De qué habla y qué nombra, apuntando a los términos del glosario por su
    // @id —o sea a la misma entidad, no a una copia con el mismo nombre—.
    //
    // "about" son los términos que se definieron en el episodio que este
    // artículo amplía Y que además están escritos en el texto: eso es de lo
    // que trata. "mentions" es todo lo que nombra, incluidas palabras
    // definidas en otros capítulos. La diferencia es la que hace schema.org y
    // acá tiene una regla medible, no una opinión.
    //
    // Se pueden verificar con Ctrl+F: si el término está marcado, la palabra
    // está en la página.
    ...(delTema.length
      ? {
          about: delTema.map((t) => ({
            "@type": "DefinedTerm",
            "@id": `${SITE.url}/glosario/${t.slug}`,
            name: t.termino,
          })),
        }
      : {}),
    //
    // En "mentions" conviven dos clases de cosas y está bien que así sea: los
    // términos que el artículo nombra y las PERSONAS que nombra. Para una
    // máquina, "este texto habla de Ariela Giacco" y "Ariela Giacco es esta
    // persona, con esta ficha y este episodio" es la misma cadena que ata al
    // artículo con alguien real. Es lo que le da autoridad a lo que se cuenta:
    // no lo dice el medio, lo dijo esa persona en ese capítulo.
    ...(mencionados.length || personas.length
      ? {
          mentions: [
            ...mencionados.map((t) => ({
              "@type": "DefinedTerm",
              "@id": `${SITE.url}/glosario/${t.slug}`,
              name: t.termino,
            })),
            ...personas.map((p) => ({
              "@type": "Person",
              "@id": `${SITE.url}/invitados/${p.slug}`,
              name: p.nombre,
            })),
          ],
        }
      : {}),
  };

  // Este bloque es el que leen Google y los asistentes de IA para citar
  // a Mate y Eventos como fuente de la respuesta.
  const faqLd = art.preguntas.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: art.preguntas.map((q) => ({
          "@type": "Question",
          name: q.pregunta,
          acceptedAnswer: { "@type": "Answer", text: q.respuesta },
        })),
      }
    : null;

  const migasLd = migas([
    ["Artículos", "/articulos"],
    [art.titulo, null],
  ]);
  const jsonLd = faqLd
    ? [articleLd, faqLd, migasLd]
    : [articleLd, migasLd];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdSeguro(jsonLd) }}
      />

      <div className="wrap">
        <SiteNav />
      </div>

      <section className="page-top page-top--art" data-accent="magenta">
        <Escena de="articulos" />
        <div className="wrap">
          <Link href="/articulos" className="ep-back">
            ← Todos los artículos
          </Link>

          <div className="art-head">
            <div className="art-head__meta">
              <span className="art-eje">{art.eje}</span>
              <span className="art-card__min">{art.lectura} min de lectura</span>
            </div>
            <h1>{art.titulo}</h1>
            <p className="lead">{art.bajada}</p>
            {/* La firma, visible. Estaba solo en el schema: el lector no
                tenía forma de saber quién se hace cargo de lo que lee, que es
                lo primero que mira alguien que va a usar esto para tomar una
                decisión de plata. */}
            <div className="ep-date" style={{ marginTop: "18px" }}>
              {formatFecha(art.fecha)} · Por el equipo de {SITE.name}, editado
              por{" "}
              <Link href="/sobre/pablo-quiroga">Pablo Quiroga</Link>
              {art.revisado && art.revisado !== art.fecha
                ? ` · Revisado el ${formatFecha(art.revisado)}`
                : ""}
            </div>
          </div>
        </div>
      </section>

      <section className="section-p" data-accent="magenta">
        <div className="wrap art-lectura">
          {/* El mate se va llenando mientras se lee, y con el último renglón
              queda servido. */}
          <svg className="cebado" viewBox="120 60 360 480" aria-hidden="true">
            <defs>
              <clipPath id="mate"><path d={PIEZAS.m.d[0]} /></clipPath>
            </defs>
            <g clipPath="url(#mate)"><rect className="cebado__agua" x="118" y="58" width="364" height="484" /></g>
            <path className="cebado__borde" d={PIEZAS.m.d[0]} />
          </svg>
          <div className="art-col">
            <ArticuloCuerpo markdown={cuerpoConEnlaces} />

            {art.preguntas.length ? (
              <div className="art-faq">
                <div className="eyebrow">
                  Preguntas frecuentes
                </div>
                {art.preguntas.map((q, i) => (
                  <details className="art-q" key={i} open={i === 0}>
                    <summary>{q.pregunta}</summary>
                    <p>{q.respuesta}</p>
                  </details>
                ))}
              </div>
            ) : null}

            {art.etiquetas.length ? (
              <div className="art-tags">
                {art.etiquetas.map((t) => (
                  <span className="art-tag" key={t}>
                    {t}
                  </span>
                ))}
              </div>
            ) : null}

            <div className="art-acciones">
              {/* "Escuchar el episodio" sale de acá cuando abajo se dibuja el
                  bloque del podcast con el video embebido: dos botones que
                  prometen lo mismo, uno arriba del otro, se comen entre ellos.
                  Queda para el caso raro del artículo sin `episodio` en la
                  cabecera, donde el bloque no se dibuja. */}
              {!art.episodio && (
                <Link className="btn btn--ghost" href="/episodios">
                  Escuchar los episodios
                </Link>
              )}
              <Link className="btn btn--ghost" href={`/articulos/${art.id}/imprimir`}>
                Ver versión para PDF
              </Link>
              <a
                className="btn btn--ghost"
                href={`/api/articulos/${art.id}/descargar`}
              >
                Descargar en texto
              </a>
            </div>
          </div>
        </div>

        {/* El episodio que este artículo amplía, con el video.

            Igual que en el glosario, la relación está DECLARADA en la cabecera
            del .md (`episodio` y `episodioTitulo`): no se infiere nada. Y es
            literalmente de dónde salió el texto —los artículos no son
            resúmenes, amplían la charla—, así que ofrecerlo acá no es una
            cuña: es la fuente. */}
        {art.episodio && (
        <div className="wrap">
          <InvitacionAlPodcast
            id={art.episodio}
            titulo={art.episodioTitulo}
            encabezado="De dónde salió este artículo"
            invitacion={`Esto no es un resumen: amplía una charla de ${SITE.name}, el podcast semanal de la industria de eventos. El episodio completo es este y lo escuchás sin salir de la página.`}
          />
        </div>
        )}

        {terminos.length > 0 && (
          <div className="wrap">
            <section className="rel reveal">
              <h2 className="ag-mes">Las palabras de este episodio</h2>
              <div className="ag-chips">
                {terminos.map((t) => (
                  <Link className="chip" href={`/glosario/${t.slug}`} key={t.slug}>
                    {t.termino}
                  </Link>
                ))}
              </div>
            </section>
          </div>
        )}

        {otros.length > 0 && (
          <div className="wrap">
            <section className="rel reveal">
              <h2 className="ag-mes">También te puede servir</h2>
              <div className="home-arts">
                {otros.map((a) => (
                  <Link
                    className="home-art"
                    href={`/articulos/${a.id}`}
                    key={a.id}
                  >
                    <span className="home-art__eje">{a.eje}</span>
                    <h3 className="home-art__tit">{a.titulo}</h3>
                    <p className="home-art__baj">{a.bajada}</p>
                    <span className="home-art__pie">{a.lectura} min</span>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        )}
      </section>

      <Footer />
    </>
  );
}
