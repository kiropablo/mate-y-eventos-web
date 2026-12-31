"use client";

import { useState } from "react";

// El video del episodio. El reproductor de YouTube está siempre en el HTML,
// como hasta ahora: es lo que lee Google para saber que la página tiene video.
// Si el episodio tiene portada nueva va encima, y al tocarla arranca.
export default function VideoEpisodio({ id, title, portada }) {
  const [play, setPlay] = useState(false);
  return (
    <div className="ep-media ep-media--grande">
      <iframe
        key={play ? "va" : "espera"}
        src={`https://www.youtube-nocookie.com/embed/${id}${play ? "?autoplay=1" : ""}`}
        title={title}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
      />
      {portada?.grande && !play ? (
        <button type="button" className="ep-tapa" onClick={() => setPlay(true)} aria-label={`Reproducir: ${title}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={portada.grande} alt={portada.alt} width={1600} height={900} fetchPriority="high" />
          <span className="ep-mirar" aria-hidden="true">
            <svg viewBox="0 0 20 22"><path d="M2 1v20l17-10z" /></svg>
            Mirar
          </span>
        </button>
      ) : null}
    </div>
  );
}
