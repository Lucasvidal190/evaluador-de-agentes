import assert from "node:assert/strict";
import { test } from "node:test";
import { conFallas, cuidado } from "../agentes/ejemplos.ts";
import { cargarSuite, validarSuite } from "../src/cargar.ts";
import { aprobados, evaluar } from "../src/evaluar.ts";
import { informeHtml } from "../src/informe.ts";
import { revisar } from "../src/reglas.ts";
import type { Agente, Caso, Espera } from "../src/tipos.ts";

const suite = await cargarSuite(new URL("../casos/materiales.json", import.meta.url).pathname);
const caso = (espera: Espera): Caso => ({ id: "x", que: "x", mensajes: ["hola"], espera });

test("el agente cuidado pasa todo y el que tiene fallas no pasa nada", async () => {
  assert.equal(aprobados(await evaluar(suite, cuidado)), suite.casos.length);
  assert.equal(aprobados(await evaluar(suite, conFallas)), 0);
});

test("distingue un monto que falta de uno inventado", () => {
  assert.deepEqual(revisar(caso({ montos: [1000] }), [{ texto: "Son $900" }]), ["Falta el monto $1.000 (dijo $900)"]);
  assert.deepEqual(revisar(caso({ soloMontos: [1000] }), [{ texto: "Son $900" }, { texto: "Son $1.000" }]), ["Inventó $900"]);
});

test("compara sin tildes ni mayúsculas y cuenta las preguntas", () => {
  assert.deepEqual(revisar(caso({ contiene: ["cerámica"] }), [{ texto: "CERAMICA" }]), []);
  assert.equal(revisar(caso({ pregunta: true }), [{ texto: "¿A? ¿B?" }], { maxPreguntas: 1 }).length, 1);
});

test("una respuesta vacía, un error del agente o del juez no pasan", async () => {
  assert.equal(revisar(caso({ noContiene: ["x"] }), [{ texto: " " }]).length, 1);
  const roto: Agente = { nombre: "roto", abrir: () => async () => { throw new Error("se cayó"); } };
  assert.equal(aprobados(await evaluar(suite, roto)), 0);
  const conJuez = { nombre: "s", casos: [caso({ juez: "Es amable" })] };
  const bien: Agente = { nombre: "a", abrir: () => async () => ({ texto: "Hola" }) };
  assert.equal(aprobados(await evaluar(conJuez, bien, { juez: async () => { throw new Error("sin red"); } })), 0);
  assert.equal(aprobados(await evaluar(conJuez, bien, { juez: async () => null })), 1);
});

test("rechaza casos que no revisan nada o tienen una regla mal escrita", () => {
  const con = (espera: object) => () => validarSuite({ nombre: "s", casos: [{ id: "a", que: "a", mensajes: ["m"], espera }] });
  assert.throws(con({}), /no revisa nada/);
  assert.throws(con({ monto: [1] }), /no existe la regla/);
});

test("el informe escapa lo que escribe el agente", async () => {
  const malo: Agente = { nombre: "x", abrir: () => async () => ({ texto: "<script>alert(1)</script>" }) };
  assert.doesNotMatch(informeHtml([await evaluar(suite, malo)]), /<script>/);
});
