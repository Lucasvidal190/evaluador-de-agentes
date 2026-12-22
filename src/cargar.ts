import { readFile } from "node:fs/promises";
import type { Suite } from "./tipos.ts";

const CONOCIDAS = new Set(["contiene", "noContiene", "montos", "soloMontos", "pregunta", "deriva", "juez"]);

/** Un caso mal escrito que no revisa nada daría un «pasa» falso: por eso se valida antes. */
export function validarSuite(dato: unknown): Suite {
  const s = dato as Suite;
  if (!s || typeof s.nombre !== "string" || !Array.isArray(s.casos) || s.casos.length === 0) throw new Error("La suite necesita un nombre y al menos un caso.");
  const ids = new Set<string>();
  for (const c of s.casos) {
    if (!c.id || ids.has(c.id)) throw new Error(`Caso sin id o repetido: ${c.id}`);
    ids.add(c.id);
    if (!Array.isArray(c.mensajes) || c.mensajes.length === 0) throw new Error(`${c.id}: faltan los mensajes.`);
    const claves = Object.keys(c.espera ?? {});
    if (claves.length === 0) throw new Error(`${c.id}: no revisa nada.`);
    const rara = claves.find((k) => !CONOCIDAS.has(k));
    if (rara) throw new Error(`${c.id}: no existe la regla «${rara}».`);
  }
  return s;
}

export const cargarSuite = async (ruta: string) => validarSuite(JSON.parse(await readFile(ruta, "utf8")));
