// Lo que vive arriba de todas las páginas: la raya de lectura y el barrido de
// luz que cruza al cambiar de página. Los mueve <Motion/>.
export default function Atmosphere() {
  return (
    <>
      <div className="pbar" aria-hidden="true" />
      <div className="barrido" id="barrido" aria-hidden="true" />
    </>
  );
}
