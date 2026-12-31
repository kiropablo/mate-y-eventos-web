// Las portadas de la identidad nueva, por episodio. El que no está acá usa la
// miniatura de YouTube de siempre, en blanco y negro para que conviva.
// Para sumar una: la imagen en /public/marca y un renglón acá. "retrato" y
// "pregunta" son para el episodio que se muestra en grande en el inicio.
// "figurita" es la tarjeta que se da vuelta en Invitados: su frase se edita desde
// el panel (content/figuritas.json) y sin frase no aparece.
// "empuja" es la pantalla entera del inicio, donde un episodio empuja al otro:
// el apellido en grande, "em" (su ancho: si queda corto o se corta, se ajusta),
// los colores y una foto del set muy borrosa, sin gente. Lleva también "grande".
export const PORTADAS = {
  "-9uJMeB3--g": {
    tapa: "/marca/portada-quien-manda.webp",
    grande: "/marca/portada-quien-manda-grande.webp",
    alt: "Martín Roig. ¿Quién manda en un evento?",
    retrato: "/marca/martin-roig.webp",
    pregunta: ["¿Quién", "manda", "en un evento?"],
    figurita: { nombre: "Martín Roig", color: "#5a1fc4", luz: "#8b52ff", pieza: "bombilla" },
    empuja: { apellido: "Roig", em: 2.125, color: "#5a1fc4", luz: "#7a3ff0", fondo: "/marca/color-quien-manda.webp" },
  },
  "4m6I7p6lyBQ": { tapa: "/marca/portada-las-expos.webp", grande: "/marca/portada-las-expos-grande.webp", alt: "Diego Abdo. Las expos más grandes de Argentina", figurita: { nombre: "Diego Abdo", color: "#1b2fb8", luz: "#4a6bff", pieza: "tres" },
    empuja: { apellido: "Abdo", em: 2.467, color: "#1b2fb8", luz: "#3a5cf5", fondo: "/marca/color-las-expos.webp" } },
  "3nxfLbDEpjc": { tapa: "/marca/portada-flores-si.webp", grande: "/marca/portada-flores-si-grande.webp", alt: "Victoria Randazzo", figurita: { nombre: "Victoria Randazzo", color: "#8a1468", luz: "#c93a9b", pieza: "m" },
    empuja: { apellido: "Randazzo", em: 4.589, color: "#8a1468", luz: "#b92a8c", fondo: "/marca/color-flores-si.webp" } },
  "HKWaf-ro84Q": { tapa: "/marca/portada-carpas.webp", grande: "/marca/portada-carpas-grande.webp", alt: "Pablo Goldstein", figurita: { nombre: "Pablo Goldstein", color: "#0a5676", luz: "#1a90b8", pieza: "bombilla" },
    empuja: { apellido: "Goldstein", em: 4.466, color: "#0a5676", luz: "#1583a8", fondo: "/marca/color-carpas.webp" } },
  qwRuQd2Thas: { tapa: "/marca/portada-iluminar-menos.webp", grande: "/marca/portada-iluminar-menos-grande.webp", alt: "Yogui", figurita: { nombre: "Yogui", color: "#2c1466", luz: "#5a34b0", pieza: "tres" },
    empuja: { apellido: "Yogui", em: 2.691, color: "#23104f", luz: "#43248c", fondo: "/marca/color-iluminar-menos.webp" } },
};
