import { useState, type ReactNode } from "react";
export default function Table({
  headers,
  rows,
  search = true,
  pageSize = 15,
}: {
  headers: string[];
  rows: ReactNode[][];
  search?: boolean;
  pageSize?: number;
}) {
  const [query, setQuery] = useState(""),
    [page, setPage] = useState(0);
  const filtered = rows.filter(
    (r) =>
      !query ||
      r.some(
        (c) =>
          ["string", "number"].includes(typeof c) &&
          String(c)
            .toLocaleLowerCase("es")
            .includes(query.toLocaleLowerCase("es")),
      ),
  );
  const last = Math.max(0, Math.ceil(filtered.length / pageSize) - 1),
    current = Math.min(page, last),
    visible = filtered.slice(current * pageSize, (current + 1) * pageSize);
  return (
    <div className="data-table">
      {search && (
        <div className="table-tools">
          <label>
            Buscar en la tabla
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
              placeholder="Equipo, modo, OT…"
            />
          </label>
          <span>{filtered.length} registros</span>
        </div>
      )}
      <div
        className="table-scroll"
        tabIndex={0}
        aria-label="Tabla de resultados, desplazable horizontalmente"
      >
        <table>
          <thead>
            <tr>
              {headers.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.length ? (
              visible.map((row, i) => (
                <tr key={current * pageSize + i}>
                  {row.map((cell, j) => (
                    <td key={j}>{cell}</td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={headers.length} className="empty-cell">
                  Sin registros para esta selección.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {filtered.length > pageSize && (
        <div className="pagination">
          <span>
            {current * pageSize + 1}-
            {Math.min((current + 1) * pageSize, filtered.length)} de{" "}
            {filtered.length}
          </span>
          <button disabled={!current} onClick={() => setPage(current - 1)}>
            Anterior
          </button>
          <button
            disabled={current === last}
            onClick={() => setPage(current + 1)}
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
}
