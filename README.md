# Gestión de activos desde una descarga de CMMS

Plataforma docente de ACT010-B que reproduce el desarrollo del trabajo final: calidad de datos, indicadores, Pareto, Jack Knife, criticidad, FMECA, RCM II, programación, economía y validación contra Excel.

La aplicación funciona en el navegador y es compatible con **GitHub Pages**. Incluye los mismos ocho CSV simulados de la actividad. Los resultados se calculan desde la carga; las referencias de Excel se usan exclusivamente para comprobarlos.

![Dashboard del caso](material/captura_dashboard.png)

## Material para los alumnos

- [Guía con herramientas y prompts de ejemplo, PDF](public/material/Guia_plataforma_IA_CSV_y_presentacion.pdf): 19 páginas con la construcción por etapas, bibliotecas sugeridas, pruebas y cierre audiovisual. [Fuente editable](material/Guia_plataforma_IA_CSV_y_presentacion.md).
- [Rúbrica de Excel, plataforma, video y diapositivas, PDF](public/material/Rubrica_cierre_Excel_plataforma_video.pdf): 5 páginas. Conserva 25 + 25 + 50 puntos, con 40 grupales y 10 individuales en el cierre. [Fuente editable](material/Rubrica_cierre_Excel_plataforma_video.md).
- [Diagrama RCM II del curso](public/material/Diagrama_RCM_II.pdf).

La guía retoma el avance del curso hasta **Malos_Actores**. La plataforma es una referencia completa del caso y conserva el diagnóstico anterior. No modifica las fechas de entrega de la asignatura.

## Ejecutar en local

Se probó con Node.js 22.24.0 y npm 10.9.9. Utilizar una versión de Node compatible con la versión fijada de Vite.

```bash
npm ci
npm run dev
```

Abrir la URL que indique la terminal, normalmente `http://127.0.0.1:5173/`. Al iniciar, carga el caso simulado. Los botones permiten importar CSV, aplicar el lote, abrir un proyecto y descargar el proyecto completo en JSON.

Las decisiones y entradas se guardan en el almacenamiento de ese navegador. Descargar también el JSON permite mover el proyecto a otro equipo. Abrir ese JSON recupera las fuentes originales, las decisiones, el programa y los supuestos. No hay almacenamiento compartido entre usuarios ni servidor de cálculo.

## Publicar en GitHub Pages

El sitio compilado está incluido en **`docs/`**. La publicación queda a cargo del responsable de la cuenta:

1. Abrir [Settings > Pages de este repositorio](https://github.com/alebadillla/gestion-activos-cmms/settings/pages).
2. En **Build and deployment**, elegir **Deploy from a branch**.
3. Seleccionar **main** y carpeta **/docs** y guardar.
4. Esperar la publicación que informe GitHub y abrir la URL mostrada.
5. Comprobar carga del caso, importación de CSV y lote en esa URL.

La dirección prevista, una vez activado Pages, es `https://alebadillla.github.io/gestion-activos-cmms/`. Incluir la dirección prevista no significa que el sitio ya esté publicado.

Vite utiliza una base relativa y la navegación usa hash. Los archivos CSV y PDF se incluyen dentro del sitio; no dependen de rutas del computador. `docs/.nojekyll` se genera junto con el sitio.

Después de cambiar código o archivos de `public/`, ejecutar:

```bash
npm test
npm run build
npm run preview
```

Revisar la vista previa, guardar los cambios de código y **también los de `docs/`** y subirlos. Cambiar solo `src/` no actualiza el sitio que Pages sirve desde `docs/`.

## Vistas

| Sección           | Función                                                                                               |
| ----------------- | ----------------------------------------------------------------------------------------------------- |
| Resumen           | Cohorte filtrada, tendencia mensual, prioridad, programa y concordancia.                              |
| Datos             | Fuentes, esquema, originales, tratados, exclusiones, observaciones, duplicados y descargas.           |
| Indicadores       | Seis pilotos con exposición y eventos, fórmulas, tipos de mantenimiento y detalle mensual.            |
| Malos actores     | Tres Pareto, Jack Knife logarítmico, cortes propios del filtro, bombas y registros del modo.          |
| Criticidad y RCM  | Matriz desde fuentes, dos modos editables, recorrido de decisiones, acciones y supuestos P-F.         |
| Planificación     | Backlog, diez OT, selección y horarios, HH, concurrencia, detalle y ejecución sin inventar registros. |
| Economía          | Seis tratamientos, escenarios editables, fórmulas y dos fichas de seguimiento.                        |
| Validación        | Referencias Excel editables, diferencias, tolerancias, base/lote y exportación CSV.                   |
| Guía y evidencias | Los dos PDF, diagrama y registro de interacciones de IA.                                              |

## Reglas del caso

- **Ventana fija de análisis:** creación y ocurrencia 2025; corte al 31-12-2025. Programa simulado del 5 al 9 de enero de 2026. No son fechas de ejecución real.
- Los ocho CSV se leen con coma, UTF-8, identificadores de texto y tipos declarados. Se retira solo el apóstrofe inicial de los campos de trabajo. Los originales permanecen disponibles.
- Duplicados exactos se comparan sobre campos de negocio, sin metadatos de archivo o fila. Una OT repetida con valores diferentes se conserva y marca para revisión.
- Se excluyen cronologías con fin anterior al inicio. Fechas iguales, fechas de fin ausentes y detención mayor que duración se conservan con su marca. La detención registrada se mantiene en la cohorte principal.
- Cohorte: correctivos no planificados creados en 2025 con aviso no vacío, estado cerrado y fin válido anterior a 2026. N cuenta avisos distintos; D y C suman los registros elegibles sin duplicados exactos. Un aviso con modos incompatibles se señala para revisión.
- Pendientes: candidatos de esa misma población sin cierre elegible al corte. No equivalen a todos los campos vacíos de la descarga.
- Confiabilidad: fallas confirmadas del CSV 03 por ocurrencia, incluso abiertas, y exposición del CSV 02. No se reemplazan por avisos cerrados. Fuente faltante o denominador cero produce **No estimable**.
- Pareto: tres criterios con ordenamientos propios. El gráfico resume diez modos más Otros, manteniendo el denominador completo; la tabla conserva todos. Jack Knife usa N/Q y D/N del mismo alcance. Un cero no se reemplaza por un punto ficticio para dibujarlo en logaritmos.
- Criticidad: frecuencia por escenario y máximo de tres severidades. Seguridad o ambiente 5 exige escalamiento. A/B/C se conserva como clasificación distinta.
- RCM: adaptación del diagrama del curso, incluida la rama oculta y sus acciones por defecto. Los juicios, respuestas, hipótesis y acción se pueden editar. La ruta no demuestra la eficacia técnica de una tarea.
- Programa: preparación, fecha, ventana, turno, plazo y duración; HH netas y personas concurrentes se verifican por separado. Intervalos de trabajo `[inicio, fin)`.
- Economía: H1 = H0 × (1-rf) × (1-rd); L0 = C0 + s × H0 × m; L1 = C0 × (1-rf) + s × H1 × m; beneficio = L0 - L1 - Ctrat. Cero y ausencia se distinguen. Supuestos originales y escenarios editados se mantienen separados.

### Supuestos y evidencia pendiente

El ejemplo desarrolla U-600-P-009, cavitación y temperatura alta de rodamiento. **S00** adopta una consecuencia operacional contenida. **S01-S03** proponen P-F de 48 h, respuesta de 8 h e intervalo piloto de 8 h. Son hipótesis didácticas, sin mediciones en los adjuntos; se deben validar técnicamente antes de aplicar la intervención.

Los registros de ejecución comienzan vacíos. Una propuesta, una estimación económica o un programa no se presentan como trabajos realizados ni mejoras observadas. Una evaluación económica negativa no elimina una obligación de control de seguridad o ambiente.

### Cargar otros CSV

Se admiten los mismos esquemas de columnas de la actividad. La aplicación reconoce el nombre de los adjuntos o su estructura y avisa cuando faltan columnas. El historial y el lote comparten esquema: identificar el lote como `07_Lote_prueba.csv` o con prefijo `07_`. Los filtros no alteran las fichas técnicas de un activo específico; su alcance queda identificado.

Para un CMMS con otro esquema hay que definir un mapeo de columnas y adaptar las reglas explícitamente. Esta versión no promete interpretar cualquier exportación sin esa correspondencia. La tabla de validación usa la población completa; las referencias iniciales corresponden a los CSV del caso. Si se cargan otras fuentes, ingresar la referencia de Excel pertinente para activar cada comparación.

## Verificación

```bash
npm test
npm run build
```

Las pruebas incluyen fidelidad de fuente, base y lote, pilotos, Pareto, cortes, riesgo, restricciones de programa, economía con vacíos y ceros, rutas RCM e importación del proyecto. Los valores de control están separados del motor en `src/core/reference.ts` y en las pruebas.

| Control                    |        Base | Base + lote |
| -------------------------- | ----------: | ----------: |
| Filas recibidas            |       1.587 |       1.591 |
| Duplicados exactos         |           0 |           1 |
| Exclusiones cronológicas   |         106 |         106 |
| Filas tratadas             |       1.481 |       1.484 |
| Avisos cerrados de cohorte |         327 |         328 |
| Detención de cohorte, h    |     2.580,5 |     2.586,5 |
| Costo de cohorte, CLP      | 511.950.484 | 513.150.484 |
| Pendientes                 |          55 |          56 |

### Comprobación opcional con Python

La aplicación publicada no requiere Python. Para obtener una referencia independiente con pandas:

```bash
python -m venv .venv
# Activar el entorno según el sistema operativo.
python -m pip install -r verification/requirements.txt
python verification/verificar_caso.py
```

El script lee los CSV, trata las fechas, construye las poblaciones y comprueba los controles base y lote. No lee resultados del código JavaScript. La guía explica otras bibliotecas opcionales para análisis y diapositivas.

## Organización del código

```text
src/core/engine.ts       Importación, tratamiento y cálculos
src/core/decisions.ts    Rutas RCM y ejemplo técnico editable
src/core/project.ts      Guardado y validación del JSON
src/core/reference.ts    Controles de comparación con Excel
src/core/schema.json     Diccionario de los ocho adjuntos
src/components/          Gráficos y tablas
src/App.tsx              Vistas, formularios e interacción
tests/                   Pruebas del motor y reglas
verification/            Comprobación opcional en Python
public/data/             CSV originales y manifiesto SHA-256
public/material/         PDF para alumnos y diagrama RCM
material/                Fuentes editables y captura del tablero
docs/                    Sitio estático listo para Pages
```

Las dependencias se fijan en `package.json` y `package-lock.json`. El material docente y los datos corresponden al caso simulado de Gestión de Activos ACT010-B. La IA apoya la construcción del programa; los cálculos se realizan mediante reglas verificables.
