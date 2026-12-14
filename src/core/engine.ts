import Papa from "papaparse";
import schema from "./schema.json";

export const FILES = schema;
export type Raw = Record<string, string>;
export type Value = string | number | null;
export type Row = {
  raw: Raw;
  v: Record<string, Value>;
  source: string;
  line: number;
  issues: string[];
};
export type Sources = Record<string, { name: string; text: string }>;
export type Filters = { area: string; family: string; equipment: string };
export type Mode = {
  name: string;
  count: number;
  downtime: number;
  cost: number;
  mean: number;
  quadrant: string;
};
export const LOWER = Date.UTC(2025, 0, 1);
export const UPPER = Date.UTC(2026, 0, 1);
const dateFields = new Set([
  "Fecha_creación",
  "Fecha_inicio",
  "Fecha_fin",
  "Fecha_hora_ocurrencia",
  "Fecha_ventana",
  "Fecha_limite",
  "Fecha",
]);
const timeFields = new Set(["Desde", "Hasta", "Turno_desde", "Turno_hasta"]);
const numericFields = new Set([
  "Downtime_h",
  "Horas_mano_obra",
  "Duración_OT_h",
  "Costo_repuestos_CLP",
  "Costo_externo_CLP",
  "Costo_total_CLP",
  "Seguridad_1_a_5",
  "Ambiente_1_a_5",
  "Producción_1_a_5",
  "Horas_requeridas",
  "Horas_marcha",
  "Horas_indisponibles_en_ventana",
  "Tecnicos_simultaneos",
  "Duracion_h",
  "HH_pendientes",
  "Max_tecnicos_simultaneos",
  "Capacidad_neta_HH",
  "Reduccion_frecuencia_fraccion",
  "Reduccion_detencion_media_fraccion",
  "Fraccion_detencion_con_perdida_productiva",
  "Margen_perdido_CLP_por_h",
  "Costo_anual_tratamiento_CLP",
]);

export const clean = (s: string) => s.replace(/^'/, "").trim().normalize("NFC");
export const str = (r: Row, field: string) =>
  typeof r.v[field] === "string"
    ? (r.v[field] as string)
    : r.v[field] == null
      ? ""
      : String(r.v[field]);
export const num = (r: Row, field: string) =>
  typeof r.v[field] === "number" ? (r.v[field] as number) : NaN;
export const key = (s: string) => clean(s).replace(/[\s-]/g, "").toUpperCase();
const same = (a: string, b: string) =>
  clean(a).toLocaleLowerCase("es") === clean(b).toLocaleLowerCase("es");
export const total = (rows: Row[], field: string) =>
  rows.reduce((a, r) => a + num(r, field), 0);
export const unique = (rows: Row[], field: string) => [
  ...new Set(rows.map((r) => str(r, field)).filter(Boolean)),
];
export const divide = (a: number, b: number) =>
  Number.isFinite(a) && Number.isFinite(b) && b > 0 ? a / b : NaN;
export const dateISO = (n: number) =>
  Number.isFinite(n) ? new Date(n).toISOString().slice(0, 10) : "";
export const timeLabel = (minutes: number) =>
  Number.isFinite(minutes)
    ? `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(Math.round(minutes % 60)).padStart(2, "0")}`
    : "";
export const timeValue = (s: string) =>
  /^([01]\d|2[0-3]):[0-5]\d$/.test(s)
    ? Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5))
    : NaN;

export function parseDate(s: string): number {
  let y: number,
    m: number,
    d: number,
    hh = 0,
    mm = 0;
  const local = /^(\d{2})-(\d{2})-(\d{4})(?: (\d{2}):(\d{2}))?$/.exec(s);
  const iso = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?$/.exec(s);
  if (local) {
    d = +local[1];
    m = +local[2];
    y = +local[3];
    hh = +(local[4] || 0);
    mm = +(local[5] || 0);
  } else if (iso) {
    y = +iso[1];
    m = +iso[2];
    d = +iso[3];
    hh = +(iso[4] || 0);
    mm = +(iso[5] || 0);
  } else return NaN;
  const value = Date.UTC(y, m - 1, d, hh, mm),
    dt = new Date(value);
  return dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d &&
    hh < 24 &&
    mm < 60
    ? value
    : NaN;
}

export function parseSource(
  role: string,
  file: { name: string; text: string },
): Row[] {
  const spec = FILES.find((x) => x.key === role);
  if (!spec) throw new Error(`Tipo de archivo no reconocido: ${role}`);
  const parsed = Papa.parse<Raw>(file.text.replace(/^\uFEFF/, ""), {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (h) => h.trim(),
    dynamicTyping: false,
  });
  if (parsed.errors.length)
    throw new Error(
      `${file.name}: ${parsed.errors[0].message}. Fila ${Number(parsed.errors[0].row ?? 0) + 2}.`,
    );
  const missing = spec.fields.filter((f) => !parsed.meta.fields?.includes(f));
  if (missing.length)
    throw new Error(`${file.name}: faltan columnas: ${missing.join(", ")}.`);
  return parsed.data.map((raw, index) => {
    const v: Record<string, Value> = {},
      issues: string[] = [];
    for (const [field, original] of Object.entries(raw)) {
      const s = clean(original ?? "");
      if (!s) {
        v[field] = null;
        continue;
      }
      if (dateFields.has(field)) {
        v[field] = parseDate(s);
        if (!Number.isFinite(v[field])) issues.push(`Fecha inválida: ${field}`);
      } else if (timeFields.has(field)) {
        v[field] = timeValue(s);
        if (!Number.isFinite(v[field])) issues.push(`Hora inválida: ${field}`);
      } else if (numericFields.has(field)) {
        v[field] = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s) ? Number(s) : NaN;
        if (!Number.isFinite(v[field]))
          issues.push(`Número inválido: ${field}`);
      } else v[field] = s;
    }
    if (
      Number.isFinite(v.Downtime_h) &&
      Number.isFinite(v.Duración_OT_h) &&
      Number(v.Downtime_h) > Number(v.Duración_OT_h)
    )
      issues.push("Detención mayor que duración de OT");
    if (role === "00" || role === "07") {
      if (v.Fecha_fin === null) issues.push("Sin fecha de fin");
      if (v.Aviso === null)
        issues.push("Sin aviso: fuera de la cohorte de fallas");
      if (v.Fecha_fin !== null && v.Fecha_fin === v.Fecha_inicio)
        issues.push("Inicio y fin iguales");
    }
    return { raw, v, source: file.name, line: index + 2, issues };
  });
}

export function detectRole(name: string, text: string): string {
  const numbered = FILES.find(
    (f) => name === f.file || name.startsWith(f.key + "_"),
  );
  if (numbered) return numbered.key;
  const headers =
    Papa.parse<Raw>(text.replace(/^\uFEFF/, ""), {
      header: true,
      skipEmptyLines: "greedy",
    }).meta.fields ?? [];
  const found = FILES.find(
    (f) => f.key !== "07" && f.fields.every((h) => headers.includes(h)),
  );
  if (!found)
    throw new Error(
      `${name}: no corresponde al esquema de ninguno de los adjuntos. Consulte el diccionario de columnas.`,
    );
  return found.key;
}

export function candidate(r: Row): boolean {
  const creation = num(r, "Fecha_creación");
  return (
    same(str(r, "Tipo_mantenimiento"), "Correctivo") &&
    same(str(r, "Planificado"), "No") &&
    !!str(r, "Aviso") &&
    creation >= LOWER &&
    creation < UPPER
  );
}
export function isClosed(r: Row): boolean {
  return (
    candidate(r) &&
    ["CERRADA", "CERRADO"].includes(str(r, "Estado").toUpperCase()) &&
    Number.isFinite(num(r, "Fecha_fin")) &&
    num(r, "Fecha_fin") < UPPER
  );
}

export function analyze(sources: Sources, withLot = false) {
  const tables: Record<string, Row[]> = {};
  for (const f of FILES)
    tables[f.key] = sources[f.key] ? parseSource(f.key, sources[f.key]) : [];
  const original = [...tables["00"], ...(withLot ? tables["07"] : [])];
  const seen = new Set<string>(),
    duplicates: Row[] = [],
    deduped: Row[] = [];
  for (const r of original) {
    const signature = JSON.stringify(
      FILES[0].fields.map((f) => r.raw[f] ?? ""),
    );
    if (seen.has(signature)) duplicates.push(r);
    else {
      seen.add(signature);
      deduped.push(r);
    }
  }
  const otCounts = new Map<string, number>();
  for (const r of deduped) {
    const id = str(r, "OT");
    if (id) otCounts.set(id, (otCounts.get(id) ?? 0) + 1);
  }
  const otConflicts = [...otCounts]
    .filter(([, count]) => count > 1)
    .map(([id]) => id);
  const conflictSet = new Set(otConflicts);
  for (const r of deduped)
    if (conflictSet.has(str(r, "OT")))
      r.issues.push("OT repetida con datos distintos: requiere revisión");
  const excluded = deduped.filter(
    (r) =>
      Number.isFinite(num(r, "Fecha_inicio")) &&
      Number.isFinite(num(r, "Fecha_fin")) &&
      num(r, "Fecha_fin") < num(r, "Fecha_inicio"),
  );
  const excludedSet = new Set(excluded);
  const treated = deduped.filter((r) => !excludedSet.has(r));
  const cohort = treated.filter(isClosed),
    pending = treated.filter((r) => candidate(r) && !isClosed(r));
  const observed = treated.filter((r) => r.issues.length);
  const metrics = cohortMetrics(cohort);
  const conflicts = unique(cohort, "Aviso").filter(
    (id) =>
      unique(
        cohort.filter((r) => str(r, "Aviso") === id),
        "Modo_falla",
      ).length > 1,
  );
  return {
    tables,
    original,
    duplicates,
    excluded,
    treated,
    cohort,
    pending,
    observed,
    metrics,
    conflicts,
    otConflicts,
    available: Object.keys(sources),
  };
}
export type Analysis = ReturnType<typeof analyze>;
export const cohortMetrics = (rows: Row[]) => ({
  count: unique(rows, "Aviso").length,
  downtime: total(rows, "Downtime_h"),
  cost: total(rows, "Costo_total_CLP"),
  modes: unique(rows, "Modo_falla").length,
});
export const filterRows = (rows: Row[], filters: Filters) =>
  rows.filter(
    (r) =>
      (!filters.area || str(r, "Área") === filters.area) &&
      (!filters.family || str(r, "Tipo_equipo") === filters.family) &&
      (!filters.equipment || key(str(r, "Equipo")) === key(filters.equipment)),
  );

export function modeStats(rows: Row[]): {
  modes: Mode[];
  cutN: number;
  cutD: number;
} {
  const all = cohortMetrics(rows),
    cutN = divide(all.count, all.modes),
    cutD = divide(all.downtime, all.count);
  const modes = unique(rows, "Modo_falla").map((name) => {
    const detail = rows.filter((r) => str(r, "Modo_falla") === name),
      count = unique(detail, "Aviso").length,
      downtime = total(detail, "Downtime_h"),
      mean = divide(downtime, count);
    const quadrant =
      count >= cutN
        ? mean >= cutD
          ? "Frecuente y prolongado"
          : "Frecuente"
        : mean >= cutD
          ? "Prolongado"
          : "Bajo ambos cortes";
    return {
      name,
      count,
      downtime,
      cost: total(detail, "Costo_total_CLP"),
      mean,
      quadrant,
    };
  });
  return { modes, cutN, cutD };
}
export function pareto(modes: Mode[], metric: "count" | "downtime" | "cost") {
  const sorted = [...modes].sort(
    (a, b) => b[metric] - a[metric] || a.name.localeCompare(b.name, "es"),
  );
  const sum = sorted.reduce((a, m) => a + m[metric], 0);
  let running = 0;
  return sorted.map((m) => {
    running += m[metric];
    return {
      ...m,
      proportion: divide(m[metric], sum),
      cumulative: divide(running, sum),
    };
  });
}

export function pilotIndicators(a: Analysis, sources: Sources) {
  return a.tables["01"].map((master) => {
    const equipment = str(master, "Equipo");
    const part = a.tables["02"].filter(
      (r) =>
        key(str(r, "Equipo")) === key(equipment) &&
        /^2025-\d{2}$/.test(str(r, "Mes")),
    );
    const events = a.tables["03"].filter(
      (r) =>
        key(str(r, "Equipo")) === key(equipment) &&
        num(r, "Fecha_hora_ocurrencia") >= LOWER &&
        num(r, "Fecha_hora_ocurrencia") < UPPER,
    );
    const required = part.length ? total(part, "Horas_requeridas") : NaN,
      run = part.length ? total(part, "Horas_marcha") : NaN,
      down = part.length ? total(part, "Horas_indisponibles_en_ventana") : NaN;
    const count = sources["03"] ? unique(events, "Aviso").length : NaN;
    const availability = 1 - divide(down, required);
    return {
      equipment,
      required,
      run,
      down,
      count,
      rate: 1000 * divide(count, run),
      mtbf: divide(run, count),
      availability,
      master,
      events,
      part,
    };
  });
}
export function criticality(a: Analysis, sources: Sources) {
  return a.tables["01"].map((r) => {
    const equipment = str(r, "Equipo"),
      mode = str(r, "Modo_escenario");
    const events = a.tables["03"].filter(
      (e) =>
        key(str(e, "Equipo")) === key(equipment) &&
        same(str(e, "Modo_falla"), mode) &&
        num(e, "Fecha_hora_ocurrencia") >= LOWER &&
        num(e, "Fecha_hora_ocurrencia") < UPPER,
    );
    const count = sources["03"] ? unique(events, "Aviso").length : NaN;
    const frequency = !Number.isFinite(count)
      ? NaN
      : count === 0
        ? 1
        : count === 1
          ? 2
          : count === 2
            ? 3
            : count <= 4
              ? 4
              : 5;
    const safety = num(r, "Seguridad_1_a_5"),
      environment = num(r, "Ambiente_1_a_5"),
      production = num(r, "Producción_1_a_5");
    const valid = [safety, environment, production].every(
      (n) => Number.isInteger(n) && n >= 1 && n <= 5,
    );
    const risk = valid
      ? frequency * Math.max(safety, environment, production)
      : NaN;
    return {
      equipment,
      mode,
      count,
      frequency,
      safety,
      environment,
      production,
      risk,
      className: !Number.isFinite(risk)
        ? "No estimable"
        : risk <= 4
          ? "Bajo"
          : risk <= 9
            ? "Medio"
            : risk <= 15
              ? "Alto"
              : "Crítico",
      escalate: safety === 5 || environment === 5,
      abc: str(r, "Criticidad"),
    };
  });
}

export function backlog(a: Analysis, sources: Sources) {
  const specialties = [
    ...new Set([
      ...unique(a.tables["04"], "Especialidad"),
      ...unique(a.tables["05"], "Especialidad"),
    ]),
  ];
  return specialties.map((specialty) => {
    const rows = a.tables["04"].filter(
      (r) => str(r, "Especialidad") === specialty,
    );
    const ready = rows.filter(isReady);
    const capacity = sources["05"]
      ? total(
          a.tables["05"].filter((r) => str(r, "Especialidad") === specialty),
          "Capacidad_neta_HH",
        )
      : NaN;
    const hours = sources["04"] ? total(rows, "HH_pendientes") : NaN,
      readyHours = sources["04"] ? total(ready, "HH_pendientes") : NaN;
    return {
      specialty,
      hours,
      readyHours,
      capacity,
      weeks: divide(hours, capacity),
      readyWeeks: divide(readyHours, capacity),
    };
  });
}
export const isReady = (r: Row) =>
  ["Materiales_listos", "Permisos_listos", "Alcance_listo"].every((f) =>
    same(str(r, f), "Sí"),
  );
export type Schedule = Record<
  string,
  { selected: boolean; date: string; start: string; reason: string }
>;
export function initialSchedule(rows: Row[]): Schedule {
  return Object.fromEntries(
    rows.map((r) => {
      const id = str(r, "OT_simulada");
      return [
        id,
        {
          selected: ["TF-01", "TF-05", "TF-07", "TF-10"].includes(id),
          date: dateISO(num(r, "Fecha_ventana")),
          start: timeLabel(num(r, "Desde")),
          reason: isReady(r)
            ? "Diferida: revisar competencia por ventana y prioridad."
            : "Retenida: resolver preparación y revisar riesgo.",
        },
      ];
    }),
  );
}
export function assessSchedule(a: Analysis, state: Schedule) {
  const orders = a.tables["04"].map((r) => {
    const id = str(r, "OT_simulada"),
      s = state[id] ?? { selected: false, date: "", start: "", reason: "" };
    const start = timeValue(s.start),
      duration = num(r, "Duracion_h"),
      end = start + duration * 60,
      tech = num(r, "Tecnicos_simultaneos"),
      hours = tech * duration;
    const day = parseDate(s.date),
      specialty = str(r, "Especialidad");
    const cap = a.tables["05"].find(
      (c) => num(c, "Fecha") === day && str(c, "Especialidad") === specialty,
    );
    const violations: string[] = [];
    if (s.selected) {
      if (!isReady(r)) violations.push("Preparación incompleta");
      if (!Number.isFinite(day) || day !== num(r, "Fecha_ventana"))
        violations.push("Fuera de fecha de ventana");
      if (day > num(r, "Fecha_limite")) violations.push("Supera fecha límite");
      if (
        !Number.isFinite(start) ||
        !Number.isFinite(duration) ||
        duration <= 0 ||
        !Number.isInteger(tech) ||
        tech <= 0
      )
        violations.push("Duración, inicio o técnicos inválidos");
      if (start < num(r, "Desde") || end > num(r, "Hasta"))
        violations.push("Duración fuera de ventana");
      if (!cap) violations.push("Sin capacidad declarada");
      else if (start < num(cap, "Turno_desde") || end > num(cap, "Turno_hasta"))
        violations.push("Fuera de turno");
      if (
        !Number.isFinite(hours) ||
        !Number.isFinite(num(r, "HH_pendientes")) ||
        Math.abs(hours - num(r, "HH_pendientes")) > 1e-6
      )
        violations.push("HH no coinciden con cartera");
    }
    return { id, row: r, ...s, specialty, start, end, tech, hours, violations };
  });
  const daily = a.tables["05"].map((cap) => {
    const date = dateISO(num(cap, "Fecha")),
      specialty = str(cap, "Especialidad");
    const selected = orders.filter(
      (o) => o.selected && o.date === date && o.specialty === specialty,
    );
    const hours = selected.reduce((s, o) => s + o.hours, 0),
      capacity = num(cap, "Capacidad_neta_HH"),
      maxTech = num(cap, "Max_tecnicos_simultaneos");
    const bounds = [
      ...new Set(
        selected.flatMap((o) => [o.start, o.end]).filter(Number.isFinite),
      ),
    ].sort((a, b) => a - b);
    let peak = 0;
    const conflicts: string[] = [];
    for (let i = 0; i < bounds.length - 1; i++) {
      const active = selected.filter(
        (o) => o.start < bounds[i + 1] && o.end > bounds[i],
      );
      const people = active.reduce((n, o) => n + o.tech, 0);
      peak = Math.max(peak, people);
      if (people > maxTech)
        conflicts.push(
          `${timeLabel(bounds[i])}-${timeLabel(bounds[i + 1])}: ${active.map((o) => o.id).join(", ")} (${people}/${maxTech} técnicos)`,
        );
    }
    if (hours > capacity + 1e-6)
      for (const o of selected) o.violations.push("Exceso de HH diarias");
    if (conflicts.length)
      for (const o of selected)
        if (conflicts.some((c) => c.includes(o.id)))
          o.violations.push("Exceso de técnicos simultáneos");
    return {
      date,
      specialty,
      hours,
      capacity,
      remaining: capacity - hours,
      peak,
      maxTech,
      conflicts,
    };
  });
  return {
    orders,
    daily,
    selected: orders.filter((o) => o.selected).length,
    hours: orders.filter((o) => o.selected).reduce((s, o) => s + o.hours, 0),
    valid: orders.every((o) => !o.selected || !o.violations.length),
  };
}

export type Drivers = {
  rf: number | null;
  rd: number | null;
  s: number | null;
  margin: number | null;
  cost: number | null;
};
export function economy(h0: number, c0: number, d: Drivers) {
  const values = [h0, c0, d.rf, d.rd, d.s, d.margin, d.cost];
  const valid =
    values.every((x) => x !== null && Number.isFinite(x)) &&
    [d.rf, d.rd, d.s].every((x) => x !== null && x >= 0 && x <= 1) &&
    d.margin! >= 0 &&
    d.cost! >= 0;
  if (!valid)
    return { h0, c0, h1: NaN, l0: NaN, l1: NaN, benefit: NaN, valid: false };
  const h1 = h0 * (1 - d.rf!) * (1 - d.rd!),
    l0 = c0 + d.s! * h0 * d.margin!,
    l1 = c0 * (1 - d.rf!) + d.s! * h1 * d.margin!;
  return { h0, c0, h1, l0, l1, benefit: l0 - l1 - d.cost!, valid: true };
}
export function treatmentCases(a: Analysis) {
  return a.tables["06"].map((r) => {
    const equipment = str(r, "Equipo"),
      mode = str(r, "Modo_escenario");
    const detail = a.cohort.filter(
      (c) =>
        key(str(c, "Equipo")) === key(equipment) &&
        same(str(c, "Modo_falla"), mode),
    );
    const d: Drivers = {
      rf: Number.isFinite(num(r, "Reduccion_frecuencia_fraccion"))
        ? num(r, "Reduccion_frecuencia_fraccion")
        : null,
      rd: Number.isFinite(num(r, "Reduccion_detencion_media_fraccion"))
        ? num(r, "Reduccion_detencion_media_fraccion")
        : null,
      s: Number.isFinite(num(r, "Fraccion_detencion_con_perdida_productiva"))
        ? num(r, "Fraccion_detencion_con_perdida_productiva")
        : null,
      margin: Number.isFinite(num(r, "Margen_perdido_CLP_por_h"))
        ? num(r, "Margen_perdido_CLP_por_h")
        : null,
      cost: Number.isFinite(num(r, "Costo_anual_tratamiento_CLP"))
        ? num(r, "Costo_anual_tratamiento_CLP")
        : null,
    };
    return {
      equipment,
      mode,
      action: str(r, "Accion_evaluable"),
      detail,
      drivers: d,
      ...economy(
        a.available.includes("00") ? total(detail, "Downtime_h") : NaN,
        a.available.includes("00") ? total(detail, "Costo_total_CLP") : NaN,
        d,
      ),
    };
  });
}

export function monthly(rows: Row[]) {
  return Array.from({ length: 12 }, (_, i) => {
    const selected = rows.filter(
      (r) => new Date(num(r, "Fecha_creación")).getUTCMonth() === i,
    );
    return {
      month: new Intl.DateTimeFormat("es-CL", {
        month: "short",
        timeZone: "UTC",
      }).format(new Date(Date.UTC(2025, i, 1))),
      ...cohortMetrics(selected),
    };
  });
}

export function maintenanceSummary(a: Analysis) {
  const rows = a.treated.filter(
    (r) =>
      ["CERRADA", "CERRADO"].includes(str(r, "Estado").toUpperCase()) &&
      num(r, "Fecha_creación") >= LOWER &&
      num(r, "Fecha_creación") < UPPER &&
      num(r, "Fecha_fin") >= LOWER &&
      num(r, "Fecha_fin") < UPPER,
  );
  return unique(rows, "Tipo_mantenimiento")
    .sort((a, b) => a.localeCompare(b, "es"))
    .map((type) => {
      const selected = rows.filter(
        (r) => str(r, "Tipo_mantenimiento") === type,
      );
      const count = unique(selected, "OT").length,
        downtime = total(selected, "Downtime_h"),
        cost = total(selected, "Costo_total_CLP");
      return {
        type,
        count,
        downtime,
        cost,
        hh: total(selected, "Horas_mano_obra"),
        costShare: divide(cost, total(rows, "Costo_total_CLP")),
        meanDown: divide(downtime, count),
        meanCost: divide(cost, count),
        planned: selected.filter((r) => same(str(r, "Planificado"), "Sí"))
          .length,
        detail: selected,
      };
    });
}
