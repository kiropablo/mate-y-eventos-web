import { haySesion } from "../../../lib/admin";
import {
  LARGO,
  esTextual,
  getFiguritasPanel,
  idsDeFiguritas,
  limpiarFrase,
} from "../../../lib/figuritas";

// Lee y guarda las frases del dorso de las figuritas. Guarda igual que los
// mensajes y el glosario: escribiendo el archivo en GitHub, y Vercel rearma el
// sitio solo.

export const dynamic = "force-dynamic";

const REPO = process.env.GITHUB_REPO || "kiropablo/mate-y-eventos-web";
const RAMA = process.env.GITHUB_BRANCH || "main";
const URL_ARCHIVO = `https://api.github.com/repos/${REPO}/contents/content/figuritas.json`;

function explicar(estado) {
  if (estado === 401)
    return "GitHub rechazó la llave de acceso (401). Lo más probable es que el token haya vencido: hay que generar uno nuevo y cargarlo en Vercel como GITHUB_TOKEN.";
  if (estado === 403)
    return "GitHub aceptó la llave pero no la deja escribir (403). Al token le falta permiso de escritura, o se agotó el límite de pedidos por hora.";
  if (estado === 409)
    return "Alguien más guardó las frases mientras las editabas (409). Recargá el panel y volvé a aplicar tu cambio.";
  return `GitHub contestó ${estado} al guardar las frases.`;
}

const falla = (error, status) => Response.json({ ok: false, error }, { status });

export async function GET() {
  if (!haySesion()) return falla("Sin sesión.", 401);
  return Response.json({
    ok: true,
    largo: LARGO,
    figuritas: getFiguritasPanel().map((f) => ({
      ...f,
      textual: f.frase ? esTextual(f.id, f.frase) : null,
    })),
  });
}

export async function POST(request) {
  if (!haySesion()) return falla("Sin sesión.", 401);
  const token = process.env.GITHUB_TOKEN;
  if (!token) return falla("Falta GITHUB_TOKEN en Vercel.", 500);

  let pedido;
  try {
    pedido = (await request.json())?.frases;
  } catch {
    pedido = null;
  }
  if (!pedido || typeof pedido !== "object") return falla("No se entendió el pedido.", 400);

  // Solo las figuritas que existen: lo demás que llegue se ignora.
  const cambios = {};
  for (const id of idsDeFiguritas()) if (typeof pedido[id] === "string") cambios[id] = limpiarFrase(pedido[id]);
  if (!Object.keys(cambios).length) return falla("No llegó ninguna frase para guardar.", 400);

  const cabeceras = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "Content-Type": "application/json",
  };

  // Se parte de lo que hay guardado ahora en GitHub y se cambia solo lo pedido.
  let sha;
  let guardadas = {};
  const actual = await fetch(`${URL_ARCHIVO}?ref=${RAMA}`, { headers: cabeceras, cache: "no-store" });
  if (actual.ok) {
    const d = await actual.json();
    sha = d.sha;
    try {
      guardadas = JSON.parse(Buffer.from(d.content, "base64").toString("utf8")) || {};
    } catch {
      return falla("El archivo de las frases está roto en GitHub. No guardé nada para no pisarlo.", 502);
    }
  } else if (actual.status !== 404) {
    return falla(explicar(actual.status), 502);
  }

  const contenido = `${JSON.stringify({ ...guardadas, ...cambios }, null, 2)}\n`;
  const res = await fetch(URL_ARCHIVO, {
    method: "PUT",
    headers: cabeceras,
    body: JSON.stringify({
      message: "Editar las frases de las figuritas desde el panel",
      content: Buffer.from(contenido, "utf8").toString("base64"),
      branch: RAMA,
      ...(sha ? { sha } : {}),
    }),
  });
  if (!res.ok) return falla(explicar(res.status), 502);

  return Response.json({
    ok: true,
    mensaje: "Guardado. El sitio se rearma solo en un minuto y las figuritas salen con estas frases.",
    frases: cambios,
    textual: Object.fromEntries(Object.entries(cambios).map(([id, f]) => [id, f ? esTextual(id, f) : null])),
  });
}
