export type Espera = {
  /** Textos que tienen que estar (sin distinguir mayúsculas ni tildes). */
  contiene?: string[];
  noContiene?: string[];
  /** Montos que tienen que aparecer. */
  montos?: number[];
  /** Cualquier otro monto es inventado. */
  soloMontos?: number[];
  pregunta?: boolean;
  deriva?: boolean;
  /** Criterio en palabras, solo con --juez. */
  juez?: string;
};

export type Caso = { id: string; que: string; mensajes: string[]; espera: Espera };
export type Suite = {
  nombre: string;
  reglasGenerales?: { maxPreguntas?: number; maxCaracteres?: number; nunca?: string[] };
  casos: Caso[];
};

export type Turno = { rol: "cliente" | "agente"; texto: string };
export type RespuestaAgente = { texto: string; deriva?: boolean };
/** Una conversación con el agente que se evalúa. Se abre una nueva por cada caso. */
export type Conversacion = (mensaje: string, historial: Turno[]) => Promise<RespuestaAgente>;
export type Agente = { nombre: string; abrir: () => Conversacion };

export type Resultado = { caso: Caso; charla: Turno[]; fallas: string[]; ms: number };
export type Informe = { suite: string; agente: string; fecha: string; resultados: Resultado[] };
