import Link from "next/link";
import SiteNav from "../components/SiteNav";
import Footer from "../components/Footer";
import { getInvitados } from "../lib/invitados";
import { migas } from "../lib/migas";
import { SITE } from "../lib/site";
import { jsonLdSeguro } from "../lib/jsonld";
import Escena, { Luz } from "../components/Escena";
import Figuritas from "../components/Figuritas";
import { getFiguritas } from "../lib/figuritas";
import Palabra from "../components/Palabra";

// Quiénes pasaron por el podcast.
//
// Es un CollectionPage con su ItemList, igual que las landings de la agenda:
// para una máquina esto no es "una página con nombres", es una lista de
// personas con su ficha propia, cada una atada a los episodios donde habló.

export const revalidate = 3600;

export const metadata = {
  alternates: { canonical: "/invitados" },
  title: "Invitados",
  description:
    "Quiénes pasaron por Mate y Eventos: productores, técnicos, artistas y creativos de la industria de eventos, con el episodio donde hablaron.",
  openGraph: {
    type: "website",
    title: `Invitados · ${SITE.name}`,
    description:
      "Quiénes pasaron por el podcast, y en qué episodio hablaron.",
    url: `${SITE.url}/invitados`,
    siteName: SITE.name,
    locale: "es_AR",
    images: [{ url: "/og-default.jpg", width: 1200, height: 630 }],
  },
};

// Pablo y Alexis NO van en esta lista: conducen, no son invitados. Su página es
// /sobre/{id}, que cuelga de Quiénes somos.
export default function Invitados() {
  const lista = getInvitados().map((i) => ({
    ...i,
    href: `/invitados/${i.slug}`,
    foto: i.foto ? `/invitados/${i.slug}.jpg` : "",
  }));
  const figuritas = getFiguritas();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE.url}/invitados`,
        url: `${SITE.url}/invitados`,
        name: `Invitados · ${SITE.name}`,
        description:
          "Quiénes pasaron por Mate y Eventos, con el episodio donde hablaron.",
        isPartOf: { "@id": `${SITE.url}/#website` },
        ...(lista.length
          ? {
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: lista.length,
                itemListElement: lista.map((i, n) => ({
                  "@type": "ListItem",
                  position: n + 1,
                  url: `${SITE.url}${i.href}`,
                  name: i.nombre,
                })),
              },
            }
          : {}),
      },
      migas([["Invitados", "/invitados"]]),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdSeguro(jsonLd) }}
      />

      <div className="wrap">
        <SiteNav />
      </div>

      <section className="page-top" data-accent="blue">
        <Escena de="invitados" />
        <div className="wrap">
          <div className="eyebrow reveal"> Invitados
          </div>
          <h1>Las <Palabra acto="suena">voces</Palabra> de la industria</h1>
          <p className="lead reveal" style={{ transitionDelay: ".1s" }}>
              Productores, técnicos, artistas y creativos de la industria de
              eventos, y lo que cada uno contó de su trabajo.
          </p>
        </div>
      </section>

      {figuritas.length ? (
        <section className="section-p">
          <Luz foto="cortina" funde de="50% 44% 60% 56% 92% 20%" />
          <div className="wrap">
            <h2>Lo dijeron en el mate</h2>
            <p className="lead">Cada figurita tiene atrás una frase del invitado. Dalas vuelta.</p>
            <Figuritas lista={figuritas} />
          </div>
        </section>
      ) : null}

      <section className="section-p" data-accent="blue">
        <div className="wrap">
          {lista.length === 0 ? (
            <div className="adm-vacio">
              Todavía no hay fichas publicadas.
            </div>
          ) : (
            <div className="inv-grilla">
              {lista.map((i) => (
                <Link
                  href={i.href}
                  key={i.slug}
                  className="inv-tarjeta reveal"
                >
                  {i.foto ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      className="inv-tarjeta__foto"
                      src={i.foto}
                      alt=""
                      width={800}
                      height={1000}
                      loading="lazy"
                    />
                  ) : null}
                  <h2>{i.nombre}</h2>
                  {i.rol ? <span className="inv-tarjeta__rol">{i.rol}</span> : null}
                  {i.bio ? <p>{i.bio}</p> : null}
                  <span className="inv-tarjeta__eps">
                    {/* Una ficha sin episodio —alguien del rubro que todavía no
                        vino— no tiene que mentir diciendo «0 episodios». */}
                    {i.episodios.length === 0
                      ? "Todavía no pasó por el podcast"
                      : i.episodios.length === 1
                        ? "1 episodio"
                        : `${i.episodios.length} episodios`}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </>
  );
}
