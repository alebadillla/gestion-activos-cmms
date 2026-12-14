import {
  modeStats,
  pareto,
  pilotIndicators,
  backlog,
  treatmentCases,
  type Analysis,
  type Sources,
} from "./engine";
import { rcm, type Decision } from "./decisions";

// Valores independientes del motor, contrastados con el Excel docente del caso.
// No alimentan indicadores ni gráficos. Solo son referencias de comprobación.
export type Reference = {
  id: string;
  label: string;
  unit: string;
  population: string;
  expected: number | string;
  actual: number | string;
  tolerance: number;
};
export function references(
  a: Analysis,
  sources: Sources,
  lot: boolean,
  decisions: Decision[],
): Reference[] {
  const stats = modeStats(a.cohort),
    pilots = pilotIndicators(a, sources),
    pump = pilots.find((x) => x.equipment === "U-600-P-009"),
    back = backlog(a, sources),
    cases = treatmentCases(a);
  const row = (
    id: string,
    label: string,
    unit: string,
    population: string,
    expected: number | string,
    actual: number | string,
    tolerance = 0,
  ): Reference => ({
    id,
    label,
    unit,
    population,
    expected,
    actual,
    tolerance,
  });
  const result = [
    row(
      "raw",
      "Filas recibidas",
      "filas",
      "Historial original y lote si está activo",
      lot ? 1591 : 1587,
      a.original.length,
    ),
    row(
      "dup",
      "Duplicados exactos",
      "filas",
      "Misma carga",
      lot ? 1 : 0,
      a.duplicates.length,
    ),
    row(
      "excluded",
      "Exclusiones cronológicas",
      "filas",
      "Fin anterior a inicio",
      106,
      a.excluded.length,
    ),
    row(
      "treated",
      "Filas tratadas",
      "filas",
      "Sin duplicados ni cronologías invertidas",
      lot ? 1484 : 1481,
      a.treated.length,
    ),
    row(
      "N",
      "Avisos cerrados",
      "avisos",
      "Correctivos no planificados creados 2025 y cerrados al corte",
      lot ? 328 : 327,
      a.metrics.count,
    ),
    row(
      "D",
      "Detención de cohorte",
      "h",
      "Misma cohorte",
      lot ? 2586.5 : 2580.5,
      a.metrics.downtime,
      1e-6,
    ),
    row(
      "C",
      "Costo de cohorte",
      "CLP",
      "Misma cohorte",
      lot ? 513150484 : 511950484,
      a.metrics.cost,
      0,
    ),
    row("Q", "Modos", "modos", "Misma cohorte", 42, a.metrics.modes),
    row(
      "pending",
      "Pendientes",
      "avisos",
      "Candidatos correctivos 2025 sin cierre elegible",
      lot ? 56 : 55,
      a.pending.length,
    ),
    row(
      "cutN",
      "Corte N/Q",
      "avisos/modo",
      "Todas las familias",
      lot ? 328 / 42 : 327 / 42,
      stats.cutN,
      1e-6,
    ),
    row(
      "cutD",
      "Corte D/N",
      "h/aviso",
      "Todas las familias",
      lot ? 2586.5 / 328 : 2580.5 / 327,
      stats.cutD,
      1e-6,
    ),
    row(
      "firstN",
      "Líder de frecuencia",
      "modo",
      "Todas las familias",
      "Temperatura rodamiento alta",
      pareto(stats.modes, "count")[0]?.name ?? "",
    ),
    row(
      "firstD",
      "Líder de detención",
      "modo",
      "Todas las familias",
      "Vibración alta",
      pareto(stats.modes, "downtime")[0]?.name ?? "",
    ),
    row(
      "firstC",
      "Líder de costo",
      "modo",
      "Todas las familias",
      "Temperatura rodamiento alta",
      pareto(stats.modes, "cost")[0]?.name ?? "",
    ),
    row(
      "pilotRate",
      "Tasa de fallas piloto",
      "fallas/1.000 h",
      "U-600-P-009; CSV 02 y 03",
      (13 / 5505.5) * 1000,
      pump?.rate ?? NaN,
      1e-6,
    ),
    row(
      "pilotMTBF",
      "MTBF piloto",
      "h",
      "U-600-P-009; CSV 02 y 03",
      423.5,
      pump?.mtbf ?? NaN,
      1e-6,
    ),
    row(
      "pilotAvailability",
      "Disponibilidad piloto",
      "fracción",
      "U-600-P-009; CSV 02",
      1 - 180.5 / 5840,
      pump?.availability ?? NaN,
      1e-6,
    ),
  ];
  for (const [s, value] of [
    ["Mecánica", 26 / 60],
    ["Eléctrica", 7 / 30],
    ["Instrumentación", 7 / 30],
  ] as const)
    result.push(
      row(
        "back-" + s,
        "Backlog listo " + s,
        "semanas",
        "Cartera 04 / capacidad 05",
        value,
        back.find((b) => b.specialty === s)?.readyWeeks ?? NaN,
        1e-6,
      ),
    );
  result.push(
    row(
      "benefit",
      "Beneficio neto del tratamiento",
      "CLP/año",
      "U-600-P-009 / Cavitación; supuestos originales",
      2221466.1,
      cases.find((c) => c.equipment === "U-600-P-009")?.benefit ?? NaN,
      0.01,
    ),
  );
  result.push(
    row(
      "rcm1",
      "Salida RCM M-01",
      "política",
      "Contexto didáctico S00",
      "Sin tarea proactiva programada",
      decisions[0] ? rcm(decisions[0]).result : "",
    ),
  );
  result.push(
    row(
      "rcm2",
      "Salida RCM M-02",
      "política",
      "Contexto y supuestos S00-S03",
      "Tarea a condición",
      decisions[1] ? rcm(decisions[1]).result : "",
    ),
  );
  result.push(
    row(
      "route1",
      "Ruta RCM M-01",
      "respuestas",
      "Contexto S00; diagrama del curso",
      "H=Sí → S=No → E=No → O=Sí → O1=No → O2=No → O3=No",
      decisions[0] ? rcm(decisions[0]).trace.join(" → ") : "",
    ),
  );
  result.push(
    row(
      "route2",
      "Ruta RCM M-02",
      "respuestas",
      "Contexto S00-S03; tarea provisional",
      "H=Sí → S=No → E=No → O=Sí → O1=Sí",
      decisions[1] ? rcm(decisions[1]).trace.join(" → ") : "",
    ),
  );
  return result;
}
