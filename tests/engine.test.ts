import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import Papa from "papaparse";
import {
  analyze,
  assessSchedule,
  backlog,
  criticality,
  divide,
  economy,
  FILES,
  filterRows,
  initialSchedule,
  maintenanceSummary,
  modeStats,
  pareto,
  parseDate,
  parseSource,
  pilotIndicators,
  str,
  treatmentCases,
  type Sources,
} from "../src/core/engine";
import { branch, initialDecisions, pfStatus, rcm } from "../src/core/decisions";
import { importProject, initialProject } from "../src/core/project";
import { references } from "../src/core/reference";

const sources: Sources = Object.fromEntries(
  FILES.map((f) => [
    f.key,
    {
      name: f.file,
      text: readFileSync(
        new URL("../public/data/" + f.file, import.meta.url),
        "utf8",
      ),
    },
  ]),
);
const base = analyze(sources),
  lot = analyze(sources, true);
const rewrite = (
  role: string,
  edit: (r: Record<string, string>, i: number) => Record<string, string>,
): Sources => ({
  ...sources,
  [role]: {
    ...sources[role],
    text: Papa.unparse(
      Papa.parse<Record<string, string>>(sources[role].text, {
        header: true,
        skipEmptyLines: true,
      }).data.map(edit),
    ),
  },
});

describe("Fidelidad y tratamiento de los archivos originales", () => {
  it("conserva los ocho archivos byte por byte respecto de su manifiesto", () => {
    const manifest = JSON.parse(
      readFileSync(
        new URL("../public/data/manifest.json", import.meta.url),
        "utf8",
      ),
    );
    for (const f of manifest)
      expect(
        createHash("sha256")
          .update(
            readFileSync(new URL("../public/data/" + f.file, import.meta.url)),
          )
          .digest("hex"),
      ).toBe(f.sha256);
  });
  it("lee las 1.587 filas y conserva el apóstrofe en el original", () => {
    expect(base.original).toHaveLength(1587);
    expect(base.original[0].raw.OT).toBe("'4500462");
    expect(str(base.original[0], "OT")).toBe("4500462");
  });
  it("excluye 106 cronologías invertidas y conserva 1.481 tratadas", () => {
    expect(base.excluded).toHaveLength(106);
    expect(base.treated).toHaveLength(1481);
  });
  it("no elimina por defecto las discrepancias entre detención y duración", () =>
    expect(
      base.treated.filter((r) =>
        r.issues.includes("Detención mayor que duración de OT"),
      ),
    ).toHaveLength(129));
  it("detecta un duplicado exacto sin usar archivo o fila como parte de la firma", () => {
    expect(lot.duplicates).toHaveLength(1);
    expect(lot.treated).toHaveLength(1484);
    expect(lot.original).toHaveLength(1591);
  });
  it("mantiene y marca una misma OT con datos distintos, sin borrarla", () => {
    const rows = Papa.parse<Record<string, string>>(sources["00"].text, {
      header: true,
      skipEmptyLines: true,
    }).data;
    rows.push({ ...rows[0], Downtime_h: "'2" });
    const a = analyze({
      ...sources,
      "00": { name: "00_Descarga_CMMS.csv", text: Papa.unparse(rows) },
    });
    expect(a.duplicates).toHaveLength(0);
    expect(a.treated).toHaveLength(1482);
    expect(a.otConflicts).toContain("4500462");
    expect(
      a.observed.some((r) => r.issues.some((i) => i.startsWith("OT repetida"))),
    ).toBe(true);
  });
  it("no transforma una fecha o un número vacío en cero", () => {
    const r = parseSource("00", {
      name: "prueba.csv",
      text: sources["00"].text,
    })[0];
    expect(r.v.Aviso).toBeNull();
  });
  it("reconoce fechas día-mes-año sin usar la zona horaria del navegador", () =>
    expect(parseDate("01-02-2025 12:30")).toBe(Date.UTC(2025, 1, 1, 12, 30)));
  it("reconoce formato ISO de los adjuntos", () =>
    expect(parseDate("2025-02-01 12:30")).toBe(Date.UTC(2025, 1, 1, 12, 30)));
  it("rechaza fechas inexistentes sin desplazarlas al mes siguiente", () =>
    expect(Number.isNaN(parseDate("30-02-2025 00:00"))).toBe(true));
  it("informa columnas faltantes", () =>
    expect(() =>
      parseSource("00", {
        name: "mal.csv",
        text: sources["00"].text.replace("Fecha_creación", "Fecha_desconocida"),
      }),
    ).toThrow("faltan columnas"));
});
describe("Poblaciones y confiabilidad", () => {
  it("reconcilia los controles de la cohorte base", () => {
    expect(base.metrics.count).toBe(327);
    expect(base.metrics.downtime).toBeCloseTo(2580.5, 8);
    expect(base.metrics.cost).toBe(511950484);
    expect(base.metrics.modes).toBe(42);
    expect(base.pending).toHaveLength(55);
  });
  it("reconcilia la base más lote por cada población", () => {
    expect(lot.metrics.count).toBe(328);
    expect(lot.metrics.downtime).toBeCloseTo(2586.5, 8);
    expect(lot.metrics.cost).toBe(513150484);
    expect(lot.metrics.modes).toBe(42);
    expect(lot.pending).toHaveLength(56);
  });
  it("no acumula repetidamente el mismo lote al recalcular", () => {
    expect(analyze(sources, true).metrics).toEqual(lot.metrics);
    expect(analyze(sources, true).duplicates.length).toBe(1);
  });
  it("calcula los seis pilotos usando sus fuentes específicas", () => {
    const expected = [
      [13, 5505.5, 423.5],
      [10, 6983.8, 698.38],
      [9, 5584.6, 5584.6 / 9],
      [9, 4131.7, 4131.7 / 9],
      [5, 6976.1, 6976.1 / 5],
      [4, 6253.8, 6253.8 / 4],
    ];
    pilotIndicators(base, sources).forEach((p, i) => {
      expect(p.count).toBe(expected[i][0]);
      expect(p.run).toBeCloseTo(expected[i][1], 7);
      expect(p.mtbf).toBeCloseTo(expected[i][2], 7);
    });
  });
  it("conserva confiabilidad de pilotos después del lote", () => {
    const a = pilotIndicators(base, sources),
      b = pilotIndicators(lot, sources);
    expect(a.map((p) => [p.count, p.run, p.rate, p.availability])).toEqual(
      b.map((p) => [p.count, p.run, p.rate, p.availability]),
    );
  });
  it("no inventa exposición cuando falta el parte", () => {
    const partial = { ...sources };
    delete partial["02"];
    const p = pilotIndicators(analyze(partial), partial)[0];
    expect(Number.isNaN(p.rate)).toBe(true);
    expect(Number.isNaN(p.availability)).toBe(true);
  });
  it("no convierte fuente de fallas ausente en cero fallas", () => {
    const partial = { ...sources };
    delete partial["03"];
    expect(
      Number.isNaN(pilotIndicators(analyze(partial), partial)[0].count),
    ).toBe(true);
  });
  it("distingue tasa cero de MTBF no estimable en una muestra sin eventos", () => {
    const s = {
      ...sources,
      "03": {
        name: sources["03"].name,
        text: FILES.find((f) => f.key === "03")!.fields.join(",") + "\n",
      },
    };
    const p = pilotIndicators(analyze(s), s)[0];
    expect(p.count).toBe(0);
    expect(p.rate).toBe(0);
    expect(Number.isNaN(p.mtbf)).toBe(true);
  });
  it("no divide por una exposición nula", () => {
    const s = rewrite("02", (r) => ({ ...r, Horas_marcha: "0" }));
    expect(Number.isNaN(pilotIndicators(analyze(s), s)[0].rate)).toBe(true);
  });
  it("ubica la preventiva del lote en su vista general sin mezclarla en la cohorte", () => {
    const before = maintenanceSummary(base).find(
        (t) => t.type === "Preventivo",
      )!,
      after = maintenanceSummary(lot).find((t) => t.type === "Preventivo")!;
    expect(after.cost - before.cost).toBe(80000);
    expect(after.count - before.count).toBe(1);
    expect(lot.metrics.cost - base.metrics.cost).toBe(1200000);
  });
});
describe("Pareto, Jack Knife y criticidad", () => {
  const stats = modeStats(base.cohort);
  it("calcula N/Q y D/N con la misma cohorte", () => {
    expect(stats.cutN).toBeCloseTo(327 / 42, 9);
    expect(stats.cutD).toBeCloseTo(2580.5 / 327, 9);
  });
  for (const [metric, leader] of [
    ["count", "Temperatura rodamiento alta"],
    ["downtime", "Vibración alta"],
    ["cost", "Temperatura rodamiento alta"],
  ] as const) {
    it("ordena y acumula el Pareto de " + metric, () => {
      const ranked = pareto(stats.modes, metric);
      expect(ranked[0].name).toBe(leader);
      expect(ranked.at(-1)!.cumulative).toBeCloseTo(1, 10);
      expect(
        ranked.every((r, i) => i === 0 || r[metric] <= ranked[i - 1][metric]),
      ).toBe(true);
    });
  }
  it("recalcula cortes propios al filtrar bombas", () => {
    const rows = filterRows(base.cohort, {
        area: "",
        equipment: "",
        family: "Bomba centrífuga",
      }),
      s = modeStats(rows);
    expect(s.modes).toHaveLength(5);
    expect(s.cutN).toBeCloseTo(26.8, 8);
    expect(s.cutD).toBeCloseTo(947.4 / 134, 8);
  });
  it("declara no estimable cuando un filtro no tiene registros", () =>
    expect(Number.isNaN(modeStats([]).cutD)).toBe(true));
  it("usa eventos confirmados del escenario para el riesgo y escala seguridad 5", () => {
    const c = criticality(base, sources);
    expect(c[0].count).toBe(6);
    expect(c[0].risk).toBe(20);
    expect(c[0].className).toBe("Crítico");
    expect(c.find((v) => v.equipment === "U-100-K-008")!.escalate).toBe(true);
  });
});
describe("Backlog y restricciones del programa", () => {
  it("reconcilia HH pendientes, listas y capacidad por especialidad", () => {
    const b = backlog(base, sources);
    expect(
      Object.fromEntries(
        b.map((v) => [v.specialty, [v.hours, v.readyHours, v.capacity]]),
      ),
    ).toEqual({
      Mecánica: [44, 26, 60],
      Eléctrica: [7, 7, 30],
      Instrumentación: [11, 7, 30],
    });
  });
  it("el programa de referencia compromete 4 OT y 25 HH sin exceder restricciones", () => {
    const s = assessSchedule(base, initialSchedule(base.tables["04"]));
    expect(s.selected).toBe(4);
    expect(s.hours).toBe(25);
    expect(s.valid).toBe(true);
  });
  it("detecta el exceso de HH y técnicos al forzar TF-04", () => {
    const s = initialSchedule(base.tables["04"]);
    s["TF-04"].selected = true;
    const r = assessSchedule(base, s);
    expect(r.valid).toBe(false);
    expect(r.orders.find((v) => v.id === "TF-04")!.violations).toContain(
      "Exceso de técnicos simultáneos",
    );
    expect(r.daily.some((d) => d.remaining < 0)).toBe(true);
  });
  it("no permite programar sin materiales listos", () => {
    const s = initialSchedule(base.tables["04"]);
    s["TF-03"].selected = true;
    expect(
      assessSchedule(base, s).orders.find((v) => v.id === "TF-03")!.violations,
    ).toContain("Preparación incompleta");
  });
  it("no permite mover una OT fuera de su ventana declarada", () => {
    const s = initialSchedule(base.tables["04"]);
    s["TF-01"].date = "2026-01-06";
    expect(
      assessSchedule(base, s).orders.find((v) => v.id === "TF-01")!.violations,
    ).toContain("Fuera de fecha de ventana");
  });
  it("distingue límite de personas de capacidad total en HH", () => {
    const original = base.tables["04"][0].raw;
    const rows = [
      { ...original, OT_simulada: "A", Duracion_h: "2", HH_pendientes: "4" },
      { ...original, OT_simulada: "B", Duracion_h: "2", HH_pendientes: "4" },
    ];
    const s = {
      ...sources,
      "04": { name: "04_Cartera_OT.csv", text: Papa.unparse(rows) },
    };
    const a = analyze(s);
    const plan = {
      A: { selected: true, date: "2026-01-05", start: "08:00", reason: "" },
      B: { selected: true, date: "2026-01-05", start: "10:00", reason: "" },
    };
    expect(assessSchedule(a, plan).valid).toBe(true);
    plan.B.start = "09:00";
    const overlap = assessSchedule(a, plan);
    expect(overlap.valid).toBe(false);
    expect(
      overlap.daily.find(
        (d) => d.date === "2026-01-05" && d.specialty === "Mecánica",
      )!.remaining,
    ).toBe(4);
  });
});
describe("Economía y valores ausentes", () => {
  it("reconcilia los seis beneficios del caso", () => {
    const expected = [
      2221466.1, 446471, 779074.2, 3662335.4, 7851239.75, -2825438.6,
    ];
    treatmentCases(base).forEach((c, i) =>
      expect(c.benefit).toBeCloseTo(expected[i], 5),
    );
  });
  it("calcula cero válido sin sustituirlo por ausencia", () => {
    const c = treatmentCases(base)[0],
      v = economy(c.h0, c.c0, { ...c.drivers, rf: 0, rd: 0, cost: 0 });
    expect(v.valid).toBe(true);
    expect(v.h1).toBe(c.h0);
    expect(v.benefit).toBe(0);
  });
  it("sin mejora el beneficio es negativo por el costo del tratamiento", () =>
    expect(
      economy(10, 100, { rf: 0, rd: 0, s: 0.5, margin: 20, cost: 30 }).benefit,
    ).toBe(-30));
  it("una reducción ausente produce No estimable y mantiene la cohorte independiente", () => {
    const c = treatmentCases(base)[0];
    expect(
      Number.isNaN(economy(c.h0, c.c0, { ...c.drivers, rf: null }).benefit),
    ).toBe(true);
    expect(base.metrics.count).toBe(327);
  });
  it("rechaza fracciones fuera de rango", () =>
    expect(
      economy(1, 1, { rf: 2, rd: 0, s: 0, margin: 0, cost: 0 }).valid,
    ).toBe(false));
  it("no estima economía si falta el historial", () => {
    const partial = { ...sources };
    delete partial["00"];
    expect(Number.isNaN(treatmentCases(analyze(partial))[0].benefit)).toBe(
      true,
    );
  });
  it("una división con base ausente no muestra cero", () =>
    expect(Number.isNaN(divide(3, 0))).toBe(true));
});
describe("RCM II, supuestos y persistencia", () => {
  it("conserva las dos salidas del caso con sus fundamentos provisionales", () => {
    const d = initialDecisions();
    expect(rcm(d[0]).result).toBe("Sin tarea proactiva programada");
    expect(rcm(d[1]).result).toBe("Tarea a condición");
    expect(pfStatus(d[1])).toContain("por validar");
  });
  it("detecta P-F insuficiente", () => {
    const d = initialDecisions()[1];
    d.pf = "5";
    expect(pfStatus(d)).toContain("supera");
  });
  it("una respuesta desconocida deja la decisión pendiente", () => {
    const d = initialDecisions()[0];
    d.evident = "pending";
    expect(branch(d)).toBe("Pendiente");
    expect(rcm(d).complete).toBe(false);
  });
  it("en falla oculta H5 lleva a rediseño si la falla múltiple afecta seguridad", () => {
    const d = initialDecisions()[0];
    d.evident = "no";
    d.answers = ["no", "no", "no", "no", "yes"];
    expect(rcm(d).result).toBe("Rediseño obligatorio");
    expect(rcm(d).trace.at(-1)).toBe("H5=Sí");
  });
  it("en seguridad/ambiente permite combinación eficaz antes del rediseño", () => {
    const d = initialDecisions()[0];
    d.safety = "yes";
    d.answers = ["no", "no", "no", "yes"];
    expect(rcm(d).result).toBe("Combinar tareas");
  });
  it("recupera fuentes, vacíos y decisiones desde un JSON versionado", () => {
    const p = {
        ...initialProject(),
        sources,
        schedule: initialSchedule(base.tables["04"]),
      },
      opened = importProject(JSON.stringify(p));
    expect(opened.sources["00"].text).toBe(sources["00"].text);
    expect(analyze(opened.sources).metrics).toEqual(base.metrics);
    expect(opened.decisions).toEqual(p.decisions);
  });
  it("rechaza un proyecto con versión desconocida", () =>
    expect(() => importProject('{"version":42}')).toThrow("versión"));
  it("rechaza un archivo JSON con IDs FMECA duplicados", () => {
    const p = initialProject();
    p.decisions[1].id = p.decisions[0].id;
    expect(() => importProject(JSON.stringify(p))).toThrow("duplicado");
  });
  it("rechaza respuestas de tarea con tipo no válido", () => {
    const p = initialProject();
    (p.decisions[0].answers as unknown[])[0] = { yes: true };
    expect(() => importProject(JSON.stringify(p))).toThrow(
      "respuestas de tarea",
    );
  });
  it("verifica todos los controles independientes de Excel en base y con lote", () => {
    for (const active of [false, true])
      for (const r of references(
        analyze(sources, active),
        sources,
        active,
        initialDecisions(),
      ))
        if (typeof r.expected === "number")
          expect(
            Math.abs((r.actual as number) - r.expected),
            r.id,
          ).toBeLessThanOrEqual(r.tolerance + 1e-8);
        else expect(r.actual, r.id).toBe(r.expected);
  });
});
