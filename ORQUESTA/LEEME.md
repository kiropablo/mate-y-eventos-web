# La orquesta de Mate y Eventos

Cómo trabajamos el sitio `www.mateyeventos.com` entre varias sesiones de
Claude, para no gastar de más y no pisarnos. Esto lo lee Pablo y lo lee cada
frente al abrirse. **No hay secretos acá**: ni claves, ni mails, ni precios sin
publicar. Es la misma regla que el CLAUDE.md, que también es público.

---

## El director y los frentes

**El director (MYE-0, este chat)** es la única sesión con la que habla Pablo.
**No escribe código, no toca el navegador, no publica.** Lo que hace:

1. Entiende lo que pide Pablo.
2. Le pone un **color** a la tarea (abajo) y decide **de qué frente es**.
3. La escribe clara y se la despacha al frente.
4. Recibe el informe del frente y **lo verifica contra la cosa de verdad**
   —la página publicada o el archivo— antes de repetírselo a Pablo. Un informe
   no es una medición (regla 7).
5. Mantiene al día esta carpeta.

**Los frentes** son sesiones aparte, cada una dueña de un pedazo del sitio.
Esas sí construyen. Un frente **le reporta al director, no a Pablo.**

---

## El semáforo: el color decide el gasto

Antes de despachar nada, el director le pone un color. El color decide el
modelo, el esfuerzo y si hace falta tu OK.

| Color | Qué es | Modelo / esfuerzo | Revisión | Tu OK |
|---|---|---|---|---|
| 🟢 **Verde** | Cosmético y reversible: un texto, un color, un espaciado, un número sobre algo que ya existe | **Haiku**, bajo | No | No |
| 🟡 **Amarillo** | Cambia comportamiento pero no destruye: una sección nueva, un formulario | **Sonnet**, medio | Sí (el Auditor) | No |
| 🔴 **Rojo** | Toca Airtable, plata, accesos o links firmados; **o** algo nuevo o estructural que ve un cliente (un rediseño, una página comercial nueva, un precio, un cambio de schema) | **Opus**, alto | Obligatoria (el Auditor) | **Sí** |

**La línea del rojo, afinada (decidido el 3/12/2026).** "Algo que se publica y lo
ve un cliente", al pie de la letra, sería todo el sitio —y entonces todo es rojo
y no se ahorra nada—. No es eso. Rojo es tocar datos/plata/accesos/firmas, **o**
algo **nuevo o estructural** de cara al cliente. Un retoque de texto, número o
color sobre una página que ya existe queda verde o amarillo aunque sea público.
(Ejemplo: actualizar las visitas en `/sponsors` fue amarillo, no rojo.)

---

## El bucle

```
Propuestas planea  →  Pablo aprueba  →  el Frente construye
       →  el Auditor revisa  →  el Director verifica contra producción  →  te lo cuenta
```

No todo da la vuelta entera. Una tarea verde salta Propuestas y Auditor: el
director la despacha y la verifica. El bucle completo es para lo amarillo y lo
rojo.

---

## Regla de dueño único

**Un frente no edita los archivos de otro: los pide.** Así dos sesiones nunca
tocan lo mismo. Cuando una tarea cruza zonas (una página comercial nueva que
necesita un mail, o cualquier pantalla que necesita CSS), **el director decide
quién la lidera y quién solo presta sus archivos.**

---

## Quién es dueño de qué

| Frente | Dueño de |
|---|---|
| **MYE-1 · Agenda y circuitos** | `app/agenda/**`, `app/invitados/**`, `app/formulario`, `app/equipo`, `app/imperdibles` · `app/api/agenda/**`, `app/api/invitados/**`, la mayoría de `app/api/admin/**`, `app/api/subscribe` · en `lib/`: agenda, semana, radiografia, firma, url-segura, ics, correo, mail-*, mensajes, avisos, organizadores-admin, invitados*, campos-*, ficha-editable, formulario-invitados, medir-calendario, token-refresco, indexnow, beehiiv · componente `CuerpoFicha` |
| **MYE-2 · Comercial y marca** | `app/page.js` (home), `app/sponsors`, `app/contacto`, `app/prensa`, `app/newsletter`, `app/sobre`, `app/escuchar`, `app/privacidad`, `app/terminos` · `app/api/contacto` · en `lib/`: site (¡los STATS!), newsletter, newsletter-armar · componentes `NewsletterForm`, `InvitacionAlPodcast` |
| **MYE-3 · Contenido** | `app/articulos/**`, `app/glosario/**`, `app/episodios/**` · `app/api/admin/guardar`, `app/api/admin/glosario`, `app/api/articulos/**` · en `lib/`: articulos*, glosario*, transcripts, ejes, enlaces, menciones, youtube · `scripts/generar-*`, `segmentar-*`, `fetch-transcripts`, `mudar-articulos`, `renombrar-articulo`, `avisar-*`, `buscar-contactos`, `contar-estado` · componentes `ArticuloCuerpo`, `CarruselEpisodios`, `EpisodePlayer`, `SpotifyButton`, `BotonImprimir` · **OJO: `content/` es contenido, no código — no se borra sin preguntar.** |
| **MYE-4 · Diseño** *(a pedido)* | `app/globals.css` · componentes `SiteNav`, `Footer`, `Atmosphere`, `Motion`, `CarruselEpisodios` (lo visual) · el "cascarón" visual de `app/layout.js` (coordinando con SEO) |
| **MYE-5 · SEO y datos estructurados** *(a pedido)* | `app/layout.js` (el grafo de entidades), `app/sitemap.js`, `robots` · en `lib/`: jsonld, migas, redirecciones, bots · componentes `Contador`, `SalidaLink` (miden y mandan al panel: regla 25) |
| **MYE-6 · Auditor** 🔎 *(a pedido, solo lectura)* | Nada. No edita. Mide todo y reporta. |
| **MYE-7 · Propuestas** 💡 *(a pedido, solo lectura)* | Nada. No edita. Planea y reporta. |

El panel `datos.mateyeventos.com` queda **afuera**: es otro repo (regla 4).

---

## Decisiones ya tomadas (buscá acá antes de repreguntarle a Pablo)

- **El grueso está en el `CLAUDE.md`** del repo: todo lo de arquitectura, las 25
  reglas aprendidas a los golpes, el estado y los pendientes. Leelo primero.
- **La línea del rojo**: la de arriba. No volver a discutirla sin Pablo.
- **La escala**: MYE-1 (Agenda) fijo (siempre abierto, los circuitos son intrincados). El
  resto se abre **por tarea** y se cierra. Una sesión parada gasta y se
  desactualiza; el orden lo da este archivo, no una sesión prendida.
- **Instagram y las redes son lo más valioso del proyecto** (dicho por Pablo el
  3/12/2026): generan contactos, crecen rápido, son de nicho puro. Cuando se
  ordene qué se muestra primero en las páginas que venden, las redes van
  adelante, no YouTube.

---

## Las fichas

Cada frente tiene su ficha en `ORQUESTA/fichas/`. Para abrir un frente, Pablo
abre una sesión nueva en la Mac y le pega su ficha. Eso es todo lo que el frente
necesita para saber quién es, de qué es dueño y cómo trabaja.
