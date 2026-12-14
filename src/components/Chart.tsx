import { useEffect, useRef } from "react";
import Plotly from "plotly.js-basic-dist-min";

export default function Chart({
  data,
  layout = {},
  height = 330,
}: {
  data: unknown[];
  layout?: Record<string, unknown>;
  height?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let active = true;
    Plotly.react(
      el,
      data,
      {
        paper_bgcolor: "transparent",
        plot_bgcolor: "transparent",
        font: { family: "Arial, sans-serif", color: "#536575", size: 11 },
        margin: { t: 26, b: 62, l: 66, r: 52 },
        autosize: true,
        height,
        showlegend: true,
        legend: { orientation: "h", y: 1.14, x: 0 },
        xaxis: { gridcolor: "#edf1f4", automargin: true },
        yaxis: { gridcolor: "#edf1f4", automargin: true },
        ...layout,
      },
      {
        responsive: true,
        displaylogo: false,
        modeBarButtonsToRemove: ["lasso2d", "select2d"],
        toImageButtonOptions: { format: "png", scale: 2 },
      },
    ).catch((error) => {
      if (active) console.error("No se pudo dibujar el gráfico", error);
    });
    const observer = new ResizeObserver(() => {
      if (active) Plotly.Plots.resize(el);
    });
    observer.observe(el);
    return () => {
      active = false;
      observer.disconnect();
      Plotly.purge(el);
    };
  }, [data, layout, height]);
  return (
    <div
      className="chart"
      ref={ref}
      style={{ height }}
      role="img"
      aria-label={String(
        layout.title ??
          "Gráfico interactivo. Consulte la tabla de datos de esta sección.",
      )}
    />
  );
}
