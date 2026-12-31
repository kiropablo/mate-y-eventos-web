// Las portadas de la identidad nueva, por episodio. El que no está acá usa la
// miniatura de YouTube de siempre, en blanco y negro para que conviva.
// Para sumar una: la imagen en /public/marca y un renglón acá. "retrato" y
// "pregunta" son para el episodio que se muestra en grande en el inicio.
// "figurita" es la tarjeta que se da vuelta en Invitados: su frase se edita desde
// el panel (content/figuritas.json) y sin frase no aparece.
export const PORTADAS = {
  "-9uJMeB3--g": {
    tapa: "/marca/portada-quien-manda.webp",
    grande: "/marca/portada-quien-manda-grande.webp",
    alt: "Martín Roig. ¿Quién manda en un evento?",
    retrato: "/marca/martin-roig.webp",
    pregunta: ["¿Quién", "manda", "en un evento?"],
    figurita: { nombre: "Martín Roig", color: "#5a1fc4", luz: "#8b52ff", pieza: "bombilla" },
  },
  "4m6I7p6lyBQ": { tapa: "/marca/portada-las-expos.webp", alt: "Diego Abdo. Las expos más grandes de Argentina", figurita: { nombre: "Diego Abdo", color: "#1b2fb8", luz: "#4a6bff", pieza: "tres" } },
  "3nxfLbDEpjc": { tapa: "/marca/portada-flores-si.webp", alt: "Victoria Randazzo", figurita: { nombre: "Victoria Randazzo", color: "#8a1468", luz: "#c93a9b", pieza: "m" } },
  "HKWaf-ro84Q": { tapa: "/marca/portada-carpas.webp", alt: "Pablo Goldstein", figurita: { nombre: "Pablo Goldstein", color: "#0a5676", luz: "#1a90b8", pieza: "bombilla" } },
  qwRuQd2Thas: { tapa: "/marca/portada-iluminar-menos.webp", alt: "Yogui", figurita: { nombre: "Yogui", color: "#2c1466", luz: "#5a34b0", pieza: "tres" } },
};
