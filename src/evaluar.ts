import { revisar } from "./reglas.ts";
import type { Agente, Caso, Informe, RespuestaAgente, Resultado, Suite, Turno } from "./tipos.ts";

export type Juez = (caso: Caso, charla: Turno[]) => Promise<string | null>;

async function correrCaso(caso: Caso, agente: Agente, suite: Suite, juez?: Juez): Promise<Resultado> {
  const charla: Turno[] = [];
  const respuestas: RespuestaAgente[] = [];
  const inicio = performance.now();
  try {
    const conversar = agente.abrir();
    for (const mensaje of caso.mensajes) {
      const r = await conversar(mensaje, [...charla]);
      charla.push({ rol: "cliente", texto: mensaje }, { rol: "agente", texto: r.texto });
      respuestas.push(r);
    }
  } catch (error) {
    return { caso, charla, ms: Math.round(performance.now() - inicio), fallas: [`El agente dio un error: ${error instanceof Error ? error.message : String(error)}`] };
  }
  const ms = Math.round(performance.now() - inicio);
  const fallas = revisar(caso, respuestas, suite.reglasGenerales);
  if (juez && caso.espera.juez) {
    // Si el juez falla, el caso no se da por bueno.
    const motivo = await juez(caso, charla).catch((e: unknown) => `El juez no pudo evaluar: ${e instanceof Error ? e.message : String(e)}`);
    if (motivo) fallas.push(motivo);
  }
  return { caso, charla, fallas, ms };
}

/** Corre los casos de a `enParalelo` y devuelve los resultados en el orden de la suite. */
export async function evaluar(suite: Suite, agente: Agente, opciones: { juez?: Juez; enParalelo?: number } = {}): Promise<Informe> {
  const resultados = new Array<Resultado>(suite.casos.length);
  let siguiente = 0;
  const trabajar = async () => {
    while (siguiente < suite.casos.length) {
      const i = siguiente++;
      resultados[i] = await correrCaso(suite.casos[i]!, agente, suite, opciones.juez);
    }
  };
  await Promise.all(Array.from({ length: Math.min(opciones.enParalelo ?? 4, suite.casos.length) }, trabajar));
  return { suite: suite.nombre, agente: agente.nombre, fecha: new Date().toISOString(), resultados };
}

export const aprobados = (i: Informe) => i.resultados.filter((r) => r.fallas.length === 0).length;
