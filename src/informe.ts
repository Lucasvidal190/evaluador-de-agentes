import { aprobados } from "./evaluar.ts";
import type { Informe } from "./tipos.ts";

const e = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function informeHtml(informes: Informe[]): string {
  const secciones = informes
    .map((i) => {
      const ok = aprobados(i);
      const casos = i.resultados
        .map((r) => {
          const bien = r.fallas.length === 0;
          const charla = r.charla.map((t) => `<p class="${t.rol}"><b>${t.rol === "cliente" ? "Cliente" : "Agente"}</b>${e(t.texto)}</p>`).join("");
          return `<details${bien ? "" : " open"}><summary><span class="${bien ? "bien" : "mal"}">${bien ? "Pasa" : "Falla"}</span><span>${e(r.caso.que)}</span></summary>${bien ? "" : `<ul>${r.fallas.map((f) => `<li>${e(f)}</li>`).join("")}</ul>`}<div class="charla">${charla}</div></details>`;
        })
        .join("");
      return `<section><h2>${e(i.agente)}</h2><p class="nota"><strong>${ok} de ${i.resultados.length}</strong> casos pasan</p>${casos}</section>`;
    })
    .join("");
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Informe de evaluación</title>
<style>
:root{color-scheme:dark;--tinta:#e8f1f6;--suave:#8da1ae;--linea:#1f282f;--bien:#7fd6a6;--mal:#ff9b8c}
*{box-sizing:border-box}body{margin:0;background:#06090c;color:var(--tinta);font:15px/1.5 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:1160px;margin:0 auto;padding:32px 20px}h1{margin:0;font-size:26px;letter-spacing:-.02em}.sub{margin:4px 0 24px;color:var(--suave)}
.grilla{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:20px;align-items:start}
section{background:#0a1015;border:1px solid var(--linea);border-radius:14px;padding:20px}h2{margin:0;font-size:18px}.nota{margin:2px 0 14px;color:var(--suave)}.nota strong{color:var(--tinta)}
details{border-top:1px solid var(--linea);padding:10px 0}summary{cursor:pointer;display:flex;gap:10px;align-items:baseline}summary::-webkit-details-marker{display:none}
.bien,.mal{flex:none;width:44px;font-size:13px;font-weight:650}.bien{color:var(--bien)}.mal{color:var(--mal)}
ul{margin:6px 0 0 54px;padding:0;list-style:none;color:var(--mal);font-size:14px}.charla{margin:8px 0 2px 54px;font-size:14px}.charla p{margin:0 0 6px;white-space:pre-line}.charla b{display:block;font-size:12px;color:var(--suave)}
</style></head><body><main><h1>${e(informes[0]?.suite ?? "Evaluación")}</h1><p class="sub">Empresa y conversaciones inventadas. ${e((informes[0]?.fecha ?? "").slice(0, 10))}</p><div class="grilla">${secciones}</div></main></body></html>`;
}
