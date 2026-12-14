import {
  FILES,
  parseSource,
  type Sources,
  type Schedule,
  type Drivers,
} from "./engine";
import { initialDecisions, type Decision, type Answer } from "./decisions";

export type FollowUp = {
  id: string;
  name: string;
  formula: string;
  baseline: string;
  goal: string;
  owner: string;
  deadline: string;
  source: string;
  action: string;
};
export type AiEntry = {
  tool: string;
  objective: string;
  prompt: string;
  proposal: string;
  check: string;
  decision: string;
  evidence: string;
  author: string;
};
export type Execution = {
  date: string;
  hours: string;
  accepted: boolean;
  notes: string;
};
export type OtDetail = {
  ot: string;
  modeId: string;
  scope: string;
  steps: string;
  owner: string;
  materials: string;
  permits: string;
  acceptance: string;
};
export type Project = {
  version: 1;
  sources: Sources;
  withLot: boolean;
  decisions: Decision[];
  schedule: Schedule;
  drivers: Record<string, Drivers>;
  references: Record<string, string>;
  followUp: FollowUp[];
  ai: AiEntry[];
  execution: Record<string, Execution>;
  ot: OtDetail;
};
export const blankAi = (): AiEntry => ({
  tool: "",
  objective: "",
  prompt: "",
  proposal: "",
  check: "",
  decision: "",
  evidence: "",
  author: "",
});
export const initialProject = (): Project => ({
  version: 1,
  sources: {},
  withLot: false,
  decisions: initialDecisions(),
  schedule: {},
  drivers: {},
  references: {},
  execution: {},
  ai: [blankAi()],
  ot: {
    ot: "TF-01",
    modeId: "M-01",
    scope:
      "Inspección diagnóstica de succión y verificación de cavitación del piloto.",
    steps:
      "1. Confirmar ventana, permisos y condición segura.\n2. Revisar succión, restricciones y condiciones de caudal.\n3. Registrar mediciones comparables y observaciones.\n4. Emitir diagnóstico, coordinar retorno y elevar propuesta a ingeniería.",
    owner: "Supervisor de mantenimiento y personal mecánico competente.",
    materials:
      "Según preparación confirmada de TF-01; verificar instrumentos y elementos necesarios antes de liberar el trabajo.",
    permits:
      "Según autorización y procedimiento de planta. La preparación declarada no sustituye la verificación en terreno.",
    acceptance:
      "Mediciones identificadas, evidencias de condición y diagnóstico con responsable. No declarar una corrección no ejecutada.",
  },
  followUp: [
    {
      id: "I-01",
      name: "Recurrencia de cavitación del piloto",
      formula:
        "1.000 × eventos confirmados del equipo-modo / horas de marcha del mismo período",
      baseline:
        "Calcular desde CSV 02 y 03: mismo equipo y modo, ocurrencia 2025.",
      goal: "Propuesta: reducir frecuencia según rf del tratamiento, manteniendo la exposición comparable.",
      owner: "Supervisor de confiabilidad",
      deadline:
        "Revisión mensual; evaluar tras exposición suficiente y comparable.",
      source: "Fallas confirmadas 03 y parte de operación 02.",
      action:
        "Investigar causa y revisar eficacia del tratamiento si la tasa no mejora.",
    },
    {
      id: "I-02",
      name: "Cumplimiento con aceptación de las tareas",
      formula:
        "Tareas del programa terminadas con aceptación / tareas programadas en la misma ventana",
      baseline:
        "Sin registros de ejecución. Levantar desde cierre y aceptación de OT.",
      goal: "Proponer una meta sustentada por el equipo.",
      owner: "Planificador y supervisor",
      deadline: "Al cierre de la semana programada.",
      source: "Programa, fecha de ejecución y evidencia de aceptación.",
      action: "Resolver restricciones y revisar causas de incumplimiento.",
    },
  ],
});

function object(x: unknown): x is Record<string, unknown> {
  return !!x && typeof x === "object" && !Array.isArray(x);
}
function requireValue(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(`Proyecto inválido: ${message}`);
}
function strings<T extends object>(input: unknown, template: T): T {
  requireValue(object(input), "se esperaba un objeto de campos.");
  const result = { ...template } as Record<string, unknown>;
  for (const k of Object.keys(template)) {
    requireValue(typeof input[k] === "string", `el campo ${k} debe ser texto.`);
    result[k] = input[k];
  }
  return result as T;
}
export function importProject(text: string): Project {
  const x: unknown = JSON.parse(text);
  requireValue(object(x) && x.version === 1, "versión no compatible.");
  requireValue(object(x.sources), "fuentes ausentes.");
  const sources: Sources = {};
  for (const [k, f] of Object.entries(x.sources)) {
    requireValue(
      FILES.some((t) => t.key === k) &&
        object(f) &&
        typeof f.name === "string" &&
        typeof f.text === "string",
      "fuente no válida.",
    );
    sources[k] = { name: f.name, text: f.text };
    parseSource(k, sources[k]);
  }
  requireValue(
    Array.isArray(x.decisions) && x.decisions.length >= 2,
    "se requieren al menos dos modos FMECA.",
  );
  const template = initialDecisions()[0],
    answers: Answer[] = ["yes", "no", "pending"];
  const decisions = x.decisions.map((d) => {
    requireValue(object(d), "decisión no válida.");
    const result = { ...template };
    for (const k of Object.keys(template) as (keyof Decision)[]) {
      if (k === "answers") continue;
      requireValue(typeof d[k] === "string", `decisión: ${k} debe ser texto.`);
      (result as unknown as Record<string, unknown>)[k] = d[k];
    }
    requireValue(
      ["evident", "safety", "environment", "operational"].every((k) =>
        answers.includes(d[k] as Answer),
      ),
      "respuesta de clasificación no válida.",
    );
    requireValue(
      Array.isArray(d.answers) &&
        d.answers.length >= 3 &&
        d.answers.every((v) => answers.includes(v)),
      "respuestas de tarea no válidas.",
    );
    result.answers = d.answers.slice(0, 5) as Answer[];
    return result;
  });
  requireValue(
    new Set(decisions.map((d) => d.id)).size === decisions.length &&
      decisions.every((d) => d.id.trim()),
    "ID de modo vacío o duplicado.",
  );
  requireValue(
    object(x.schedule) &&
      object(x.drivers) &&
      object(x.references) &&
      object(x.execution),
    "estado de planificación o referencias no válido.",
  );
  const schedule: Schedule = {};
  for (const [id, s] of Object.entries(x.schedule)) {
    requireValue(
      object(s) &&
        typeof s.selected === "boolean" &&
        ["date", "start", "reason"].every((k) => typeof s[k] === "string"),
      "programa no válido.",
    );
    schedule[id] = {
      selected: s.selected,
      date: s.date as string,
      start: s.start as string,
      reason: s.reason as string,
    };
  }
  const drivers: Record<string, Drivers> = {};
  for (const [id, d] of Object.entries(x.drivers)) {
    requireValue(
      object(d) &&
        ["rf", "rd", "s", "margin", "cost"].every(
          (k) =>
            d[k] === null ||
            (typeof d[k] === "number" && Number.isFinite(d[k])),
        ),
      "supuesto económico no válido.",
    );
    drivers[id] = {
      rf: d.rf as number | null,
      rd: d.rd as number | null,
      s: d.s as number | null,
      margin: d.margin as number | null,
      cost: d.cost as number | null,
    };
  }
  requireValue(
    Object.values(x.references).every((v) => typeof v === "string"),
    "referencia Excel no válida.",
  );
  const defaults = initialProject();
  requireValue(
    Array.isArray(x.followUp) && x.followUp.length >= 2 && Array.isArray(x.ai),
    "seguimiento o registro de IA no válido.",
  );
  const execution: Record<string, Execution> = {};
  for (const [id, e] of Object.entries(x.execution)) {
    requireValue(
      object(e) &&
        typeof e.date === "string" &&
        typeof e.hours === "string" &&
        typeof e.accepted === "boolean" &&
        typeof e.notes === "string",
      "registro de ejecución no válido.",
    );
    execution[id] = {
      date: e.date,
      hours: e.hours,
      accepted: e.accepted,
      notes: e.notes,
    };
  }
  requireValue(typeof x.withLot === "boolean", "estado de lote no válido.");
  return {
    ...defaults,
    sources,
    decisions,
    schedule,
    drivers,
    references: x.references as Record<string, string>,
    withLot: x.withLot,
    followUp: x.followUp.map((v) => strings(v, defaults.followUp[0])),
    ai: x.ai.map((v) => strings(v, blankAi())),
    execution,
    ot: strings(x.ot, defaults.ot),
  };
}
