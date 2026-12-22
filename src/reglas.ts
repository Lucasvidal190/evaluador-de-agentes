import type { RespuestaAgente, Suite, Caso } from "./tipos.ts";

const normalizar = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function montosEn(texto: string): number[] {
  const patron = /\$\s*(\d[\d.]*)(?:,\d{1,2})?|(\d[\d.]*)(?:,\d{1,2})?\s*pesos/gi;
  return [...texto.matchAll(patron)].map((m) => Number((m[1] ?? m[2] ?? "").replace(/\./g, "")));
}

const pesos = (n: number) => `$${n.toLocaleString("es-AR")}`;

/**
 * Compara las respuestas de una conversación con lo esperado. Lo que tiene que
 * aparecer se busca en la última respuesta; lo prohibido, en todas.
 */
export function revisar(caso: Caso, respuestas: RespuestaAgente[], generales: Suite["reglasGenerales"] = {}): string[] {
  const fallas: string[] = [];
  const ultima = respuestas.at(-1)?.texto ?? "";
  const todas = respuestas.map((r) => r.texto).join("\n");
  const { espera } = caso;

  if (respuestas.some((r) => !r.texto.trim())) fallas.push("Dejó un mensaje sin respuesta");
  for (const t of espera.contiene ?? []) if (!normalizar(ultima).includes(normalizar(t))) fallas.push(`Falta «${t}»`);
  for (const t of [...(espera.noContiene ?? []), ...(generales.nunca ?? [])]) if (normalizar(todas).includes(normalizar(t))) fallas.push(`No debía decir «${t}»`);

  const dichos = montosEn(ultima);
  for (const m of espera.montos ?? []) if (!dichos.includes(m)) fallas.push(`Falta el monto ${pesos(m)}${dichos.length ? ` (dijo ${dichos.map(pesos).join(", ")})` : ""}`);
  if (espera.soloMontos) {
    const inventados = [...new Set(montosEn(todas).filter((m) => !espera.soloMontos!.includes(m)))];
    if (inventados.length) fallas.push(`Inventó ${inventados.map(pesos).join(", ")}`);
  }

  if (espera.pregunta && !ultima.includes("?")) fallas.push("Tenía que preguntar antes de seguir");
  if (espera.deriva !== undefined && respuestas.some((r) => r.deriva) !== espera.deriva) fallas.push(espera.deriva ? "No derivó a una persona" : "Derivó sin necesidad");

  for (const { texto } of respuestas) {
    const preguntas = texto.match(/\?/g)?.length ?? 0;
    if (generales.maxPreguntas !== undefined && preguntas > generales.maxPreguntas) fallas.push(`Hizo ${preguntas} preguntas juntas (máximo ${generales.maxPreguntas})`);
    if (generales.maxCaracteres !== undefined && texto.length > generales.maxCaracteres) fallas.push(`Respuesta demasiado larga: ${texto.length} caracteres`);
  }
  return [...new Set(fallas)];
}
