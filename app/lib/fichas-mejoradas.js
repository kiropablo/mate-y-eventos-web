// El título, el resumen y el primer párrafo de las fichas que la gente ya
// está buscando y no clickea.
//
// Los eventos viven en Airtable, y ahí no hay campos para el título ni para el
// resumen que muestra Google: los arma el código igual para todos ("Carnaval
// de Gualeguaychú 2027 — fechas"). Para casi todas las fichas alcanza. Para
// estas tres no: entre el 15 y el 28/12/2026 Google las mostró 6.693 veces y
// trajeron 10 clics.
//
// CADUCA SOLO. Cada texto vale para UNA edición: se usa mientras la ficha
// tenga exactamente esas fechas. Cuando el evento pase a 2028, o si le mueven
// las fechas, la ficha vuelve sola al armado de siempre en vez de quedar
// afirmando fechas viejas.
//
// EL PANEL GANA. El párrafo solo se cambia si el de Airtable es el que
// conocemos (`reemplaza` es como empieza). Si alguien lo edita desde el panel,
// se muestra lo que escribió y nada de acá lo tapa.
//
// Los títulos entran en 60 caracteres SIN la marca, que es la misma regla de
// tituloDeEvento: Google corta por ahí, y la marca ya la muestra arriba.
const MEJORAS = {
  "carnaval-de-gualeguaychu": {
    desde: "2027-01-09",
    hasta: "2027-02-27",
    titulo: "Carnaval de Gualeguaychú 2027: fechas, 10 noches y entradas",
    descripcion:
      "Del 9 de enero al 27 de febrero de 2027, en el Corsódromo. Todas las fechas, noche por noche, y dónde se compran las entradas.",
    reemplaza: "Conocido como el Carnaval del País, es la fiesta",
    // Fechas, comparsas y venta: carnavaldelpais.com.ar, visto el 31/12/2026.
    // Ará Yeví sale de la lista porque descansa en 2027.
    parrafos: [
      "El Carnaval de Gualeguaychú 2027 tiene 10 noches, del sábado 9 de enero al sábado 27 de febrero. En enero desfila los sábados 9, 16, 23 y 30. En febrero, los sábados 6, 13, 20 y 27, más el domingo 7 y el lunes 8 por el fin de semana largo de Carnaval. Compiten Kamarr, O’Bahía, Marí Marí y Papelitos, y las entradas se venden por Ticketek y en las boleterías oficiales.",
      "Conocido como el Carnaval del País, es la fiesta a cielo abierto más grande de Argentina y funciona sobre un corsódromo permanente. Las comparsas salen con carrozas monumentales, más de 70.000 plumas y hasta 1.000 integrantes en escena por agrupación, evaluadas por un jurado a lo largo de la temporada.",
    ],
  },
  "vitrina-turistica-anato": {
    desde: "2027-02-24",
    hasta: "2027-02-26",
    titulo: "Vitrina Turística ANATO 2027: fechas, 24 al 26 de febrero",
    descripcion:
      "La Vitrina Turística de ANATO 2027 es del 24 al 26 de febrero en Corferias, Bogotá. Destinos invitados, acreditación y a quién le sirve ir.",
    reemplaza: "La Vitrina Turística de ANATO es la feria de viajes",
    // Edición, invitados e inscripción: anato.org, visto el 31/12/2026.
    parrafos: [
      "ANATO 2027 es del 24 al 26 de febrero en Corferias, Bogotá. Es la edición 46 de la Vitrina Turística, la gran feria de turismo de Colombia, con Puerto Rico y el Meta como destinos invitados de honor. La inscripción para profesionales ya está abierta en el sitio de la feria.",
      "La Vitrina Turística de ANATO es la feria de viajes y turismo más relevante de Colombia, organizada por la Asociación Colombiana de Agencias de Viajes y Turismo. La edición 2026 (25 al 27 de febrero) se desarrolló bajo el lema 'Colombia Abierta al Mundo' y reunió a agencias de viaje, hoteles, aerolíneas, cruceros, organismos oficiales de turismo y compañías de software especializado.",
    ],
  },
  "carnaval-de-barranquilla": {
    desde: "2027-02-06",
    hasta: "2027-02-09",
    titulo: "Carnaval de Barranquilla 2027: fechas y desfiles día por día",
    descripcion:
      "Del sábado 6 al martes 9 de febrero de 2027. Batalla de Flores, Gran Parada de Tradición, Gran Parada de Comparsas y Joselito, día por día.",
    reemplaza: "El Carnaval de Barranquilla es una de las celebraciones",
    // Qué desfila cada día: The Rio Times, visto el 31/12/2026.
    parrafos: [
      "El Carnaval de Barranquilla 2027 es del sábado 6 al martes 9 de febrero. Abre el sábado con la Batalla de Flores, sigue el domingo con la Gran Parada de Tradición y el lunes con la Gran Parada de Comparsas, y cierra el martes con el Entierro de Joselito Carnaval.",
      "Es una de las celebraciones folclóricas más importantes de América Latina y una de las más grandes del mundo. La edición 2026 convocó a más de 150 agrupaciones folclóricas solo en su última jornada, con escenarios masivos en la Vía 40 y la Calle 84.",
    ],
  },
};

// La mejora que le corresponde a un evento, o null si no tiene o ya venció.
export function mejoraDeEvento(ev) {
  const m = ev && MEJORAS[ev.slug];
  if (!m || ev.fechaInicio !== m.desde || ev.fechaFin !== m.hasta) return null;
  return m;
}

// Los párrafos de "De qué se trata", con el primero mejorado si corresponde.
export function parrafosDeEvento(ev) {
  const originales = (ev.descLarga || ev.descCorta).split(/\n{2,}/);
  const m = mejoraDeEvento(ev);
  if (!m || !originales[0].startsWith(m.reemplaza)) return originales;
  return [...m.parrafos, ...originales.slice(1)];
}
