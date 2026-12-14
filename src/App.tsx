import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  Database,
  Download,
  FileCheck2,
  FolderOpen,
  GitBranch,
  LayoutDashboard,
  Menu,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
  Upload,
  X,
} from "lucide-react";
import Papa from "papaparse";
import Chart from "./components/Chart";
import Table from "./components/Table";
import {
  FILES,
  analyze,
  assessSchedule,
  backlog,
  clean,
  cohortMetrics,
  criticality,
  dateISO,
  detectRole,
  divide,
  economy,
  filterRows,
  initialSchedule,
  key,
  maintenanceSummary,
  modeStats,
  monthly,
  num,
  pareto,
  parseSource,
  pilotIndicators,
  str,
  timeLabel,
  treatmentCases,
  unique,
  type Drivers,
  type Filters,
  type Row,
  type Sources,
} from "./core/engine";
import {
  branch,
  pfStatus,
  questions,
  rcm,
  type Answer,
  type Decision,
} from "./core/decisions";
import {
  blankAi,
  importProject,
  initialProject,
  type Project,
} from "./core/project";
import { references } from "./core/reference";

const BASE = import.meta.env.BASE_URL;
const STORAGE = "act010-gestion-activos-v1";
const nf = (n: number, d = 1) =>
  Number.isFinite(n)
    ? new Intl.NumberFormat("es-CL", {
        maximumFractionDigits: d,
        minimumFractionDigits: d,
      }).format(n)
    : "No estimable";
const money = (n: number) =>
  Number.isFinite(n) ? "$ " + nf(n, 0) : "No estimable";
const pct = (n: number) =>
  Number.isFinite(n) ? nf(n * 100, 2) + " %" : "No estimable";
const nullable = (s: string) => (s.trim() === "" ? null : Number(s));
function logAxis(values: number[], title: string) {
  const positive = values.filter((v) => v > 0 && Number.isFinite(v));
  const lo = positive.length
    ? Math.floor(Math.log10(Math.min(...positive)))
    : 0;
  const hi = positive.length
    ? Math.max(lo + 1, Math.ceil(Math.log10(Math.max(...positive))))
    : 1;
  const ticks = Array.from({ length: hi - lo + 1 }, (_, i) =>
    [1, 2, 5].map((n) => n * 10 ** (lo + i)),
  )
    .flat()
    .filter((n) => n <= 10 ** hi);
  return {
    type: "log",
    range: [lo - 0.04, hi + 0.04],
    title: { text: title },
    gridcolor: "#e4ebf0",
    automargin: true,
    tickmode: "array",
    tickvals: ticks,
    ticktext: ticks.map((n) =>
      nf(n, n < 1 ? Math.min(6, Math.max(1, -lo)) : 0),
    ),
  };
}
const modes = [
  "Resumen",
  "Datos",
  "Indicadores",
  "Malos actores",
  "Criticidad y RCM",
  "Planificación",
  "Economía",
  "Validación",
  "Guía y evidencias",
] as const;
type View = (typeof modes)[number];
const icons = [
  LayoutDashboard,
  Database,
  Activity,
  BarChart3,
  ShieldCheck,
  CalendarDays,
  TrendingUp,
  FileCheck2,
  BookOpen,
];
const subtitles: Record<View, string> = {
  Resumen: "Diagnóstico, decisión y plan de intervención",
  Datos: "La calidad de la fuente antes del análisis",
  Indicadores: "Confiabilidad con exposición y población explícitas",
  "Malos actores": "Recurrencia, impacto por evento y prioridades",
  "Criticidad y RCM": "Del efecto de la falla a una decisión fundamentada",
  Planificación: "Preparación, ventanas y capacidad por especialidad",
  Economía: "Evaluación anual de los tratamientos del caso",
  Validación: "Concordancia con Excel y prueba de actualización",
  "Guía y evidencias": "Construir, comprobar y explicar con apoyo de IA",
};
function download(
  name: string,
  content: string,
  type = "text/plain;charset=utf-8",
) {
  const url = URL.createObjectURL(new Blob([content], { type })),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function csv(name: string, rows: Record<string, unknown>[]) {
  download(
    name,
    "\uFEFF" + Papa.unparse(rows, { escapeFormulae: true }),
    "text/csv;charset=utf-8",
  );
}
function Badge({
  children,
  tone = "blue",
}: {
  children: ReactNode;
  tone?: string;
}) {
  return <span className={`badge ${tone}`}>{children}</span>;
}
function Notice({
  children,
  tone = "blue",
}: {
  children: ReactNode;
  tone?: string;
}) {
  return (
    <div className={`notice ${tone}`}>
      <CircleAlert size={17} />
      <div>{children}</div>
    </div>
  );
}
function Panel({
  title,
  subtitle,
  children,
  action,
  className = "",
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel-head">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
function Field({
  label,
  value,
  onChange,
  area = false,
  type = "text",
  readOnly = false,
}: {
  label: string;
  value: string;
  onChange?: (s: string) => void;
  area?: boolean;
  type?: string;
  readOnly?: boolean;
}) {
  return (
    <label className={area ? "field wide" : "field"}>
      <span>{label}</span>
      {area ? (
        <textarea
          value={value}
          rows={3}
          onChange={(e) => onChange?.(e.target.value)}
          readOnly={readOnly}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          readOnly={readOnly}
        />
      )}
    </label>
  );
}
const answerLabel = (a: Answer) =>
  a === "yes" ? "Sí" : a === "no" ? "No" : "Por validar";
function AnswerField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: Answer;
  onChange: (a: Answer) => void;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as Answer)}
      >
        <option value="pending">Por validar</option>
        <option value="yes">Sí</option>
        <option value="no">No</option>
      </select>
    </label>
  );
}
function sourceRows(rows: Row[]) {
  return rows.map((r) => ({
    Archivo: r.source,
    Fila: r.line,
    ...Object.fromEntries(
      Object.entries(r.v).map(([k, v]) => [
        k,
        k.startsWith("Fecha") && typeof v === "number"
          ? Number.isFinite(v)
            ? new Date(v).toISOString()
            : "Fecha inválida"
          : typeof v === "number" && !Number.isFinite(v)
            ? "No estimable"
            : v,
      ]),
    ),
    Observaciones: r.issues.join("; "),
  }));
}
function RecordTable({ rows }: { rows: Row[] }) {
  return (
    <Table
      headers={[
        "Origen",
        "OT / aviso",
        "Equipo",
        "Modo",
        "Inicio",
        "Fin",
        "Detención h",
        "Costo CLP",
        "Observación",
      ]}
      rows={rows.map((r) => [
        `${r.source}:${r.line}`,
        `${str(r, "OT")} / ${str(r, "Aviso") || "sin aviso"}`,
        str(r, "Equipo"),
        str(r, "Modo_falla") || "—",
        dateISO(num(r, "Fecha_inicio")) || "—",
        dateISO(num(r, "Fecha_fin")) || "—",
        nf(num(r, "Downtime_h")),
        money(num(r, "Costo_total_CLP")),
        r.issues.join("; ") || "Sin marca adicional",
      ])}
    />
  );
}

export default function App() {
  const [project, setProject] = useState<Project>(() => {
    try {
      const s = localStorage.getItem(STORAGE);
      return s ? importProject(s) : initialProject();
    } catch {
      return initialProject();
    }
  });
  const [official, setOfficial] = useState<Sources>({});
  const [view, setView] = useState<View>(
    () =>
      modes.find((m) => encodeURIComponent(m) === location.hash.slice(1)) ??
      "Resumen",
  );
  const [busy, setBusy] = useState(true),
    [message, setMessage] = useState(""),
    [error, setError] = useState(""),
    [mobile, setMobile] = useState(false);
  const [filters, setFilters] = useState<Filters>({
    area: "",
    family: "",
    equipment: "",
  });
  const [dataKind, setDataKind] = useState("cohort"),
    [metric, setMetric] = useState<"count" | "downtime" | "cost">("count"),
    [selectedMode, setSelectedMode] = useState("");
  const [pilotId, setPilotId] = useState("U-600-P-009"),
    [caseId, setCaseId] = useState(""),
    [decisionIndex, setDecisionIndex] = useState(0);
  const csvInput = useRef<HTMLInputElement>(null),
    projectInput = useRef<HTMLInputElement>(null);
  const a = useMemo(
    () => analyze(project.sources, project.withLot),
    [project.sources, project.withLot],
  );
  const selectedRows = useMemo(
    () => filterRows(a.cohort, filters),
    [a, filters],
  );
  const summary = cohortMetrics(selectedRows),
    diagnosis = modeStats(selectedRows),
    pilots = pilotIndicators(a, project.sources),
    pilot = pilots.find((p) => p.equipment === pilotId) ?? pilots[0];
  const crit = criticality(a, project.sources),
    back = backlog(a, project.sources),
    schedule = assessSchedule(a, project.schedule),
    treatments = treatmentCases(a);
  const treatment =
    treatments.find((c) => c.equipment + "|" + c.mode === caseId) ??
    treatments[0];
  const driverKey = treatment ? treatment.equipment + "|" + treatment.mode : "";
  const drivers = project.drivers[driverKey] ??
    treatment?.drivers ?? {
      rf: null,
      rd: null,
      s: null,
      margin: null,
      cost: null,
    };
  const evaluated = treatment
    ? economy(treatment.h0, treatment.c0, drivers)
    : economy(NaN, NaN, drivers);
  const decision = project.decisions[decisionIndex] ?? project.decisions[0];
  const effectMode = project.decisions[0];
  const effectPilot = pilots.find(
    (p) => key(p.equipment) === key(effectMode.equipment),
  );
  const effectCount =
    project.sources["03"] && effectPilot
      ? unique(
          effectPilot.events.filter(
            (e) =>
              str(e, "Modo_falla").toLocaleLowerCase("es") ===
              effectMode.mode.toLocaleLowerCase("es"),
          ),
          "Aviso",
        ).length
      : NaN;
  const effectRate = 1000 * divide(effectCount, effectPilot?.run ?? NaN);
  const effectTreatment = treatments.find(
    (t) =>
      key(t.equipment) === key(effectMode.equipment) &&
      t.mode.toLocaleLowerCase("es") ===
        effectMode.mode.toLocaleLowerCase("es"),
  );
  const effectRf = effectTreatment
    ? (
        project.drivers[
          effectTreatment.equipment + "|" + effectTreatment.mode
        ] ?? effectTreatment.drivers
      ).rf
    : null;
  const effectGoal =
    effectRf !== null && effectRf >= 0 && effectRf <= 1
      ? effectRate * (1 - effectRf)
      : NaN;
  const hasExecution = Object.values(project.execution).some((e) => e.date);
  const acceptedExecution = schedule.orders.filter((o) => {
    const e = project.execution[o.id];
    return (
      o.selected &&
      e?.accepted &&
      e.notes.trim() &&
      e.hours.trim() &&
      Number.isFinite(Number(e.hours)) &&
      Number(e.hours) >= 0 &&
      e.date >= "2026-01-05" &&
      e.date <= "2026-01-09"
    );
  }).length;
  const route = rcm(decision),
    allRefs = references(
      a,
      project.sources,
      project.withLot,
      project.decisions,
    );
  const officialMatch =
    Object.keys(official).length > 0 &&
    [
      "00",
      "01",
      "02",
      "03",
      "04",
      "05",
      "06",
      ...(project.withLot ? ["07"] : []),
    ].every((k) => project.sources[k]?.text === official[k]?.text);
  const checks = allRefs.map((r) => {
    const custom = Object.hasOwn(project.references, r.id),
      text = custom ? project.references[r.id] : String(r.expected);
    const expected =
      typeof r.expected === "number"
        ? text.trim()
          ? Number(text)
          : NaN
        : text;
    const usable = (officialMatch || custom) && text.trim() !== "";
    const passed =
      usable &&
      (typeof expected === "number" && typeof r.actual === "number"
        ? Number.isFinite(expected) &&
          Number.isFinite(r.actual) &&
          Math.abs(expected - r.actual) <= r.tolerance
        : expected === r.actual);
    const difference =
      typeof expected === "number" && typeof r.actual === "number"
        ? r.actual - expected
        : expected === r.actual
          ? "Igual"
          : "Distinto";
    return {
      ...r,
      text,
      expected,
      passed,
      difference,
      status: !usable ? "Pendiente" : passed ? "Coincide" : "Revisar",
    };
  });
  const nav = (next: View) => {
    setView(next);
    location.hash = encodeURIComponent(next);
    setMobile(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  useEffect(() => {
    const handler = () => {
      const next = modes.find(
        (m) => encodeURIComponent(m) === location.hash.slice(1),
      );
      if (next) setView(next);
    };
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);
  useEffect(() => {
    let active = true;
    Promise.all(
      FILES.map(async (f) => {
        const r = await fetch(BASE + "data/" + f.file);
        if (!r.ok) throw new Error(`No se pudo cargar ${f.file}`);
        return [f.key, { name: f.file, text: await r.text() }] as const;
      }),
    )
      .then((pairs) => {
        if (!active) return;
        const sources = Object.fromEntries(pairs);
        setOfficial(sources);
        setProject((p) =>
          Object.keys(p.sources).length
            ? p
            : {
                ...p,
                sources,
                schedule: initialSchedule(analyze(sources).tables["04"]),
              },
        );
      })
      .catch((e) => {
        if (active) setError(String(e));
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!Object.keys(project.sources).length) return;
    const id = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE, JSON.stringify(project));
      } catch {
        setError(
          "No se pudo guardar en este navegador. Descarga el proyecto JSON para conservar tu trabajo.",
        );
      }
    }, 600);
    return () => clearTimeout(id);
  }, [project]);
  useEffect(() => {
    if (!message) return;
    const id = setTimeout(() => setMessage(""), 6000);
    return () => clearTimeout(id);
  }, [message]);
  function restore() {
    if (
      !window.confirm(
        "¿Restaurar los datos, decisiones y programa del caso? Descarga antes el proyecto si quieres conservar tus cambios.",
      )
    )
      return;
    setProject({
      ...initialProject(),
      sources: official,
      schedule: initialSchedule(analyze(official).tables["04"]),
    });
    setFilters({ area: "", family: "", equipment: "" });
    setMessage("Caso original restaurado.");
  }
  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    try {
      const incoming = await Promise.all(
        Array.from(files).map(async (f) => {
          if (f.size > 20 * 1024 * 1024)
            throw new Error(
              `${f.name}: máximo 20 MB por archivo en esta versión.`,
            );
          const text = await f.text(),
            role = detectRole(f.name, text);
          parseSource(role, { name: f.name, text });
          return [role, { name: f.name, text }] as const;
        }),
      );
      if (new Set(incoming.map((v) => v[0])).size !== incoming.length)
        throw new Error(
          "Hay dos archivos para una misma fuente. Carga el historial y el lote por separado.",
        );
      const added = Object.fromEntries(incoming);
      setProject((p) => {
        const sources = { ...p.sources, ...added };
        return {
          ...p,
          sources,
          withLot: added["00"] ? false : p.withLot,
          schedule: added["04"]
            ? initialSchedule(analyze(sources).tables["04"])
            : p.schedule,
        };
      });
      setMessage(
        `${incoming.length} archivo(s) cargado(s). Revisa las marcas y la versión de la fuente.`,
      );
      nav("Datos");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
      if (csvInput.current) csvInput.current.value = "";
    }
  }
  async function openProject(files: FileList | null) {
    try {
      const f = files?.[0];
      if (!f) return;
      if (f.size > 30 * 1024 * 1024)
        throw new Error("Proyecto demasiado grande: máximo 30 MB.");
      const loaded = importProject(await f.text());
      setProject(loaded);
      setFilters({ area: "", family: "", equipment: "" });
      setMessage("Proyecto abierto: fuentes y decisiones recuperadas.");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      if (projectInput.current) projectInput.current.value = "";
    }
  }
  function updateDecision(patch: Partial<Decision>) {
    setProject((p) => ({
      ...p,
      decisions: p.decisions.map((d, i) => {
        if (i !== decisionIndex) return d;
        const next = { ...d, ...patch };
        return branch(next) !== branch(d)
          ? {
              ...next,
              answers: ["pending", "pending", "pending", "pending", "pending"],
            }
          : next;
      }),
    }));
  }
  function setDriver(k: keyof Drivers, s: string) {
    setProject((p) => ({
      ...p,
      drivers: { ...p.drivers, [driverKey]: { ...drivers, [k]: nullable(s) } },
    }));
  }
  const scope =
    [filters.area, filters.family, filters.equipment]
      .filter(Boolean)
      .join(" / ") || "Todas las familias";
  const trend = monthly(selectedRows),
    activeOt = a.tables["04"].find(
      (r) => str(r, "OT_simulada") === project.ot.ot,
    ),
    activeOrder = schedule.orders.find((o) => o.id === project.ot.ot);
  const activeDecision = project.decisions.find(
    (d) => d.id === project.ot.modeId,
  );
  const missing = (roles: string[]) => roles.filter((k) => !project.sources[k]);
  function missingNotice(roles: string[]) {
    const absent = missing(roles);
    return absent.length ? (
      <Notice tone="amber">
        Faltan fuentes:{" "}
        {absent.map((k) => FILES.find((f) => f.key === k)?.file).join(", ")}.
        Carga los archivos para calcular esta sección.
      </Notice>
    ) : null;
  }
  const metricLabels = {
    count: "Avisos",
    downtime: "Detención (h)",
    cost: "Costo (CLP)",
  };
  const ranked = pareto(diagnosis.modes, metric),
    top = ranked.slice(0, 10),
    tail = ranked.slice(10),
    chartModes = tail.length
      ? [
          ...top,
          {
            name: "Otros",
            count: tail.reduce((s, m) => s + m.count, 0),
            downtime: tail.reduce((s, m) => s + m.downtime, 0),
            cost: tail.reduce((s, m) => s + m.cost, 0),
            mean: NaN,
            quadrant: "Cola agrupada",
            proportion: tail.reduce((s, m) => s + m.proportion, 0),
            cumulative: tail[tail.length - 1].cumulative,
          },
        ]
      : top;

  return (
    <div className="app-shell">
      <input
        ref={csvInput}
        aria-label="Importar archivos CSV"
        type="file"
        accept=".csv,text/csv"
        multiple
        hidden
        onChange={(e) => void upload(e.target.files)}
      />
      <input
        ref={projectInput}
        aria-label="Abrir proyecto JSON"
        type="file"
        accept=".json,application/json"
        hidden
        onChange={(e) => void openProject(e.target.files)}
      />
      {mobile && (
        <button
          className="sidebar-shade"
          aria-label="Cerrar menú"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={`sidebar ${mobile ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <Activity size={24} />
          </div>
          <div>
            Gestión de Activos<small>LABORATORIO ACT010-B</small>
          </div>
          <button
            className="mobile-close"
            aria-label="Cerrar menú"
            onClick={() => setMobile(false)}
          >
            <X />
          </button>
        </div>
        <div className="nav-label">ESPACIO DE TRABAJO</div>
        <nav aria-label="Secciones de la plataforma">
          {modes.map((m, i) => {
            const Icon = icons[i];
            return (
              <button
                key={m}
                aria-current={view === m ? "page" : undefined}
                className={view === m ? "active" : ""}
                onClick={() => nav(m)}
              >
                <Icon size={19} />
                {m}
                {view === m && <ChevronRight size={15} />}
              </button>
            );
          })}
        </nav>
        <div className="sidebar-footer">
          <div className="local-dot" />
          <div>
            Datos en tu navegador<small>Caso simulado · análisis 2025</small>
          </div>
          <p>Del CMMS a una intervención fundamentada.</p>
          <a
            href="https://github.com/alebadillla/gestion-activos-cmms"
            target="_blank"
            rel="noreferrer"
          >
            <GitBranch size={15} /> Código y documentación
          </a>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="menu-button"
              aria-label="Abrir menú"
              onClick={() => setMobile(true)}
            >
              <Menu />
            </button>
            <span>Gestión de activos</span>
            <ChevronRight size={14} />
            <strong>{view}</strong>
          </div>
          <div className="top-actions">
            <span className="case-status">
              <span /> {project.withLot ? "Base + lote" : "Caso base"}
            </span>
            <button
              className="button ghost compact"
              onClick={() => projectInput.current?.click()}
              title="Abrir proyecto"
            >
              <FolderOpen size={16} />
              <span>Abrir</span>
            </button>
            <button
              className="button ghost compact"
              onClick={() =>
                download(
                  "proyecto-gestion-activos.json",
                  JSON.stringify(project, null, 2),
                  "application/json",
                )
              }
            >
              <Download size={16} />
              <span>Guardar proyecto</span>
            </button>
          </div>
        </header>
        <main>
          <div className="page-intro">
            <div>
              <div className="eyebrow">ACT010-B / DEL DATO A LA DECISIÓN</div>
              <h1>{view === "Resumen" ? "Diagnóstico de activos" : view}</h1>
              <p>{subtitles[view]}</p>
            </div>
            <div className="intro-actions">
              <button
                className="button secondary"
                onClick={() => {
                  if (project.withLot)
                    setMessage(
                      "El lote ya está activo: sus registros no se suman de nuevo.",
                    );
                  else setProject((p) => ({ ...p, withLot: true }));
                }}
                disabled={!project.sources["07"]}
              >
                <Activity size={16} />
                {project.withLot
                  ? "Revisar lote activo"
                  : "Agregar lote de prueba"}
              </button>
              <button
                className="button primary"
                onClick={() => csvInput.current?.click()}
              >
                <Upload size={16} />
                Cargar CSV
              </button>
            </div>
          </div>
          {busy && <Notice>Preparando los datos del caso…</Notice>}
          {error && (
            <div className="notice red" role="alert">
              <CircleAlert size={18} />
              <div>{error}</div>
              <button aria-label="Cerrar error" onClick={() => setError("")}>
                <X size={16} />
              </button>
            </div>
          )}
          {message && (
            <div className="toast" role="status">
              <CheckCircle2 size={17} />
              {message}
              <button
                onClick={() => setMessage("")}
                aria-label="Cerrar mensaje"
              >
                <X size={15} />
              </button>
            </div>
          )}
          {["Resumen", "Malos actores", "Datos"].includes(view) && (
            <div className="filter-bar">
              <div className="filter-title">
                <BarChart3 size={16} /> Alcance del diagnóstico
              </div>
              <label>
                Área
                <select
                  aria-label="Filtrar por área"
                  value={filters.area}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, area: e.target.value }))
                  }
                >
                  <option value="">Todas las áreas</option>
                  {unique(a.cohort, "Área")
                    .sort()
                    .map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                </select>
              </label>
              <label>
                Familia
                <select
                  aria-label="Filtrar por familia"
                  value={filters.family}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, family: e.target.value }))
                  }
                >
                  <option value="">Todas las familias</option>
                  {unique(a.cohort, "Tipo_equipo")
                    .sort()
                    .map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                </select>
              </label>
              <label>
                Equipo
                <select
                  aria-label="Filtrar por equipo"
                  value={filters.equipment}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, equipment: e.target.value }))
                  }
                >
                  <option value="">Todos los equipos</option>
                  {unique(a.cohort, "Equipo")
                    .sort()
                    .map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                </select>
              </label>
              <button
                className="icon-button"
                aria-label="Limpiar filtros"
                title="Limpiar filtros"
                onClick={() =>
                  setFilters({ area: "", family: "", equipment: "" })
                }
              >
                <RotateCcw size={17} />
              </button>
            </div>
          )}

          {view === "Resumen" && (
            <>
              {missingNotice(["00"])}
              <div className="stat-grid">
                <div className="stat-card">
                  <span>Avisos cerrados</span>
                  <strong data-testid="cohort-count">
                    {nf(summary.count, 0)}
                  </strong>
                  <small>
                    <span className="small-dot" /> Correctivos no planificados ·
                    2025
                  </small>
                </div>
                <div className="stat-card">
                  <span>Detención registrada</span>
                  <strong data-testid="cohort-downtime">
                    {nf(summary.downtime)}
                    <em> h</em>
                  </strong>
                  <small>Misma cohorte y alcance seleccionado</small>
                </div>
                <div className="stat-card">
                  <span>Costo de correctivos</span>
                  <strong className="money-stat" data-testid="cohort-cost">
                    {money(summary.cost)}
                  </strong>
                  <small>CLP · costo total registrado</small>
                </div>
                <div className="stat-card">
                  <span>Disponibilidad del piloto</span>
                  <strong>{pct(pilot?.availability ?? NaN)}</strong>
                  <small>
                    {pilot?.equipment ?? "Sin fuente"} · parte de operación
                  </small>
                </div>
              </div>
              <div className="dashboard-main">
                <Panel
                  title="Cómo se distribuyen las fallas"
                  subtitle={`Creación 2025 · ${scope}`}
                  action={
                    <Badge>
                      {project.withLot
                        ? "Actualizado con lote"
                        : "Cohorte cerrada"}
                    </Badge>
                  }
                >
                  <Chart
                    data={[
                      {
                        type: "bar",
                        x: trend.map((t) => t.month),
                        y: trend.map((t) => t.count),
                        name: "Avisos",
                        marker: { color: "#09658a" },
                        hovertemplate: "%{x}: %{y} avisos<extra></extra>",
                      },
                      {
                        type: "scatter",
                        mode: "lines+markers",
                        x: trend.map((t) => t.month),
                        y: trend.map((t) => t.downtime),
                        name: "Detención (h)",
                        yaxis: "y2",
                        line: { color: "#d4a22d", width: 2.5 },
                        marker: { size: 4 },
                      },
                    ]}
                    layout={{
                      yaxis: {
                        title: { text: "Avisos" },
                        gridcolor: "#edf1f4",
                        rangemode: "tozero",
                      },
                      yaxis2: {
                        title: { text: "Horas" },
                        overlaying: "y",
                        side: "right",
                        showgrid: false,
                        rangemode: "tozero",
                        dtick: Math.max(
                          10,
                          Math.ceil(
                            Math.max(...trend.map((t) => t.downtime)) / 4 / 10,
                          ) * 10,
                        ),
                      },
                    }}
                  />
                  <div className="panel-foot">
                    <span>
                      Consulta los registros detrás de cada resultado.
                    </span>
                    <button
                      className="text-button"
                      onClick={() => nav("Malos actores")}
                    >
                      Explorar diagnóstico <ArrowRight size={15} />
                    </button>
                  </div>
                </Panel>
                <section className="decision-hero">
                  <div className="eyebrow">DE LA PRIORIDAD A LA ACCIÓN</div>
                  <div className="hero-icon">
                    <ShieldCheck size={25} />
                  </div>
                  <h2>{project.decisions[0].equipment}</h2>
                  <div className="hero-mode">{project.decisions[0].mode}</div>
                  <Badge tone="gold">
                    {crit.find(
                      (c) =>
                        key(c.equipment) ===
                        key(project.decisions[0].equipment),
                    )?.className ?? "Revisar contexto"}
                  </Badge>
                  <p>{project.decisions[0].action}</p>
                  <div className="hero-rule">
                    {rcm(project.decisions[0]).result}
                    <small>Contexto y supuestos técnicos por validar.</small>
                  </div>
                  <button
                    className="button hero-button"
                    onClick={() => nav("Criticidad y RCM")}
                  >
                    Revisar la decisión <ArrowRight size={16} />
                  </button>
                </section>
              </div>
              <div className="dashboard-bottom">
                <Panel
                  title="La fuente, a la vista"
                  subtitle="Control sobre el historial completo"
                >
                  <div className="quality-summary">
                    {[
                      ["Registros recibidos", a.original.length],
                      ["Base tratada", a.treated.length],
                      ["Cronología invertida", a.excluded.length],
                      ["Duplicados exactos", a.duplicates.length],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <span>{label}</span>
                        <strong>{nf(Number(value), 0)}</strong>
                      </div>
                    ))}
                  </div>
                  <button className="text-button" onClick={() => nav("Datos")}>
                    Ver controles y motivos <ArrowRight size={15} />
                  </button>
                </Panel>
                <Panel
                  title="Un plan que cabe en la semana"
                  subtitle="5-9 de enero de 2026 · caso simulado"
                >
                  <div className="plan-numbers">
                    <strong>
                      {schedule.selected}
                      <small>OT programadas</small>
                    </strong>
                    <strong>
                      {nf(schedule.hours, 0)}
                      <small>HH comprometidas</small>
                    </strong>
                  </div>
                  <Badge tone={schedule.valid ? "green" : "red"}>
                    {schedule.valid
                      ? "Restricciones comprobadas"
                      : "Revisar restricciones"}
                  </Badge>
                  <button
                    className="text-button"
                    onClick={() => nav("Planificación")}
                  >
                    Ver programa <ArrowRight size={15} />
                  </button>
                </Panel>
                <Panel
                  title="Comprobar antes de concluir"
                  subtitle="Excel y plataforma, con la misma base"
                >
                  <div className="validation-count">
                    <CheckCircle2 size={28} />
                    <strong>
                      {checks.filter((c) => c.passed).length}
                      <span> / {checks.length}</span>
                    </strong>
                  </div>
                  <p className="muted">
                    Controles concordantes con la referencia{" "}
                    {officialMatch
                      ? "del caso."
                      : "aplicable; revisa las fuentes."}
                  </p>
                  <button
                    className="text-button"
                    onClick={() => nav("Validación")}
                  >
                    Ver concordancia <ArrowRight size={15} />
                  </button>
                </Panel>
              </div>
            </>
          )}

          {view === "Datos" && (
            <>
              <Panel
                title="Archivos de entrada"
                subtitle="Los originales se conservan; la limpieza crea una base de trabajo."
                action={
                  <button
                    className="button secondary compact"
                    onClick={restore}
                  >
                    <RotateCcw size={15} />
                    Restaurar caso
                  </button>
                }
              >
                <div className="source-grid">
                  {FILES.map((f) => (
                    <div key={f.key} className="source-card">
                      <div className="source-index">{f.key}</div>
                      <div>
                        <strong>{f.file}</strong>
                        <small>
                          {project.sources[f.key]?.name ?? "Archivo pendiente"}{" "}
                          · {nf(a.tables[f.key].length, 0)} filas
                        </small>
                      </div>
                      <Badge tone={project.sources[f.key] ? "green" : "amber"}>
                        {project.sources[f.key] ? "Disponible" : "Falta"}
                      </Badge>
                    </div>
                  ))}
                </div>
              </Panel>
              <div className="mini-grid">
                {[
                  ["Recibidos", a.original.length],
                  ["Duplicados", a.duplicates.length],
                  ["Excluidos por fechas", a.excluded.length],
                  ["Tratados", a.treated.length],
                  ["Pendientes del análisis", a.pending.length],
                ].map(([l, v]) => (
                  <div className="mini-stat" key={l}>
                    <span>{l}</span>
                    <strong>{nf(Number(v), 0)}</strong>
                  </div>
                ))}
              </div>
              <Notice>
                El fin anterior al inicio excluye la fila de la base tratada. La
                detención mayor que la duración se marca y conserva en la
                cohorte principal. Los pendientes son correctivos candidatos sin
                cierre elegible al corte, no todos los registros sin fecha de
                fin.
              </Notice>
              {!!a.conflicts.length && (
                <Notice tone="red">
                  Un aviso tiene modos incompatibles: {a.conflicts.join(", ")}.
                  Resuelve la asignación antes de interpretar los totales por
                  modo.
                </Notice>
              )}
              <Panel
                title="Marcas de calidad, original y tratado"
                subtitle="Las marcas son diagnósticos de fuente; las discrepancias conservadas requieren interpretación"
              >
                <Table
                  search={false}
                  headers={["Control", "Original", "Tratado", "Cohorte"]}
                  rows={[
                    [
                      "Detención mayor que duración",
                      ...[a.original, a.treated, a.cohort].map((rs) =>
                        nf(
                          rs.filter(
                            (r) =>
                              num(r, "Downtime_h") > num(r, "Duración_OT_h"),
                          ).length,
                          0,
                        ),
                      ),
                    ],
                    [
                      "Inicio y fin iguales",
                      ...[a.original, a.treated, a.cohort].map((rs) =>
                        nf(
                          rs.filter(
                            (r) =>
                              Number.isFinite(num(r, "Fecha_inicio")) &&
                              num(r, "Fecha_inicio") === num(r, "Fecha_fin"),
                          ).length,
                          0,
                        ),
                      ),
                    ],
                    [
                      "Sin fecha de fin",
                      ...[a.original, a.treated, a.cohort].map((rs) =>
                        nf(rs.filter((r) => r.v.Fecha_fin === null).length, 0),
                      ),
                    ],
                    [
                      "Avisos distintos no vacíos",
                      ...[a.original, a.treated, a.cohort].map((rs) =>
                        nf(unique(rs, "Aviso").length, 0),
                      ),
                    ],
                  ]}
                />
                {!!a.otConflicts.length && (
                  <Notice tone="amber">
                    OT repetidas con datos distintos: {a.otConflicts.join(", ")}
                    . Se conservan para revisión y no se eliminan por compartir
                    ID.
                  </Notice>
                )}
              </Panel>
              <Panel
                title="Registros y trazabilidad"
                subtitle={`Los filtros del diagnóstico se aplican al detalle de cohorte: ${scope}`}
                action={
                  <button
                    className="button secondary compact"
                    onClick={() => {
                      const rows =
                        dataKind === "cohort"
                          ? selectedRows
                          : ((a as unknown as Record<string, Row[]>)[
                              dataKind
                            ] ?? []);
                      csv("registros-" + dataKind + ".csv", sourceRows(rows));
                    }}
                  >
                    <ArrowDownToLine size={16} />
                    Descargar tabla
                  </button>
                }
              >
                <div className="tab-row">
                  {[
                    ["original", "Originales"],
                    ["treated", "Tratados"],
                    ["cohort", "Cohorte"],
                    ["pending", "Pendientes"],
                    ["excluded", "Excluidos"],
                    ["duplicates", "Duplicados"],
                    ["observed", "Observados"],
                  ].map(([k, l]) => (
                    <button
                      key={k}
                      className={dataKind === k ? "selected" : ""}
                      onClick={() => setDataKind(k)}
                    >
                      {l}
                    </button>
                  ))}
                </div>
                <RecordTable
                  rows={
                    dataKind === "cohort"
                      ? selectedRows
                      : (
                          (a as unknown as Record<string, Row[]>)[dataKind] ??
                          []
                        ).map((r) =>
                          dataKind === "excluded"
                            ? {
                                ...r,
                                issues: ["Fin anterior al inicio", ...r.issues],
                              }
                            : r,
                        )
                  }
                />
              </Panel>
              <Panel
                title="Diccionario de los adjuntos"
                subtitle="Campos originales esperados para reconocer cada archivo"
              >
                <details>
                  <summary>Consultar columnas por fuente</summary>
                  {FILES.map((f) => (
                    <div className="dictionary" key={f.key}>
                      <h3>{f.file}</h3>
                      <p>{f.fields.join(" · ")}</p>
                    </div>
                  ))}
                </details>
              </Panel>
            </>
          )}

          {view === "Indicadores" && (
            <>
              {missingNotice(["01", "02", "03"])}
              <Notice>
                Confiabilidad: fallas confirmadas por ocurrencia en 2025,
                incluso abiertas, y exposición de los mismos equipos. El
                historial de avisos cerrados alimenta otra población. Un
                denominador ausente o cero se presenta como No estimable.
              </Notice>
              <Panel
                title="Indicadores de los seis pilotos"
                subtitle="CSV 02: exposición mensual / CSV 03: fallas confirmadas"
                action={
                  <button
                    className="button secondary compact"
                    onClick={() =>
                      csv(
                        "indicadores-pilotos.csv",
                        pilots.map(({ master, events, part, ...p }) => p),
                      )
                    }
                  >
                    <Download size={16} />
                    Descargar
                  </button>
                }
              >
                <Table
                  headers={[
                    "Equipo",
                    "Requeridas h",
                    "Marcha h",
                    "Indisponibles h",
                    "Fallas",
                    "Fallas / 1.000 h",
                    "MTBF h",
                    "Disponibilidad",
                  ]}
                  rows={pilots.map((p) => [
                    p.equipment,
                    nf(p.required),
                    nf(p.run),
                    nf(p.down),
                    nf(p.count, 0),
                    nf(p.rate, 4),
                    nf(p.mtbf, 2),
                    pct(p.availability),
                  ])}
                />
              </Panel>
              <Panel
                title="La exposición detrás del indicador"
                subtitle="Fuente y unidad visibles para cada piloto"
              >
                <label className="inline-select">
                  Piloto
                  <select
                    value={pilot?.equipment ?? ""}
                    onChange={(e) => setPilotId(e.target.value)}
                  >
                    {pilots.map((p) => (
                      <option key={p.equipment}>{p.equipment}</option>
                    ))}
                  </select>
                </label>
                <div className="formula-grid">
                  <div>
                    <span>Tasa de fallas</span>
                    <code>1.000 × fallas / horas de marcha</code>
                    <strong>
                      {nf(pilot?.rate ?? NaN, 4)} fallas / 1.000 h
                    </strong>
                    <small>
                      {nf(pilot?.count ?? NaN, 0)} / {nf(pilot?.run ?? NaN)} h
                    </small>
                  </div>
                  <div>
                    <span>MTBF</span>
                    <code>Horas de marcha / fallas</code>
                    <strong>{nf(pilot?.mtbf ?? NaN, 2)} h</strong>
                    <small>Conteo por Aviso distinto, ocurrencia 2025.</small>
                  </div>
                  <div>
                    <span>Disponibilidad</span>
                    <code>1 - indisponibles / requeridas</code>
                    <strong>{pct(pilot?.availability ?? NaN)}</strong>
                    <small>
                      1 - {nf(pilot?.down ?? NaN)} /{" "}
                      {nf(pilot?.required ?? NaN)}
                    </small>
                  </div>
                </div>
                <Table
                  headers={[
                    "Mes",
                    "Horas requeridas",
                    "Horas marcha",
                    "Indisponibilidad en ventana",
                  ]}
                  rows={(pilot?.part ?? []).map((r) => [
                    str(r, "Mes"),
                    nf(num(r, "Horas_requeridas")),
                    nf(num(r, "Horas_marcha")),
                    nf(num(r, "Horas_indisponibles_en_ventana")),
                  ])}
                />
                <details>
                  <summary>
                    Ver los eventos confirmados que alimentan el numerador
                  </summary>
                  <Table
                    headers={[
                      "Aviso",
                      "OT",
                      "Equipo",
                      "Ocurrencia",
                      "Modo",
                      "Estado al corte",
                      "Origen",
                    ]}
                    rows={(pilot?.events ?? []).map((r) => [
                      str(r, "Aviso"),
                      str(r, "OT"),
                      str(r, "Equipo"),
                      dateISO(num(r, "Fecha_hora_ocurrencia")),
                      str(r, "Modo_falla"),
                      str(r, "Estado_al_corte"),
                      `${r.source}:${r.line}`,
                    ])}
                  />
                </details>
              </Panel>
              <Panel
                title="Distribución del trabajo de mantenimiento"
                subtitle="OT creadas y cerradas en 2025, sobre la base tratada; incluye correctivos planificados y otros tipos"
              >
                <Table
                  headers={[
                    "Tipo",
                    "OT",
                    "Detención h",
                    "HH",
                    "Costo CLP",
                    "Proporción costo",
                    "Media h/OT",
                    "Costo por OT",
                  ]}
                  rows={maintenanceSummary(a).map((t) => [
                    t.type,
                    nf(t.count, 0),
                    nf(t.downtime),
                    nf(t.hh),
                    money(t.cost),
                    pct(t.costShare),
                    nf(t.meanDown, 3),
                    money(t.meanCost),
                  ])}
                />
                <p className="caption">
                  Cohorte correctiva no planificada: detención media{" "}
                  {nf(a.metrics.downtime / a.metrics.count, 4)} h/aviso y costo
                  medio {money(a.metrics.cost / a.metrics.count)} por aviso. Los
                  tipos usan otra población declarada.
                </p>
              </Panel>
              <Panel
                title="Detalle mensual de la cohorte"
                subtitle="Mes de creación en 2025; fuente, cohorte y corte sin filtros del diagnóstico"
              >
                <Table
                  search={false}
                  headers={["Mes", "Avisos", "Detención h", "Costo CLP"]}
                  rows={monthly(a.cohort).map((t) => [
                    t.month,
                    nf(t.count, 0),
                    nf(t.downtime),
                    money(t.cost),
                  ])}
                />
              </Panel>
            </>
          )}

          {view === "Malos actores" && (
            <>
              {missingNotice(["00"])}
              <div className="section-actions">
                <Badge>{scope}</Badge>
                <button
                  className="button secondary compact"
                  onClick={() =>
                    setFilters({
                      area: "",
                      family: "Bomba centrífuga",
                      equipment: "",
                    })
                  }
                >
                  Contrastar bombas centrífugas
                </button>
              </div>
              <Panel
                title="Tres criterios, distintas prioridades"
                subtitle="Barras: valor por modo / línea: acumulado sobre el total del alcance"
              >
                <div className="tab-row">
                  {(["count", "downtime", "cost"] as const).map((m) => (
                    <button
                      key={m}
                      className={metric === m ? "selected" : ""}
                      onClick={() => setMetric(m)}
                    >
                      {metricLabels[m]}
                    </button>
                  ))}
                </div>
                <Chart
                  height={370}
                  data={[
                    {
                      type: "bar",
                      x: chartModes.map((m) => m.name),
                      y: chartModes.map((m) => m[metric]),
                      name: metricLabels[metric],
                      marker: { color: "#0a678c" },
                      hovertemplate: "%{x}<br>%{y:,.2f}<extra></extra>",
                    },
                    {
                      type: "scatter",
                      mode: "lines+markers",
                      x: chartModes.map((m) => m.name),
                      y: chartModes.map((m) => m.cumulative),
                      yaxis: "y2",
                      name: "Acumulado",
                      line: { color: "#d2a134", width: 2.5 },
                      marker: { size: 4 },
                      hovertemplate: "%{y:.1%}<extra></extra>",
                    },
                  ]}
                  layout={{
                    margin: { t: 32, b: 135, l: 72, r: 58 },
                    xaxis: { tickangle: -28, automargin: true },
                    yaxis: {
                      title: { text: metricLabels[metric] },
                      gridcolor: "#edf1f4",
                      rangemode: "tozero",
                    },
                    yaxis2: {
                      range: [0, 1],
                      tickformat: ".0%",
                      tickmode: "array",
                      tickvals: [0, 0.2, 0.4, 0.6, 0.8, 1],
                      overlaying: "y",
                      side: "right",
                      showgrid: false,
                    },
                  }}
                />
                <p className="caption">
                  Vista resumida de 10 modos y, si corresponde, Otros. La tabla
                  conserva el ranking completo y los acumulados del mismo total.
                </p>
                <Table
                  headers={[
                    "Modo",
                    "Avisos",
                    "Detención h",
                    "Costo CLP",
                    "Participación",
                    "Acumulado",
                  ]}
                  rows={ranked.map((m) => [
                    m.name,
                    nf(m.count, 0),
                    nf(m.downtime),
                    money(m.cost),
                    pct(m.proportion),
                    pct(m.cumulative),
                  ])}
                />
              </Panel>
              <Panel
                title="Jack Knife: frecuencia e impacto por evento"
                subtitle="Cortes calculados con la misma población y ejes logarítmicos reales"
                action={
                  <div className="cut-labels">
                    <Badge>N/Q = {nf(diagnosis.cutN, 4)}</Badge>
                    <Badge>D/N = {nf(diagnosis.cutD, 4)} h</Badge>
                  </div>
                }
              >
                <Chart
                  height={410}
                  data={[
                    {
                      type: "scatter",
                      mode: "markers",
                      x: diagnosis.modes
                        .filter((m) => m.count > 0 && m.mean > 0)
                        .map((m) => m.count),
                      y: diagnosis.modes
                        .filter((m) => m.count > 0 && m.mean > 0)
                        .map((m) => m.mean),
                      text: diagnosis.modes
                        .filter((m) => m.count > 0 && m.mean > 0)
                        .map((m) => m.name + "<br>" + m.quadrant),
                      marker: {
                        color: "#086889",
                        size: 10,
                        line: { width: 1.5, color: "white" },
                      },
                      hovertemplate:
                        "%{text}<br>%{x} avisos<br>%{y:.3f} h/aviso<extra></extra>",
                      showlegend: false,
                    },
                  ]}
                  layout={{
                    xaxis: logAxis(
                      diagnosis.modes.map((m) => m.count),
                      "Avisos por modo (log10)",
                    ),
                    yaxis: logAxis(
                      diagnosis.modes.map((m) => m.mean),
                      "Detención media h/aviso (log10)",
                    ),
                    shapes:
                      Number.isFinite(diagnosis.cutN) &&
                      Number.isFinite(diagnosis.cutD)
                        ? [
                            {
                              type: "line",
                              xref: "x",
                              yref: "paper",
                              x0: diagnosis.cutN,
                              x1: diagnosis.cutN,
                              y0: 0,
                              y1: 1,
                              line: { color: "#d4a22d", dash: "dash" },
                            },
                            {
                              type: "line",
                              xref: "paper",
                              yref: "y",
                              x0: 0,
                              x1: 1,
                              y0: diagnosis.cutD,
                              y1: diagnosis.cutD,
                              line: { color: "#d4a22d", dash: "dash" },
                            },
                          ]
                        : [],
                  }}
                />
                <p className="caption">
                  N={nf(summary.count, 0)} avisos; Q={nf(summary.modes, 0)}{" "}
                  modos; D={nf(summary.downtime)} h. Igualdad con el corte se
                  clasifica del lado alto.{" "}
                  {
                    diagnosis.modes.filter((m) => !(m.count > 0 && m.mean > 0))
                      .length
                  }{" "}
                  modos no representables en escala logarítmica.
                </p>
                <Table
                  headers={[
                    "Modo",
                    "Frecuencia",
                    "Detención media h",
                    "Cuadrante",
                  ]}
                  rows={[...diagnosis.modes]
                    .sort((a, b) => b.count - a.count)
                    .map((m) => [
                      m.name,
                      nf(m.count, 0),
                      nf(m.mean, 3),
                      <Badge
                        tone={
                          m.quadrant === "Frecuente y prolongado"
                            ? "amber"
                            : "blue"
                        }
                      >
                        {m.quadrant}
                      </Badge>,
                    ])}
                />
                <label className="inline-select">
                  Consultar registros de un modo
                  <select
                    value={selectedMode}
                    onChange={(e) => setSelectedMode(e.target.value)}
                  >
                    <option value="">Selecciona un modo</option>
                    {diagnosis.modes.map((m) => (
                      <option key={m.name}>{m.name}</option>
                    ))}
                  </select>
                </label>
                {selectedMode && (
                  <RecordTable
                    rows={selectedRows.filter(
                      (r) => str(r, "Modo_falla") === selectedMode,
                    )}
                  />
                )}
              </Panel>
            </>
          )}

          {view === "Criticidad y RCM" && (
            <>
              {missingNotice(["01", "03"])}
              <Panel
                title="Consecuencias y frecuencia del escenario"
                subtitle="Riesgo = frecuencia × máximo de seguridad, ambiente y producción"
              >
                <Table
                  headers={[
                    "Equipo",
                    "Escenario",
                    "A/B/C",
                    "Eventos",
                    "Nivel F",
                    "Seg.",
                    "Amb.",
                    "Prod.",
                    "Riesgo",
                    "Clase",
                    "Escalamiento",
                  ]}
                  rows={crit.map((c) => [
                    c.equipment,
                    c.mode,
                    c.abc,
                    nf(c.count, 0),
                    nf(c.frequency, 0),
                    nf(c.safety, 0),
                    nf(c.environment, 0),
                    nf(c.production, 0),
                    nf(c.risk, 0),
                    <Badge
                      tone={
                        c.risk >= 16 ? "red" : c.risk >= 10 ? "amber" : "blue"
                      }
                    >
                      {c.className}
                    </Badge>,
                    c.escalate
                      ? "Revisión técnica requerida"
                      : "Sin umbral automático",
                  ])}
                />
                <p className="caption">
                  0 eventos → F1; 1 → F2; 2 → F3; 3-4 → F4; ≥5 → F5. Riesgo: 1-4
                  bajo, 5-9 medio, 10-15 alto, 16-25 crítico. Seguridad o
                  ambiente 5 exige escalamiento; un ranking histórico no
                  sustituye ese control.
                </p>
              </Panel>
              <Notice tone="amber">
                FMECA y RCM contienen una solución didáctica editable. S00
                supone consecuencia operacional contenida. S01-S03 son hipótesis
                de P-F, respuesta e intervalo, sin mediciones en los CSV. Una
                ruta calculada no acredita por sí sola la eficacia de la tarea.
              </Notice>
              <Panel
                title="FMECA y decisión RCM II"
                subtitle="IDs conservados en la acción, OT y seguimiento"
                action={
                  <a
                    className="button secondary compact"
                    href={BASE + "material/Diagrama_RCM_II.pdf"}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <BookOpen size={15} />
                    Diagrama del curso
                  </a>
                }
              >
                <div className="tab-row">
                  {project.decisions.map((d, i) => (
                    <button
                      key={d.id}
                      className={i === decisionIndex ? "selected" : ""}
                      onClick={() => setDecisionIndex(i)}
                    >
                      {d.id} · {d.mode}
                    </button>
                  ))}
                </div>
                <div className="form-grid">
                  <Field label="ID del modo" value={decision.id} readOnly />
                  <Field
                    label="Equipo"
                    value={decision.equipment}
                    onChange={(s) => updateDecision({ equipment: s })}
                  />
                  <Field
                    label="Modo de falla"
                    value={decision.mode}
                    onChange={(s) => updateDecision({ mode: s })}
                  />
                  {(
                    [
                      ["Función y estándar", "functionText"],
                      ["Falla funcional", "functionalFailure"],
                      ["Efecto y contexto", "effect"],
                      ["Controles y antecedentes", "controls"],
                      ["Fuente y supuestos", "evidence"],
                    ] as const
                  ).map(([l, k]) => (
                    <Field
                      key={k}
                      label={l}
                      value={decision[k]}
                      onChange={(s) => updateDecision({ [k]: s })}
                      area
                    />
                  ))}
                </div>
                <h3 className="subsection">Clasificar la consecuencia</h3>
                <div className="form-grid">
                  <AnswerField
                    label="H. ¿Es evidente al operador?"
                    value={decision.evident}
                    onChange={(v) => updateDecision({ evident: v })}
                  />
                  <AnswerField
                    label="S. ¿Consecuencia de seguridad?"
                    value={decision.safety}
                    onChange={(v) => updateDecision({ safety: v })}
                  />
                  <AnswerField
                    label="E. ¿Consecuencia ambiental?"
                    value={decision.environment}
                    onChange={(v) => updateDecision({ environment: v })}
                  />
                  <AnswerField
                    label="O. ¿Afecta la capacidad operacional?"
                    value={decision.operational}
                    onChange={(v) => updateDecision({ operational: v })}
                  />
                </div>
                <div className="route-strip">
                  <Badge>Rama {route.branch}</Badge>
                  <span>{route.trace.join(" → ")}</span>
                </div>
                <h3 className="subsection">
                  Seleccionar tarea o acción por defecto
                </h3>
                <div className="form-grid">
                  {questions(route.branch)
                    .slice(0, route.visible || 1)
                    .map((q, i) => (
                      <AnswerField
                        key={q.code}
                        label={q.code + ". " + q.label}
                        value={decision.answers[i] ?? "pending"}
                        onChange={(v) => {
                          const answers = [...decision.answers];
                          answers[i] = v;
                          updateDecision({ answers });
                        }}
                      />
                    ))}
                </div>
                <div className="decision-result">
                  <ShieldCheck size={22} />
                  <div>
                    <small>Salida de la ruta</small>
                    <strong>{route.result}</strong>
                  </div>
                  <Badge tone={route.complete ? "blue" : "amber"}>
                    {route.complete ? "Fundamento por revisar" : "Pendiente"}
                  </Badge>
                </div>
                <div className="form-grid">
                  {(
                    [
                      ["Justificación de las respuestas", "justification"],
                      ["Tarea o acción de ingeniería", "action"],
                      ["Intervalo o disparador y fundamento", "interval"],
                      ["Responsable", "owner"],
                      ["Criterio de aceptación", "acceptance"],
                      ["Estado de validación y control", "validation"],
                    ] as const
                  ).map(([l, k]) => (
                    <Field
                      key={k}
                      label={l}
                      value={decision[k]}
                      onChange={(s) => updateDecision({ [k]: s })}
                      area
                    />
                  ))}
                </div>
                {route.result === "Tarea a condición" && (
                  <>
                    <h3 className="subsection">
                      Comprobar el margen supuesto P-F
                    </h3>
                    <div className="form-grid">
                      <Field
                        label="P-F supuesto (h)"
                        type="number"
                        value={decision.pf}
                        onChange={(s) => updateDecision({ pf: s })}
                      />
                      <Field
                        label="Respuesta supuesta (h)"
                        type="number"
                        value={decision.response}
                        onChange={(s) => updateDecision({ response: s })}
                      />
                      <Field
                        label="Intervalo piloto supuesto (h)"
                        type="number"
                        value={decision.pilotInterval}
                        onChange={(s) => updateDecision({ pilotInterval: s })}
                      />
                    </div>
                    <Notice
                      tone={
                        pfStatus(decision).startsWith("Intervalo y")
                          ? "blue"
                          : "amber"
                      }
                    >
                      {pfStatus(decision)}
                    </Notice>
                  </>
                )}
              </Panel>
            </>
          )}

          {view === "Planificación" && (
            <>
              {missingNotice(["04", "05"])}
              <Panel
                title="Backlog por especialidad"
                subtitle="Cartera pendiente y lista / capacidad neta de la misma especialidad"
              >
                <Table
                  search={false}
                  headers={[
                    "Especialidad",
                    "HH pendientes",
                    "HH listas",
                    "Capacidad HH/sem.",
                    "Backlog semanas",
                    "Listo semanas",
                  ]}
                  rows={back.map((b) => [
                    b.specialty,
                    nf(b.hours),
                    nf(b.readyHours),
                    nf(b.capacity),
                    nf(b.weeks, 4),
                    nf(b.readyWeeks, 4),
                  ])}
                />
              </Panel>
              <Panel
                title="Programa semanal editable"
                subtitle="Semana simulada del 5 al 9 de enero de 2026"
                action={
                  <Badge tone={schedule.valid ? "green" : "red"}>
                    {schedule.selected} OT · {nf(schedule.hours, 0)} HH ·{" "}
                    {schedule.valid ? "Factible" : "Revisar"}
                  </Badge>
                }
              >
                <div className="schedule-list">
                  {schedule.orders.map((o) => (
                    <div
                      className={`schedule-row ${o.selected ? "chosen" : ""}`}
                      key={o.id}
                    >
                      <label className="select-ot">
                        <input
                          type="checkbox"
                          aria-label={"Programar " + o.id}
                          checked={o.selected}
                          onChange={(e) =>
                            setProject((p) => ({
                              ...p,
                              schedule: {
                                ...p.schedule,
                                [o.id]: {
                                  ...(p.schedule[o.id] ?? {
                                    date: dateISO(num(o.row, "Fecha_ventana")),
                                    start: timeLabel(num(o.row, "Desde")),
                                    reason: "",
                                  }),
                                  selected: e.target.checked,
                                },
                              },
                            }))
                          }
                        />
                        <strong>{o.id}</strong>
                        <span>{str(o.row, "Equipo")}</span>
                      </label>
                      <div className="order-info">
                        <strong>{str(o.row, "Alcance_preliminar")}</strong>
                        <small>
                          {o.specialty} · {nf(num(o.row, "Duracion_h"))} h ·{" "}
                          {nf(num(o.row, "Tecnicos_simultaneos"), 0)} técnicos ·{" "}
                          {nf(num(o.row, "HH_pendientes"), 0)} HH
                        </small>
                        <small>
                          Ventana: {dateISO(num(o.row, "Fecha_ventana"))}{" "}
                          {timeLabel(num(o.row, "Desde"))}-
                          {timeLabel(num(o.row, "Hasta"))} · Plazo:{" "}
                          {dateISO(num(o.row, "Fecha_limite"))}
                        </small>
                      </div>
                      <div className="order-controls">
                        <label>
                          Fecha
                          <input
                            type="date"
                            value={o.date}
                            aria-label={"Fecha " + o.id}
                            onChange={(e) =>
                              setProject((p) => ({
                                ...p,
                                schedule: {
                                  ...p.schedule,
                                  [o.id]: {
                                    ...p.schedule[o.id],
                                    date: e.target.value,
                                  },
                                },
                              }))
                            }
                          />
                        </label>
                        <label>
                          Inicio
                          <input
                            type="time"
                            value={
                              o.selected
                                ? timeLabel(o.start)
                                : (project.schedule[o.id]?.start ?? "")
                            }
                            aria-label={"Inicio " + o.id}
                            onChange={(e) =>
                              setProject((p) => ({
                                ...p,
                                schedule: {
                                  ...p.schedule,
                                  [o.id]: {
                                    ...p.schedule[o.id],
                                    start: e.target.value,
                                  },
                                },
                              }))
                            }
                          />
                        </label>
                        <span>Fin {timeLabel(o.end) || "—"}</span>
                      </div>
                      <div className="order-status">
                        {o.selected ? (
                          <Badge tone={o.violations.length ? "red" : "green"}>
                            {o.violations.length
                              ? o.violations.join(" · ")
                              : "Cumple restricciones"}
                          </Badge>
                        ) : (
                          <>
                            <Badge
                              tone={
                                [
                                  "Materiales_listos",
                                  "Permisos_listos",
                                  "Alcance_listo",
                                ].every((f) => str(o.row, f) === "Sí")
                                  ? "blue"
                                  : "amber"
                              }
                            >
                              {[
                                "Materiales_listos",
                                "Permisos_listos",
                                "Alcance_listo",
                              ].every((f) => str(o.row, f) === "Sí")
                                ? "Diferida"
                                : "Retenida"}
                            </Badge>
                            <input
                              aria-label={"Motivo " + o.id}
                              placeholder="Motivo y acción pendiente"
                              value={o.reason}
                              onChange={(e) =>
                                setProject((p) => ({
                                  ...p,
                                  schedule: {
                                    ...p.schedule,
                                    [o.id]: {
                                      ...p.schedule[o.id],
                                      reason: e.target.value,
                                    },
                                  },
                                }))
                              }
                            />
                          </>
                        )}
                        {crit.find(
                          (c) => key(c.equipment) === key(str(o.row, "Equipo")),
                        )?.escalate && (
                          <strong className="risk-note">
                            Requiere revisión de seguridad/ambiente.
                          </strong>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Panel>
              <Panel
                title="Capacidad diaria y concurrencia"
                subtitle="Los intervalos son [inicio, fin): terminar e iniciar a la misma hora no produce solapamiento"
              >
                <Table
                  headers={[
                    "Fecha",
                    "Especialidad",
                    "HH asignadas",
                    "HH netas",
                    "Saldo HH",
                    "Pico técnicos",
                    "Máximo",
                    "Control",
                  ]}
                  rows={schedule.daily.map((d) => [
                    d.date,
                    d.specialty,
                    nf(d.hours),
                    nf(d.capacity),
                    nf(d.remaining),
                    nf(d.peak, 0),
                    nf(d.maxTech, 0),
                    d.conflicts.length
                      ? d.conflicts.join("; ")
                      : d.remaining < 0
                        ? "Exceso HH"
                        : "Cumple",
                  ])}
                />
              </Panel>
              <Panel
                title="OT detallada y origen RCM"
                subtitle="Acción, recursos, aceptación y registro de ejecución"
              >
                <div className="form-grid">
                  <label className="field">
                    <span>OT a detallar</span>
                    <select
                      value={project.ot.ot}
                      onChange={(e) =>
                        setProject((p) => ({
                          ...p,
                          ot: { ...p.ot, ot: e.target.value },
                        }))
                      }
                    >
                      {a.tables["04"].map((r) => (
                        <option key={str(r, "OT_simulada")}>
                          {str(r, "OT_simulada")}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    <span>ID modo FMECA vinculado</span>
                    <select
                      value={project.ot.modeId}
                      onChange={(e) =>
                        setProject((p) => ({
                          ...p,
                          ot: { ...p.ot, modeId: e.target.value },
                        }))
                      }
                    >
                      <option value="">Sin vínculo documentado</option>
                      {project.decisions.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.id} · {d.equipment}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="field">
                    <span>Recursos desde la cartera</span>
                    <strong>
                      {activeOt
                        ? `${str(activeOt, "Especialidad")}: ${nf(num(activeOt, "Tecnicos_simultaneos"), 0)} técnicos × ${nf(num(activeOt, "Duracion_h"))} h = ${nf(num(activeOt, "HH_pendientes"), 0)} HH`
                        : "Sin fuente"}
                    </strong>
                  </div>
                  {(
                    [
                      ["Alcance", "scope"],
                      ["Secuencia de trabajo", "steps"],
                      ["Responsable y competencias", "owner"],
                      ["Materiales e instrumentos", "materials"],
                      ["Permisos y condiciones previas", "permits"],
                      ["Criterio de aceptación", "acceptance"],
                    ] as const
                  ).map(([l, k]) => (
                    <Field
                      key={k}
                      label={l}
                      value={project.ot[k]}
                      onChange={(s) =>
                        setProject((p) => ({ ...p, ot: { ...p.ot, [k]: s } }))
                      }
                      area
                    />
                  ))}
                </div>
                {activeDecision &&
                  activeOt &&
                  key(activeDecision.equipment) !==
                    key(str(activeOt, "Equipo")) && (
                    <Notice tone="red">
                      El activo de la OT no coincide con el modo FMECA
                      seleccionado. Revisa el vínculo antes de afirmar
                      trazabilidad.
                    </Notice>
                  )}
                <p className="caption">
                  Salida RCM vinculada:{" "}
                  {activeDecision ? rcm(activeDecision).result : "Sin vínculo"}.
                  Estado del programa:{" "}
                  {activeOrder?.selected ? "Programada" : "No programada"}.
                </p>
                <h3 className="subsection">
                  Ejecución observada: completar solo con evidencia real
                </h3>
                <div className="form-grid">
                  <Field
                    label="Fecha real"
                    type="date"
                    value={project.execution[project.ot.ot]?.date ?? ""}
                    onChange={(s) =>
                      setProject((p) => ({
                        ...p,
                        execution: {
                          ...p.execution,
                          [p.ot.ot]: {
                            ...(p.execution[p.ot.ot] ?? {
                              date: "",
                              hours: "",
                              accepted: false,
                              notes: "",
                            }),
                            date: s,
                          },
                        },
                      }))
                    }
                  />
                  <Field
                    label="HH reales"
                    type="number"
                    value={project.execution[project.ot.ot]?.hours ?? ""}
                    onChange={(s) =>
                      setProject((p) => ({
                        ...p,
                        execution: {
                          ...p.execution,
                          [p.ot.ot]: {
                            ...(p.execution[p.ot.ot] ?? {
                              date: "",
                              hours: "",
                              accepted: false,
                              notes: "",
                            }),
                            hours: s,
                          },
                        },
                      }))
                    }
                  />
                  <label className="check-field">
                    <input
                      type="checkbox"
                      checked={
                        project.execution[project.ot.ot]?.accepted ?? false
                      }
                      onChange={(e) =>
                        setProject((p) => ({
                          ...p,
                          execution: {
                            ...p.execution,
                            [p.ot.ot]: {
                              ...(p.execution[p.ot.ot] ?? {
                                date: "",
                                hours: "",
                                accepted: false,
                                notes: "",
                              }),
                              accepted: e.target.checked,
                            },
                          },
                        }))
                      }
                    />
                    Aceptación aprobada con evidencia
                  </label>
                  <Field
                    label="Evidencia de ejecución y aceptación"
                    value={project.execution[project.ot.ot]?.notes ?? ""}
                    onChange={(s) =>
                      setProject((p) => ({
                        ...p,
                        execution: {
                          ...p.execution,
                          [p.ot.ot]: {
                            ...(p.execution[p.ot.ot] ?? {
                              date: "",
                              hours: "",
                              accepted: false,
                              notes: "",
                            }),
                            notes: s,
                          },
                        },
                      }))
                    }
                    area
                  />
                </div>
                <Notice>
                  {Object.values(project.execution).some((e) => e.date)
                    ? "Registros ingresados por el usuario; verificar su evidencia antes de cerrar el seguimiento."
                    : "Sin registros de ejecución. El programa es una propuesta, no una intervención realizada."}
                </Notice>
              </Panel>
            </>
          )}

          {view === "Economía" && (
            <>
              {missingNotice(["00", "06"])}
              <Panel
                title="Escenarios evaluables"
                subtitle="Mismo equipo y modo para historial y tratamiento"
              >
                <Table
                  headers={[
                    "Equipo",
                    "Modo",
                    "H0 h/año",
                    "C0 CLP/año",
                    "H1 h/año",
                    "Beneficio neto CLP/año",
                  ]}
                  rows={treatments.map((c) => [
                    c.equipment,
                    c.mode,
                    nf(c.h0),
                    money(c.c0),
                    nf(c.h1, 4),
                    <span className={c.benefit >= 0 ? "positive" : "negative"}>
                      {money(c.benefit)}
                    </span>,
                  ])}
                />
              </Panel>
              <Panel
                title="Evaluar un tratamiento"
                subtitle="Supuestos editables; los originales se conservan en CSV 06"
              >
                <label className="inline-select">
                  Escenario
                  <select
                    value={driverKey}
                    onChange={(e) => setCaseId(e.target.value)}
                  >
                    {treatments.map((c) => (
                      <option
                        value={c.equipment + "|" + c.mode}
                        key={c.equipment + "|" + c.mode}
                      >
                        {c.equipment} · {c.mode}
                      </option>
                    ))}
                  </select>
                </label>
                <p>{treatment?.action}</p>
                <div className="form-grid">
                  {(
                    [
                      ["rf", "Reducción de frecuencia (fracción)"],
                      ["rd", "Reducción de detención media (fracción)"],
                      ["s", "Fracción con pérdida productiva"],
                      ["margin", "Margen perdido (CLP/h)"],
                      ["cost", "Costo anual tratamiento (CLP/año)"],
                    ] as const
                  ).map(([k, l]) => (
                    <Field
                      key={k}
                      label={l}
                      type="number"
                      value={drivers[k] === null ? "" : String(drivers[k])}
                      onChange={(s) => setDriver(k, s)}
                    />
                  ))}
                </div>
                <button
                  className="text-button"
                  onClick={() =>
                    setProject((p) => {
                      const drivers = { ...p.drivers };
                      delete drivers[driverKey];
                      return { ...p, drivers };
                    })
                  }
                >
                  <RotateCcw size={15} />
                  Restaurar supuestos del CSV
                </button>
                {!evaluated.valid && (
                  <Notice tone="amber">
                    No estimable: revisa entradas ausentes, fracciones entre 0 y
                    1 y costos o margen no negativos. Un cero válido sí calcula.
                  </Notice>
                )}
                <div className="formula-grid economy-formulas">
                  <div>
                    <span>Detención esperada</span>
                    <code>H1 = H0 × (1-rf) × (1-rd)</code>
                    <strong>{nf(evaluated.h1, 4)} h/año</strong>
                    <small>H0 = {nf(evaluated.h0)} h/año</small>
                  </div>
                  <div>
                    <span>Pérdida base anual</span>
                    <code>L0 = C0 + s × H0 × m</code>
                    <strong>{money(evaluated.l0)}</strong>
                    <small>C0 = {money(evaluated.c0)} CLP/año</small>
                  </div>
                  <div>
                    <span>Pérdida anual con acción</span>
                    <code>L1 = C0 × (1-rf) + s × H1 × m</code>
                    <strong>{money(evaluated.l1)}</strong>
                    <small>Supuesto: costo directo por evento constante.</small>
                  </div>
                </div>
                <div className="benefit-box">
                  <div>
                    <span>Beneficio neto anual estimado</span>
                    <code>L0 - L1 - costo anual del tratamiento</code>
                  </div>
                  <strong data-testid="economic-benefit">
                    {money(evaluated.benefit)}
                    <small> CLP/año</small>
                  </strong>
                </div>
                <Notice tone="amber">
                  Estimación del escenario, no mejora observada. Evita duplicar
                  pérdida productiva en costos directos. Un beneficio negativo
                  no elimina una revisión o un control requerido por seguridad o
                  ambiente.
                </Notice>
                <details>
                  <summary>Ver registros que respaldan H0 y C0</summary>
                  <RecordTable rows={treatment?.detail ?? []} />
                </details>
              </Panel>
              <Panel
                title="Indicadores de seguimiento"
                subtitle="Uno mide el efecto y otro controla la ejecución"
              >
                {project.followUp.map((f, i) => (
                  <div className="follow-up" key={f.id}>
                    <h3>
                      {f.id} · {f.name}
                    </h3>
                    {i === 0 ? (
                      <Notice>
                        Referencia calculada para {effectMode.equipment} /{" "}
                        {effectMode.mode}: {nf(effectRate, 6)} fallas/1.000 h (
                        {nf(effectCount, 0)} eventos /{" "}
                        {nf(effectPilot?.run ?? NaN)} h). Meta estimada con rf y
                        exposición comparable: {nf(effectGoal, 6)} fallas/1.000
                        h. Validar eficacia y supuestos.
                      </Notice>
                    ) : (
                      <Notice>
                        {hasExecution
                          ? `Aceptación documentada en la ventana del programa: ${acceptedExecution}/${schedule.selected} tareas; ${pct(divide(acceptedExecution, schedule.selected))}. Se exigen fecha, HH y evidencia de aceptación ingresadas.`
                          : "Sin registros de ejecución: el cumplimiento observado aún no es estimable."}
                      </Notice>
                    )}
                    <div className="form-grid">
                      {(
                        [
                          ["Nombre", "name"],
                          ["Fórmula", "formula"],
                          ["Línea base", "baseline"],
                          ["Meta propuesta", "goal"],
                          ["Responsable", "owner"],
                          ["Plazo y frecuencia", "deadline"],
                          ["Fuente", "source"],
                          ["Acción ante desvío", "action"],
                        ] as const
                      ).map(([l, k]) => (
                        <Field
                          key={k}
                          label={l}
                          value={f[k]}
                          onChange={(s) =>
                            setProject((p) => ({
                              ...p,
                              followUp: p.followUp.map((v, j) =>
                                i === j ? { ...v, [k]: s } : v,
                              ),
                            }))
                          }
                          area={[
                            "formula",
                            "baseline",
                            "goal",
                            "source",
                            "action",
                          ].includes(k)}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </Panel>
            </>
          )}

          {view === "Validación" && (
            <>
              <Notice tone={officialMatch ? "blue" : "amber"}>
                {officialMatch
                  ? "Las fuentes coinciden con los CSV del caso. Se compara la población completa, sin aplicar los filtros del diagnóstico."
                  : "Las fuentes difieren del caso o faltan adjuntos. Edita la referencia Excel pertinente para activar su comparación; los controles originales se conservan como antecedente."}{" "}
                Las decisiones RCM corresponden al contexto y supuestos
                didácticos indicados.
              </Notice>
              <div className="mini-grid">
                <div className="mini-stat">
                  <span>Controles coincidentes</span>
                  <strong>
                    {checks.filter((c) => c.passed).length} / {checks.length}
                  </strong>
                </div>
                <div className="mini-stat">
                  <span>Estado de actualización</span>
                  <strong>{project.withLot ? "Base + lote" : "Base"}</strong>
                </div>
                <div className="mini-stat">
                  <span>Duplicados retirados</span>
                  <strong>{a.duplicates.length}</strong>
                </div>
                <div className="mini-stat">
                  <span>Versión de los datos</span>
                  <strong>2025</strong>
                </div>
              </div>
              <Panel
                title="Concordancia con Excel"
                subtitle="Conteos y textos exactos; decimales con tolerancia declarada, antes de redondear"
                action={
                  <button
                    className="button secondary compact"
                    onClick={() =>
                      csv(
                        "concordancia-excel.csv",
                        checks.map((c) => ({
                          Prueba: c.label,
                          Version: project.withLot ? "Base+lote" : "Base",
                          Poblacion: c.population,
                          Unidad: c.unit,
                          Excel: c.expected,
                          Plataforma: c.actual,
                          Diferencia: c.difference,
                          Tolerancia: c.tolerance,
                          Resultado: c.status,
                        })),
                      )
                    }
                  >
                    <Download size={16} />
                    Descargar
                  </button>
                }
              >
                <Table
                  headers={[
                    "Prueba / población",
                    "Unidad",
                    "Referencia Excel editable",
                    "Plataforma",
                    "Diferencia",
                    "Tolerancia",
                    "Resultado",
                  ]}
                  rows={checks.map((c) => [
                    <div>
                      <strong>{c.label}</strong>
                      <small className="cell-note">{c.population}</small>
                    </div>,
                    c.unit,
                    <input
                      className="reference-input"
                      aria-label={"Referencia " + c.label}
                      value={c.text}
                      onChange={(e) =>
                        setProject((p) => ({
                          ...p,
                          references: {
                            ...p.references,
                            [c.id]: e.target.value,
                          },
                        }))
                      }
                    />,
                    typeof c.actual === "number" ? nf(c.actual, 6) : c.actual,
                    typeof c.difference === "number"
                      ? nf(c.difference, 6)
                      : c.difference,
                    nf(c.tolerance, 6),
                    <Badge
                      tone={
                        c.passed
                          ? "green"
                          : c.status === "Pendiente"
                            ? "amber"
                            : "red"
                      }
                    >
                      {c.status}
                    </Badge>,
                  ])}
                  search={false}
                  pageSize={30}
                />
              </Panel>
              <Panel
                title="Qué debe ocurrir al cargar el lote"
                subtitle="El CSV 07 se agrega al historial; las fuentes de operación no cambian"
              >
                <div className="lot-grid">
                  <div>
                    <Badge>01</Badge>
                    <h3>Correctivo cerrado</h3>
                    <p>
                      Un aviso elegible adicional, 6 h y $1.200.000 en la
                      cohorte.
                    </p>
                  </div>
                  <div>
                    <Badge>02</Badge>
                    <h3>Preventiva</h3>
                    <p>
                      Fuera de la cohorte correctiva; agrega $80.000 a la vista
                      general de costos elegibles.
                    </p>
                  </div>
                  <div>
                    <Badge>03</Badge>
                    <h3>Aviso abierto</h3>
                    <p>
                      Un pendiente adicional, fuera del promedio de la cohorte
                      cerrada.
                    </p>
                  </div>
                  <div>
                    <Badge>04</Badge>
                    <h3>Duplicado exacto</h3>
                    <p>
                      La copia se retira. Reaplicar el lote no vuelve a agregar
                      sus eventos.
                    </p>
                  </div>
                </div>
                <div className="section-actions">
                  <button
                    className="button primary"
                    onClick={() => {
                      setProject((p) => ({ ...p, withLot: true }));
                      setMessage(
                        "Lote activo: el historial se reconstruye desde la base y se deduplica.",
                      );
                    }}
                    disabled={!project.sources["07"]}
                  >
                    Aplicar / reaplicar lote
                  </button>
                  <button
                    className="button secondary"
                    onClick={() =>
                      setProject((p) => ({ ...p, withLot: false }))
                    }
                  >
                    Volver a base
                  </button>
                </div>
                <p className="caption">
                  El equipo nuevo no pertenece a los seis pilotos. Sus
                  indicadores de exposición y fallas confirmadas deben
                  permanecer iguales.
                </p>
              </Panel>
            </>
          )}

          {view === "Guía y evidencias" && (
            <>
              <div className="material-grid">
                <a
                  className="material-card"
                  href={
                    BASE + "material/Guia_plataforma_IA_CSV_y_presentacion.pdf"
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  <BookOpen size={29} />
                  <Badge>19 páginas</Badge>
                  <h2>Guía para construir con IA</h2>
                  <p>
                    Herramientas, librerías, prompts por etapa, validación y
                    cierre audiovisual.
                  </p>
                  <span>
                    Abrir PDF <ArrowRight size={16} />
                  </span>
                </a>
                <a
                  className="material-card"
                  href={
                    BASE + "material/Rubrica_cierre_Excel_plataforma_video.pdf"
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  <FileCheck2 size={29} />
                  <Badge>100 puntos</Badge>
                  <h2>Rúbrica del trabajo final</h2>
                  <p>
                    25 Excel + 25 plataforma + 40 cierre grupal + 10 de aporte
                    individual.
                  </p>
                  <span>
                    Abrir PDF <ArrowRight size={16} />
                  </span>
                </a>
              </div>
              <Notice>
                Esta aplicación es una referencia docente editable. Los juicios
                de FMECA y RCM son una solución posible; valida contexto,
                evidencia y supuestos. Los datos son simulados. Las entradas y
                decisiones se guardan en este navegador; descarga también tu
                proyecto JSON para conservar una copia.
              </Notice>
              <Panel
                title="Registro de uso de IA"
                subtitle="Documenta al menos tres interacciones que hayan cambiado el trabajo"
                action={
                  <button
                    className="button secondary compact"
                    onClick={() =>
                      setProject((p) => ({ ...p, ai: [...p.ai, blankAi()] }))
                    }
                  >
                    Agregar interacción
                  </button>
                }
              >
                {project.ai.map((entry, i) => (
                  <div className="ai-entry" key={i}>
                    <h3>Interacción {i + 1}</h3>
                    <div className="form-grid">
                      {(
                        [
                          ["Herramienta e interfaz", "tool"],
                          ["Objetivo", "objective"],
                          ["Prompt utilizado", "prompt"],
                          ["Propuesta recibida", "proposal"],
                          ["Comprobación realizada", "check"],
                          ["Decisión y fundamento", "decision"],
                          ["Archivo, commit o minuto de evidencia", "evidence"],
                          ["Responsable de la revisión", "author"],
                        ] as const
                      ).map(([l, k]) => (
                        <Field
                          key={k}
                          label={l}
                          value={entry[k]}
                          onChange={(s) =>
                            setProject((p) => ({
                              ...p,
                              ai: p.ai.map((v, j) =>
                                i === j ? { ...v, [k]: s } : v,
                              ),
                            }))
                          }
                          area={[
                            "prompt",
                            "proposal",
                            "check",
                            "decision",
                          ].includes(k)}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </Panel>
              <Panel
                title="Del proyecto al video"
                subtitle="10-12 minutos y 8-10 diapositivas con evidencia real"
              >
                <div className="delivery-list">
                  <div>
                    <strong>01</strong>
                    <p>
                      Explica el problema y un indicador con su población,
                      fórmula y registro de origen.
                    </p>
                  </div>
                  <div>
                    <strong>02</strong>
                    <p>
                      Justifica la prioridad con Pareto, Jack Knife y
                      criticidad; recorre un modo hasta RCM y su intervención.
                    </p>
                  </div>
                  <div>
                    <strong>03</strong>
                    <p>
                      Demuestra carga base, filtros y lote. Predice el cambio y
                      explica el duplicado y los indicadores que conservan otra
                      fuente.
                    </p>
                  </div>
                  <div>
                    <strong>04</strong>
                    <p>
                      Cierra con recomendación, estimación económica,
                      restricciones y seguimiento. Cada integrante explica una
                      evidencia propia con voz y minuto identificables.
                    </p>
                  </div>
                </div>
              </Panel>
            </>
          )}
          <footer className="workspace-footer">
            <span>
              ACT010-B · Caso docente simulado · Cohorte 2025 / programa enero
              2026
            </span>
            <span>
              <span className="small-dot" /> Cálculos desde los archivos
              cargados
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}
