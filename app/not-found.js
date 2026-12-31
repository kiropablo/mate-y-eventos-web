import Link from "next/link";
import SiteNav from "./components/SiteNav";
import Footer from "./components/Footer";
import Escena from "./components/Escena";
import Palabra from "./components/Palabra";

export const metadata = { title: "No encontramos esa página" };

// Se cortó la luz: la palabra rosa titila hasta que prende.
export default function NoEsta() {
  return (
    <>
      <div className="wrap"><SiteNav /></div>
      <section className="page-top page-top--sola">
        <Escena de="termino" />
        <div className="wrap">
          <h1>Se cortó la <Palabra acto="enciende">luz.</Palabra></h1>
          <p className="lead">Esta página no existe o cambió de lugar. Las que más se buscan están acá.</p>
          <div className="botones">
            <Link className="btn" href="/agenda">Ver la agenda</Link>
            <Link className="btn btn--ghost" href="/episodios">Todos los episodios</Link>
            <Link className="btn btn--ghost" href="/">Ir al inicio</Link>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
