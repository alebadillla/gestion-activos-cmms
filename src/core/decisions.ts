export type Answer = "yes" | "no" | "pending";
export type Decision = {
  id: string;
  equipment: string;
  mode: string;
  functionText: string;
  functionalFailure: string;
  effect: string;
  controls: string;
  evidence: string;
  evident: Answer;
  safety: Answer;
  environment: Answer;
  operational: Answer;
  answers: Answer[];
  justification: string;
  action: string;
  interval: string;
  owner: string;
  acceptance: string;
  validation: string;
  pf: string;
  response: string;
  pilotInterval: string;
};
export type Branch = "H" | "S/E" | "O" | "N" | "Pendiente";
export function branch(d: Decision): Branch {
  if (d.evident === "pending") return "Pendiente";
  if (d.evident === "no") return "H";
  if (d.safety === "pending") return "Pendiente";
  if (d.safety === "yes") return "S/E";
  if (d.environment === "pending") return "Pendiente";
  if (d.environment === "yes") return "S/E";
  if (d.operational === "pending") return "Pendiente";
  return d.operational === "yes" ? "O" : "N";
}
export function questions(b: Branch) {
  const prefix = b === "S/E" ? "S" : b;
  const q = [
    {
      code: `${prefix}1`,
      label: "¿Tarea a condición técnicamente factible y eficaz?",
      yes: "Tarea a condición",
    },
    {
      code: `${prefix}2`,
      label: "¿Reacondicionar a intervalo es viable y se justifica?",
      yes: "Reacondicionamiento cíclico",
    },
    {
      code: `${prefix}3`,
      label: "¿Sustituir a intervalo es viable y se justifica?",
      yes: "Sustitución cíclica",
    },
  ];
  if (b === "H")
    q.push(
      {
        code: "H4",
        label: "¿Prueba periódica de la función oculta factible y eficaz?",
        yes: "Búsqueda de fallas",
      },
      {
        code: "H5",
        label: "¿La falla múltiple afecta seguridad o ambiente?",
        yes: "Rediseño obligatorio",
      },
    );
  if (b === "S/E")
    q.push({
      code: "S4",
      label: "¿Una combinación de tareas controla el riesgo?",
      yes: "Combinar tareas",
    });
  return b === "Pendiente" ? [] : q;
}
export function rcm(d: Decision) {
  const b = branch(d),
    trace: string[] = [];
  trace.push(
    `H=${d.evident === "yes" ? "Sí" : d.evident === "no" ? "No" : "Pendiente"}`,
  );
  if (d.evident === "yes") {
    trace.push(
      `S=${d.safety === "yes" ? "Sí" : d.safety === "no" ? "No" : "Pendiente"}`,
    );
    if (d.safety === "no")
      trace.push(
        `E=${d.environment === "yes" ? "Sí" : d.environment === "no" ? "No" : "Pendiente"}`,
      );
    if (d.safety === "no" && d.environment === "no")
      trace.push(
        `O=${d.operational === "yes" ? "Sí" : d.operational === "no" ? "No" : "Pendiente"}`,
      );
  }
  if (b === "Pendiente")
    return {
      branch: b,
      trace,
      result: "Clasificación pendiente",
      complete: false,
      visible: 0,
    };
  const qs = questions(b);
  for (let i = 0; i < qs.length; i++) {
    const a = d.answers[i] ?? "pending";
    trace.push(
      `${qs[i].code}=${a === "yes" ? "Sí" : a === "no" ? "No" : "Pendiente"}`,
    );
    if (a === "pending")
      return {
        branch: b,
        trace,
        result: "Selección de tarea pendiente",
        complete: false,
        visible: i + 1,
      };
    if (a === "yes")
      return {
        branch: b,
        trace,
        result: qs[i].yes,
        complete: true,
        visible: i + 1,
      };
  }
  return {
    branch: b,
    trace,
    result:
      b === "S/E"
        ? "Rediseño obligatorio"
        : b === "H"
          ? "Sin tarea programada"
          : "Sin tarea proactiva programada",
    complete: true,
    visible: qs.length,
  };
}
export function pfStatus(d: Decision) {
  if (rcm(d).result !== "Tarea a condición")
    return "No aplica a la política seleccionada.";
  const vals = [d.pf, d.response, d.pilotInterval];
  if (
    vals.some((s) => !s.trim() || !Number.isFinite(Number(s)) || Number(s) <= 0)
  )
    return "Faltan P-F, respuesta o intervalo válidos. La tarea requiere validación.";
  return Number(d.response) + Number(d.pilotInterval) <= Number(d.pf)
    ? "Intervalo y respuesta caben en el P-F supuesto. Detectabilidad y eficacia por validar."
    : "Intervalo más respuesta supera el P-F supuesto. Revisar tarea.";
}
export const initialDecisions = (): Decision[] => [
  {
    id: "M-01",
    equipment: "U-600-P-009",
    mode: "Cavitación",
    functionText:
      "Impulsar solución de lavado al circuito de recirculación: 85 m³/h a 4,0-4,5 bar, según maestro.",
    functionalFailure:
      "No mantener el caudal y presión requeridos en la condición de operación del escenario.",
    effect:
      "La cavitación produce pérdida de desempeño de la bomba y reduce la capacidad de lavado. Bajo S00 se supone una afectación operacional contenida; validar seguridad y ambiente con ingeniería.",
    controls:
      "El historial acredita avisos y detención; no acredita un precursor con margen P-F.",
    evidence:
      "Maestro 01, historial 00 y FMECA del caso. S00 es un supuesto de contexto, no una medición.",
    evident: "yes",
    safety: "no",
    environment: "no",
    operational: "yes",
    answers: ["no", "no", "no", "pending", "pending"],
    justification:
      "Sin P-F demostrado ni relación de falla con edad o uso. No se acredita una tarea proactiva periódica. La inspección TF-01 es diagnóstica y apoya una evaluación de ingeniería.",
    action:
      "Ejecutar diagnóstico TF-01 de succión, restricciones y régimen; llevar el resultado a revisión de ingeniería y evaluar cambios.",
    interval:
      "Ventana TF-01 del caso; nueva revisión según diagnóstico. No es una rutina preventiva validada.",
    owner: "Supervisor de mantenimiento e ingeniería de confiabilidad.",
    acceptance:
      "Registrar presión y caudal comparables, condición de succión y conclusión técnica con evidencia.",
    validation:
      "Solución didáctica. Validar contexto S00 y efecto antes de una aplicación real.",
    pf: "",
    response: "",
    pilotInterval: "",
  },
  {
    id: "M-02",
    equipment: "U-600-P-009",
    mode: "Temperatura rodamiento alta",
    functionText:
      "Mantener el apoyo y giro de la bomba para cumplir el caudal y presión del maestro.",
    functionalFailure:
      "No sostener la función de apoyo y giro en condiciones aceptables.",
    effect:
      "El aumento de temperatura puede preceder la degradación del apoyo y una pérdida funcional. Su detectabilidad y margen no están medidos en los adjuntos. S00 adopta consecuencia operacional contenida.",
    controls:
      "Propuesta de tendencia de temperatura y vibración; obtener límites del fabricante y confirmar condiciones de medición.",
    evidence:
      "Historial y contexto del maestro. S01: P-F=48 h; S02: respuesta=8 h; S03: intervalo piloto=8 h. Son hipótesis didácticas.",
    evident: "yes",
    safety: "no",
    environment: "no",
    operational: "yes",
    answers: ["yes", "pending", "pending", "pending", "pending"],
    justification:
      "O1=Sí de forma provisional bajo S01-S03. La tarea solo será válida después de comprobar señal, detectabilidad, límites y margen para actuar.",
    action:
      "Levantar temperatura y vibración en condición comparable, revisar lubricación y validar tendencia antes de comprometer una rutina.",
    interval:
      "Piloto propuesto cada 8 h y ante desvío. No es periodicidad acreditada por el CMMS.",
    owner: "Especialista en condición e instrumentación.",
    acceptance:
      "Serie con punto, carga, fecha, instrumento y valor; límite y criterio definidos por fabricante e ingeniería.",
    validation:
      "Provisional: validar S00-S03 antes de aplicar. La primera medición propuesta no se agregó a la cartera comprometida.",
    pf: "48",
    response: "8",
    pilotInterval: "8",
  },
];
