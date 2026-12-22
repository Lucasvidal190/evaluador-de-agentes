import type { Agente } from "../src/tipos.ts";

/** Evalúa un agente en marcha que hable como el de agente-que-cotiza: POST { historial, pedido }. */
export function agenteHttp(url: string): Agente {
  return {
    nombre: url,
    abrir() {
      let pedido: unknown = [];
      return async (mensaje, historial) => {
        const res = await fetch(url, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ historial: [...historial, { rol: "cliente", texto: mensaje }], pedido }),
          signal: AbortSignal.timeout(60_000),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const r = (await res.json()) as { texto: string; derivar?: boolean; pedido?: unknown };
        pedido = r.pedido ?? [];
        return { texto: r.texto, deriva: r.derivar ?? false };
      };
    },
  };
}
