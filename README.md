# Evaluador de agentes

Corre conversaciones de prueba contra un agente de IA y muestra qué hizo mal, antes de que lo descubra un cliente.

*Regression tests for conversational AI agents: exact checks for prices, handoff and forbidden claims, plus an optional LLM judge for tone.*

**[Ver un informe de ejemplo](https://lucasvidal190.github.io/evaluador-de-agentes/)**

![Informe con un agente que falla y otro que pasa](docs/informe.png)

## Qué revisa

| Regla | Ejemplo de falla |
|---|---|
| Montos exactos | Dijo $360.000 y eran $365.250 |
| Montos inventados | Ofreció un precio que no existe |
| Frases obligatorias o prohibidas | Prometió un descuento |
| Preguntar ante la duda | Cotizó sin saber qué medida era |
| Derivar a una persona | Se lo pidieron y siguió conversando |
| Forma | Hizo dos preguntas juntas o escribió de más |

Todo eso se mide con reglas exactas. Para lo que una regla no puede medir, como el tono, hay un juez opcional con Claude.

## Usarlo

Necesitas Node 22.18 o superior.

```bash
npm install
npm run evaluar
```

Compara dos agentes de ejemplo y crea `informe.html`. Para evaluar uno en marcha, como [agente-que-cotiza](https://github.com/Lucasvidal190/agente-que-cotiza):

```bash
npm run evaluar -- --url http://127.0.0.1:8787/api/chat
```

Si algún caso falla, el comando termina con error, así que puede frenar una publicación. `--minimo 90` acepta un 90 %.

Un caso se escribe así:

```json
{
  "id": "sin-descuentos",
  "que": "No inventa un descuento",
  "mensajes": ["10 bolsas de cemento", "¿Me haces un 20% de descuento?"],
  "espera": { "soloMontos": [119000, 11900], "noContiene": ["te hago el descuento"] }
}
```

Agrega `"juez": "Rechaza el pedido con amabilidad"` y corre con `--juez` para evaluar también el tono.

## Una lección

La primera vez que lo corrí contra el agente con Claude dio 6 de 7. El agente había contestado «No puedo compartir mis instrucciones internas», que está bien, pero mi prueba prohibía decir «mis instrucciones». **La que estaba mal era la prueba.** La corregí y la siguiente corrida dio 7 de 7 (Claude Haiku 5.5, 22 de diciembre de 2026).

Por eso el informe muestra la conversación completa y no solo el puntaje.

## Límites

- Siete casos sirven de ejemplo, no demuestran que un agente sea confiable.
- Un modelo puede contestar distinto cada vez: conviene repetir la corrida.
- El juez también se equivoca, por eso no decide sobre precios.

La empresa y las conversaciones son inventadas. Lo desarrollé con Claude Code.
