import { writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { conFallas, cuidado } from "../agentes/ejemplos.ts";
import { agenteHttp } from "../agentes/http.ts";
import { cargarSuite } from "./cargar.ts";
import { aprobados, evaluar } from "./evaluar.ts";
import { informeHtml } from "./informe.ts";
import { crearJuez } from "./juez.ts";

const { values } = parseArgs({
  options: {
    casos: { type: "string", default: "casos/materiales.json" },
    url: { type: "string" },
    ejemplo: { type: "string" },
    juez: { type: "boolean", default: false },
    minimo: { type: "string", default: "100" },
    informe: { type: "string", default: "informe.html" },
  },
});

const ejemplos = { cuidado, "con-fallas": conFallas };
const elegido = values.ejemplo ? ejemplos[values.ejemplo as keyof typeof ejemplos] : null;
if (values.ejemplo && !elegido) throw new Error(`Los ejemplos son: ${Object.keys(ejemplos).join(", ")}`);
const minimo = Number(values.minimo);
if (!(minimo >= 0 && minimo <= 100)) throw new Error("--minimo va de 0 a 100");
const clave = process.env.ANTHROPIC_API_KEY?.trim();
if (values.juez && !clave) throw new Error("--juez necesita ANTHROPIC_API_KEY");

const suite = await cargarSuite(values.casos);
const juez = values.juez ? crearJuez(clave!, process.env.MODELO || "claude-haiku-5-5") : undefined;
const agentes = values.url ? [agenteHttp(values.url)] : elegido ? [elegido] : [conFallas, cuidado];

const informes = [];
for (const agente of agentes) {
  const informe = await evaluar(suite, agente, { juez });
  informes.push(informe);
  console.log(`\n${agente.nombre}: ${aprobados(informe)} de ${suite.casos.length}`);
  for (const r of informe.resultados) {
    console.log(`  ${r.fallas.length ? "✗" : "✓"} ${r.caso.que}`);
    for (const f of r.fallas) console.log(`      ${f}`);
  }
}
await writeFile(values.informe, informeHtml(informes));
console.log(`\nInforme: ${values.informe}`);

// La comparación de los dos ejemplos es una muestra. Con un agente elegido, el
// resultado decide si el cambio se publica.
if (agentes.length === 1 && (aprobados(informes[0]!) / suite.casos.length) * 100 < minimo) process.exitCode = 1;
