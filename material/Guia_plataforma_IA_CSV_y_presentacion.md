# Del Excel a una plataforma digital
## Guía para estudiantes: GitHub Pages, IA y cierre audiovisual
**Gestión de Activos ACT010-B | 14 de diciembre de 2026**

Construirán una aplicación web que cargue **los mismos CSV del trabajo**, reproduzca las reglas comprobadas en Excel y presente resultados, decisiones y evidencia de forma ordenada. Después explicarán y demostrarán el proyecto en un video acompañado de diapositivas elaboradas con apoyo de IA.

El curso ya avanzó hasta **Malos_Actores**. Conserven ese desarrollo y completen el Excel siguiendo su pauta. Para esta etapa utilicen el libro validado como referencia: los datos de entrada de la aplicación serán los CSV originales y sus adjuntos.

### Qué deben conseguir
- Importar el historial sin tener que corregirlo previamente en Excel.
- Mostrar calidad de datos, indicadores, Pareto y Jack Knife calculados desde la carga.
- Integrar criticidad, FMECA, RCM, OT, programa, economía y seguimiento con sus fuentes y supuestos.
- Verificar concordancia con Excel y repetir la actualización con el lote 07.
- Entregar código reproducible en GitHub y una aplicación compatible con GitHub Pages.
- Grabar una demostración real y preparar 8-10 diapositivas con evidencia revisada.

### Cómo usar esta guía
Lean primero las páginas 2-5. Luego utilicen los prompts P00-P08 en orden y comprueben cada cierre antes de continuar. P09 ayuda a depurar; P10 prepara GitHub Pages; P11 y P12 apoyan el video y las diapositivas. Adapten nombres de archivos y hallazgos a su grupo.

| Páginas | Trabajo |
| --- | --- |
| 2-5 | Herramientas, arquitectura, proyecto y archivos. |
| 6-12 | Implementación por etapas con prompts. |
| 13-15 | Pruebas, registro de IA y GitHub Pages. |
| 16-18 | Video, diapositivas y entrega. |
| 19 | Documentación oficial y fuentes del curso. |

Esta guía desarrolla la etapa digital y audiovisual. La rúbrica está en **Rubrica_cierre_Excel_plataforma_video.pdf**. Se mantienen los 25 puntos de Excel, 25 de plataforma y 50 del cierre audiovisual, incluidos 10 individuales.

<!-- page -->
# 1. Elijan una herramienta de IA
## Un editor, un asistente principal y comprobaciones propias

Pueden utilizar cualquiera de las siguientes alternativas. No necesitan contratar ni usar las tres. Elijan la que tengan disponible y registren qué hizo el asistente y cómo comprobaron el resultado.

| Alternativa | Uso sugerido en este trabajo |
| --- | --- |
| VS Code + GitHub Copilot | Abrir la carpeta del proyecto y pedir ayuda para explicar, implementar y depurar módulos. Revisar los archivos modificados y ejecutar las pruebas desde la terminal. |
| Codex | Trabajar desde su interfaz o extensión compatible, proporcionando la carpeta, los CSV, las reglas y una tarea concreta. Pedir cambios de alcance definido y revisar su comprobación. |
| Claude Code | Trabajar en la carpeta del proyecto desde la terminal o la integración disponible. Solicitar lectura del código, implementación por etapas, pruebas y correcciones. |

VS Code es el editor; GitHub es el repositorio; Copilot, Codex y Claude Code son asistentes de programación. GitHub Pages publicará la aplicación. Son funciones distintas dentro del mismo flujo.

Consulten la instalación y los requisitos de su cuenta en la documentación oficial: [IA en VS Code](https://code.visualstudio.com/docs/copilot/overview), [Codex en el editor](https://developers.openai.com/codex/ide/) y [Claude Code](https://code.claude.com/docs/en/quickstart). No se presupone acceso a una suscripción específica.

### Método recomendado para cada prompt
1. Entreguen contexto: archivo, campos, regla del caso y resultado que esperan comprobar.
2. Soliciten una modificación concreta, con archivos afectados y criterio de aceptación.
3. Ejecuten el programa y las pruebas. Lean los errores y la diferencia entre el resultado y Excel.
4. Revisen el cambio y guarden un commit cuando la etapa funcione.
5. Registren una interacción relevante: solicitud, propuesta, comprobación y decisión del grupo.

Los prompts siguientes son compatibles conceptualmente con las tres herramientas. La manera de adjuntar una carpeta o un archivo depende de su interfaz. Confirmen que el asistente realmente tiene acceso a los CSV antes de pedirle que los analice.

**Cierre:** pueden abrir el proyecto, identificar dónde está el código y explicar un cambio propuesto por su asistente. La aplicación no necesita consultar un modelo de IA cada vez que calcula un indicador.

<!-- page -->
# 2. Arquitectura y librerías sugeridas
## Una aplicación que se ejecuta en GitHub Pages

La ruta principal es **React + TypeScript + Vite**, con los cálculos y el procesamiento de archivos en el navegador. GitHub Pages publica archivos estáticos HTML, CSS y JavaScript; no proporciona un servidor Python para ejecutar Streamlit o Flask. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages).

| Componente principal | Función |
| --- | --- |
| React y TypeScript | Pantallas, formularios y tipos de datos explícitos. |
| Vite | Desarrollo local y generación del sitio estático. |
| Papa Parse | Lectura correcta de CSV, comillas, separadores y campos vacíos. |
| Plotly.js | Pareto combinados, tendencias y Jack Knife logarítmicos. |
| Vitest | Pruebas del motor de cálculo y de las reglas del caso. |

El flujo será: **CSV originales -> normalización y control -> poblaciones -> cálculos -> dashboard y exportaciones**. El repositorio contendrá código y datos simulados del caso. Los archivos propios seleccionados por el usuario se procesarán localmente, según este diseño, sin enviarlos a un servidor de cálculo.

### Python como apoyo opcional de verificación
Estas librerías ayudan a comprobar resultados de manera independiente; no se necesitan para abrir la aplicación publicada:

| Librería | Uso sugerido |
| --- | --- |
| pandas | Leer los mismos CSV, tipificar, filtrar, agrupar y reconciliar totales. |
| NumPy | Operaciones numéricas y comparación de arreglos o resultados. |
| Plotly para Python | Explorar y revisar los mismos gráficos en un cuaderno o script. |
| pytest | Automatizar comprobaciones de la referencia en Python. |
| openpyxl, opcional | Leer los valores guardados del Excel para contrastarlos. No recalcula sus fórmulas. |
| python-pptx, opcional | Generar diapositivas editables desde cifras y capturas ya verificadas. |

No es necesario implementar el motor dos veces. Una verificación pequeña en Python puede ser suficiente. Si una biblioteca no se utiliza, no la agreguen como dependencia del proyecto.

**Cierre:** el grupo distingue qué se ejecuta en el navegador y qué herramientas usa únicamente durante el desarrollo. Las fuentes oficiales están al final de esta guía.

<!-- page -->
# 3. Preparen la carpeta y el contexto
## Estructura sugerida y prompt P00

Instalen una versión LTS de Node.js compatible con Vite, Git y el editor. Creen el proyecto en una carpeta propia. Los comandos son una referencia: revísenlos con su asistente y ejecuten cada línea desde la ubicación indicada.

```bash
npm create vite@latest gestion-activos-cmms -- --template react-ts
cd gestion-activos-cmms
npm install
npm install papaparse plotly.js-basic-dist-min
npm install -D @types/papaparse vitest
```

Organicen el código con un motor separado de las pantallas. Mantengan los originales en `public/data/`, copiados desde Adjuntos_CMMS. Una estructura posible es:

```text
src/core/          lectura, reglas y cálculos
src/components/    gráficos, tablas y formularios
src/App.tsx       navegación y vistas
public/data/      los ocho CSV originales
tests/            pruebas contra la referencia
docs/             sitio generado para GitHub Pages
README.md         ejecución, reglas y publicación
```

### P00. Contexto maestro para el asistente
```prompt
Construiremos una plataforma docente de gestión de activos compatible con GitHub Pages. Usa React, TypeScript y Vite; Papa Parse para CSV, Plotly.js para gráficos y Vitest para pruebas. Los cálculos deben ejecutarse desde los archivos cargados y el motor debe estar separado de la interfaz.
Lee los ocho CSV de public/data y las pautas que adjunto. Preserva sus originales y crea un diccionario de campos, tipos y relaciones. El historial tiene apóstrofes iniciales, fechas día-mes-año y números como texto; los adjuntos tienen otros formatos. No inventes datos ni resultados de ejecución. Identifica la información que requiere juicio técnico.
El Excel validado es nuestra referencia de comparación. Los valores esperados irán en pruebas; las tarjetas y gráficos se calcularán desde los datos. Implementa por etapas. En cada etapa informa archivos modificados, reglas aplicadas, pruebas ejecutadas y lo que siga pendiente. Empieza por describir la estructura y confirmar que puedes leer los CSV.
```

**Cierre:** el proyecto abre y el asistente describe los campos reales. Si usan Python opcional, creen un entorno separado con `python -m venv .venv` y documenten las versiones de las bibliotecas que realmente utilicen.

<!-- page -->
# 4. Utilicen los mismos ocho CSV
## Inventario de entrada de la actividad

Los conteos siguientes corresponden a los archivos suministrados, sin incluir el encabezado. Los ocho usan **coma como separador**. No confundan el separador del archivo con la coma decimal de la presentación de cifras en español.

| Archivo | Filas | Para qué se utiliza |
| --- | --- | --- |
| 00_Descarga_CMMS.csv | 1.587 | Historial, calidad, cohorte cerrada, horas, costos y diagnóstico. |
| 01_Maestro_activos.csv | 6 | Función, estándar, contexto, escenario y severidades de los pilotos. |
| 02_Parte_operacion.csv | 72 | Exposición mensual: horas requeridas, marcha e indisponibilidad. |
| 03_Fallas_confirmadas.csv | 50 | Eventos por ocurrencia para confiabilidad y frecuencia de escenarios. |
| 04_Cartera_OT.csv | 10 | Preparación, duración, técnicos, HH, ventanas y plazos de las OT. |
| 05_Capacidad_semanal.csv | 15 | Capacidad neta diaria y técnicos simultáneos por especialidad. |
| 06_Tratamientos.csv | 6 | Reducciones, fracción productiva, margen y costo de tratamiento. |
| 07_Lote_prueba.csv | 4 | Actualización del historial y prueba de duplicado, abierto y preventiva. |

### Campos que conectan las fuentes
- Historial: `OT`, `Aviso`, `Equipo`, `Fecha_creación`, `Fecha_inicio`, `Fecha_fin`, `Modo_falla`, `Downtime_h`, `Costo_total_CLP` y `Duración_OT_h`.
- Operación: `Equipo`, `Mes`, `Horas_requeridas`, `Horas_marcha` y `Horas_indisponibles_en_ventana`.
- Fallas: `Aviso`, `Equipo`, `Fecha_hora_ocurrencia` y `Modo_falla`.
- Cartera: `OT_simulada`, `Especialidad`, `Tecnicos_simultaneos`, `Duracion_h`, `HH_pendientes`, ventanas y tres campos de preparación.
- Capacidad: `Fecha`, `Especialidad`, `Max_tecnicos_simultaneos` y `Capacidad_neta_HH`.
- Economía: combinación `Equipo` + `Modo_escenario` y los cinco supuestos del tratamiento.

Los nombres con acentos y los identificadores deben leerse de forma consistente. Conserven el valor original visible y, si lo necesitan, agreguen una clave auxiliar documentada para relacionar equipos. Un cambio de clave no debe mezclar equipos distintos.

**Regla importante:** el lote 07 se agrega al historial en una copia de trabajo. No reemplaza el parte de operación, las fallas confirmadas ni la cartera. Su equipo está fuera de los seis pilotos.

<!-- page -->
# 5. Importación y control de calidad
## Prompt P01: leer sin perder el significado

Primero logren una carga fiel y una tabla de observaciones. En el historial y el lote hay apóstrofes iniciales usados para almacenar valores como texto. Quiten únicamente ese prefijo cuando corresponda; no eliminen apóstrofes internos de descripciones.

### Reglas para implementar
- Leer UTF-8 y tolerar BOM. Mantener OT, Aviso y Equipo como identificadores de texto.
- Convertir las fechas del historial con formato `DD-MM-AAAA HH:mm`; reconocer por separado los formatos ISO de los adjuntos y el mes `AAAA-MM`.
- Convertir las columnas numéricas declaradas. Preservar los vacíos como ausencias; una fecha vacía no es cero y un número ausente no equivale a un cero válido.
- Excluir de la base tratada las filas cuyo fin sea anterior al inicio, conservando fila original y motivo. Mantener fechas iguales y registros sin fin, con las marcas aplicables.
- Marcar detención mayor que duración de OT; conservar las horas registradas en la cohorte principal del caso. La sensibilidad es un análisis separado.
- Detectar duplicados exactos con los campos originales de negocio. Una misma OT con datos distintos requiere revisión; no se elimina solo por compartir un identificador.

```prompt
Implementa la lectura de los CSV 00-07 con Papa Parse y tipos explícitos. Conserva cada fila original y agrega archivo y número de fila como trazabilidad, sin incluir esos metadatos en la comparación de duplicados. Normaliza apóstrofe inicial, espacios y tipos según el diccionario, manteniendo los originales.
Separa originales, duplicados exactos, exclusiones por fin anterior a inicio y base tratada. Agrega observaciones de datos ausentes, fechas inválidas y detención mayor que duración, indicando qué cálculo queda afectado. No uses la eliminación general de filas con vacíos ni sustituyas los vacíos por cero.
Muestra un resumen y una tabla descargable con motivo y registro de origen. Comprueba con los CSV del caso 1.587 filas originales, 106 exclusiones cronológicas y 1.481 tratadas. Estos valores son controles en las pruebas; el resultado de la pantalla debe provenir de la lectura y las reglas. Reporta cualquier diferencia antes de avanzar.
```

**Cierre:** seleccionen una fila excluida, una observada y una conservada y expliquen qué regla se aplicó. El reporte permite encontrarla en el CSV original.

<!-- page -->
# 6. Cohorte e indicadores
## Prompt P02: distinguir las poblaciones

La cohorte histórica incluye correctivos no planificados creados en 2025, con Aviso informado y cerrados al 31-12-2025, sobre la base tratada. El cierre exige estado cerrado y fecha de fin válida anterior al 01-01-2026. Cuenten avisos distintos y conserven una regla explícita para sumar horas y costos sin duplicar filas.

Los pendientes de este análisis son los candidatos correctivos no planificados de 2025 que no cumplen el cierre al corte. No se obtienen contando todas las celdas vacías del historial.

| Indicador de pilotos | Fórmula y fuente |
| --- | --- |
| Tasa de fallas | 1.000 x eventos confirmados del CSV 03 / horas de marcha del CSV 02. |
| MTBF | Horas de marcha / eventos confirmados del mismo equipo y período. |
| Disponibilidad | 1 - horas indisponibles en ventana / horas requeridas, desde el CSV 02. |

Los eventos confirmados se cuentan por ocurrencia en 2025 e incluyen los que siguen abiertos. Una OT cerrada del historial no sustituye ese evento. Si falta el denominador o vale cero, indiquen **No estimable**; con marcha positiva y cero fallas, la tasa puede ser cero y el MTBF no es finito estimable a partir de esa muestra.

```prompt
Implementa funciones puras para construir la cohorte y calcular indicadores. Usa creación desde 2025-01-01 inclusive hasta 2026-01-01 exclusivo; Correctivo, Planificado=No y Aviso no vacío. Para el cierre verifica estado y Fecha_fin anterior a 2026-01-01. Separa pendientes y muestra el filtro exacto.
Obtén N como avisos distintos y suma Downtime_h y Costo_total_CLP de las filas elegibles sin duplicados. Si un mismo aviso presenta modos incompatibles, informa el conflicto en lugar de asignarlo dos veces silenciosamente.
Calcula por separado los indicadores de pilotos con los CSV 02 y 03, coincidiendo equipo y período. Devuelve valor, unidad, numerador, denominador y registros de respaldo. No reemplaces ausencia por cero. Añade pruebas de denominador cero, evento abierto confirmado y fuente faltante. Compara los resultados con nuestro Excel y explica las diferencias por población antes de redondear.
```

**Cierre:** el grupo puede explicar por qué el historial tiene 327 avisos de la cohorte, mientras un piloto usa otro recuento de eventos para confiabilidad.

<!-- page -->
# 7. Pareto y Jack Knife
## Prompt P03: gráficos que respondan a los datos

Para el mismo alcance filtrado calculen, por modo, avisos distintos, detención total, costo y detención media. Construyan tres ordenamientos independientes. El acumulado usa el total de la población completa, aunque muestren solo los primeros modos.

En el Jack Knife, el eje X es frecuencia y el eje Y es detención media por aviso. Ambos son logarítmicos. Los cortes del caso son **N/Q** y **D/N**, donde N es el total de avisos, Q los modos y D la detención total del mismo alcance. Los cortes de bombas se calculan sobre bombas.

```prompt
Crea tres Pareto con barras y línea acumulada en eje secundario de 0 a 100 %, ordenando de mayor a menor frecuencia, detención o costo según la vista. Desempata de manera determinista y muestra valores, unidades y alcance. Si agrupas una cola como Otros, conserva el denominador total y explica esa agrupación.
Construye un scatter Jack Knife con ejes logarítmicos reales, líneas N/Q y D/N y etiquetas o tooltip por modo. Clasifica cuadrantes con una convención explícita para igualdad con el corte. No reemplaces ceros por valores pequeños inventados: informa los puntos no representables en logaritmos y conserva su detalle en la tabla.
Agrega filtros por área, familia y equipo. Recalcula agregados y cortes usando el mismo subconjunto en cada gráfico. Permite consultar las OT y los avisos del modo seleccionado. Incluye un contraste específico para Bomba centrífuga. Prueba que el acumulado termine en 1, que el orden cambie al cambiar de criterio y que los cortes coincidan con el Excel.
```

### Qué revisar en pantalla
- El título indica si observan planta, familia, área o equipo.
- Los ejes, unidades y porcentajes son legibles; el acumulado no usa un eje de costo u horas.
- La tabla completa permite verificar lo que un resumen visual omite.
- Los filtros no modifican silenciosamente una ficha RCM de un equipo que permanece fijo.

**Cierre:** seleccionen un modo que cambie de posición entre dos Pareto y expliquen por qué su prioridad depende del criterio. Reconstruyan uno de los cortes desde la tabla.

<!-- page -->
# 8. Criticidad, FMECA y RCM
## Prompt P04: digitalizar decisiones sustentadas

Trasladen las decisiones de su Excel validado. Los CSV aportan contexto y algunos parámetros; las funciones, efectos, respuestas RCM y justificaciones deben revisarse técnicamente. La plataforma debe distinguir un dato de fuente, una decisión del equipo y un supuesto pendiente de validación.

La frecuencia del escenario se obtiene con eventos confirmados del mismo equipo y modo: 0 -> nivel 1; 1 -> 2; 2 -> 3; 3-4 -> 4; 5 o más -> 5. El riesgo es frecuencia por el máximo de seguridad, ambiente y producción. Las clases son 1-4 Bajo, 5-9 Medio, 10-15 Alto y 16-25 Crítico. Seguridad o ambiente igual a 5 exige escalamiento según la pauta.

```prompt
Implementa la matriz con los CSV 01 y 03 y la escala del caso. Muestra por escenario los eventos, la frecuencia, las tres severidades, riesgo, clase y condición de escalamiento. Conserva el A/B/C original como otra clasificación.
Agrega formularios para dos modos de un mismo activo: ID único, función y estándar, falla funcional, modo, efecto, consecuencia, controles, fuente e incertidumbre. Permite ingresar o importar nuestras respuestas validadas del Excel y guardarlas como proyecto local.
Implementa un recorrido RCM basado en el Diagrama_RCM_II.pdf que adjunto. Lee el diagrama antes de programar las ramas; si no puedes acceder, indícalo. Registra preguntas, respuestas, evidencia, consecuencia y salida. Verifica coherencia con el efecto del FMECA y conserva los ID en acción, tarea, OT y seguimiento. No deduzcas una tarea solo por el nombre del modo ni inventes un intervalo P-F. Si un dato falta, registra qué se necesita y la validación propuesta. Muestra también las acciones por defecto y el escalamiento aplicable.
```

### Comprobación técnica
Recorran un ID desde su efecto hasta su acción. Para una tarea a condición expliquen señal, umbral y margen para detectar y actuar. Para otra política, revisen los antecedentes que la sustentan. Un intervalo propuesto debe estar identificado como tal.

**Cierre:** se pueden reconstruir dos rutas RCM completas sin interpretar una etiqueta suelta como si fuera toda la justificación.

<!-- page -->
# 9. Backlog, programa y OT
## Prompt P05: comprobar factibilidad

El backlog total y el listo usan HH pendientes o listas divididas por la capacidad neta semanal de la misma especialidad. Una orden está lista cuando materiales, permisos y alcance están preparados. No supongan capacidad infinita ni compensen una especialidad con otra.

```prompt
Lee la cartera 04 y la capacidad 05. Calcula backlog total y listo por especialidad. Mantén las diez órdenes y permite indicar programada, diferida o retenida, junto con motivo y acción para levantar la restricción.
Construye un programa editable para la semana simulada del 5 al 9 de enero de 2026. Para cada OT seleccionada valida preparación, fecha, ventana, plazo, turno y duración continua. Calcula HH como técnicos simultáneos por duración y reconcilia con HH_pendientes.
Comprueba por separado HH netas diarias y técnicos concurrentes de cada especialidad. Para concurrencia usa los intervalos de inicio y fin; no basta con dividir las HH del día por las horas del turno. Muestra el conflicto y las OT que lo causan. Si propones automáticamente un programa, declara el criterio de selección y conserva la posibilidad de revisarlo.
Agrega detalle de una OT vinculada a un ID FMECA y a una salida RCM: alcance, secuencia, competencias, materiales, permisos, aceptación y responsable. Para casos de seguridad o ambiente grave conserva el escalamiento aunque la OT no esté lista. No generes registros de ejecución reales a partir del programa propuesto.
```

### Prueba que deben realizar
Programen dos OT que compitan por una ventana y comprueben que la plataforma señala el exceso o el incumplimiento. Corrijan el programa y repitan la comprobación. Conserven la evidencia de ambos estados.

La capacidad del caso es 60 HH semanales de mecánica, 30 de eléctrica y 30 de instrumentación. Las HH pendientes son 44, 7 y 11; las listas son 26, 7 y 7. Estos controles no demuestran por sí solos que cualquier combinación diaria sea factible.

**Cierre:** otra persona puede explicar qué se programa, qué queda pendiente y cuál es la restricción concreta de cada orden no seleccionada.

<!-- page -->
# 10. Economía y seguimiento
## Prompt P06: resultados esperados y supuestos editables

Obtengan H0 y C0 de la cohorte del mismo equipo y modo del tratamiento. Los supuestos vienen del CSV 06: reducción de frecuencia rf, reducción de detención media rd, fracción productiva s, margen m y costo anual Ctrat.

```text
H1 = H0 * (1 - rf) * (1 - rd)
L0 = C0 + s * H0 * m
L1 = C0 * (1 - rf) + s * H1 * m
Beneficio neto anual = L0 - L1 - Ctrat
```

Las fracciones están entre 0 y 1. H se expresa en horas/año; m en CLP/h; C0, pérdidas, tratamiento y beneficio en CLP/año. Los cálculos usan precisión completa y se redondean solo al presentar.

```prompt
Implementa el cálculo económico por Equipo y Modo_escenario. Vincula H0 y C0 al detalle de la cohorte y los cinco supuestos al CSV 06. Muestra cada paso de la fórmula, unidad y fuente. Permite editar supuestos en una copia de escenario y restaurar los originales.
Valida presencia y rango de entradas. Un cero válido debe calcular; una entrada ausente debe mostrar No estimable y explicar qué falta. No conviertas automáticamente los vacíos en cero. No dupliques pérdida productiva dentro de C0 y de s*H*m.
Prueba rf=0 y rd=0: H1 debe ser H0. Si además Ctrat=0, el beneficio debe ser cero; con tratamiento positivo y ninguna mejora, debe ser negativo por ese costo. Comprueba un escenario del Excel.
Incluye dos fichas de seguimiento: efecto y ejecución, con fórmula, fuente, unidad, línea base, meta, responsable, plazo, frecuencia y acción ante desvío. Cuando no hay ejecución observada, deja explícita esa ausencia. Presenta la mejora del tratamiento como estimación y conserva la revisión de seguridad o ambiente aunque el beneficio sea negativo.
```

**Cierre:** el grupo rastrea un supuesto hasta la fuente y explica qué significa el beneficio y bajo qué condición se sostendría. Una reducción de frecuencia no implica automáticamente la misma mejora porcentual de disponibilidad.

<!-- page -->
# 11. Dashboard, trazabilidad y guardado
## Prompt P07: ordenar la información para decidir

El tablero debe responder: qué problema destaca, qué activo se propone intervenir, con qué fundamento, qué restricción existe y cómo se verificará la mejora. Utilicen menús, filtros, títulos y unidades que permitan reconocer la población de cada resultado.

```prompt
Integra un dashboard en español con navegación para Resumen, Datos, Indicadores, Malos actores, Criticidad y RCM, Planificación, Economía y Validación. Usa jerarquía visual clara, tablas legibles y diseño adaptable.
Agrega Cargar caso y Cargar mis CSV. Informa archivos disponibles y faltantes y qué funciones requieren cada fuente. Conserva una copia base y un estado base+lote. Al cambiar archivos o filtros recalcula el motor y actualiza tablas y gráficos.
Cada indicador debe permitir revisar fórmula, numerador, denominador, población, período y registros. Cada decisión debe mantener ID, activo, fuente y estado de validación. Si una ficha no cambia con los filtros generales, rotúlala con su alcance real.
Implementa descarga de resultados CSV y exportación/importación del proyecto en JSON con versión de esquema, fuentes, decisiones y supuestos. Valida la estructura al abrirlo y restituye correctamente fechas, vacíos y números. No dependas solo de datos en memoria para guardar el trabajo. Incluye un aviso visible del estado de ejecución real del programa y una forma de restaurar el caso.
```

### Prueba de uso
Pidan a otro integrante que abra la aplicación desde cero. Debe poder cargar el caso, seleccionar un equipo, interpretar un gráfico, encontrar el dato de origen y guardar su proyecto. Después debe reabrirlo y recuperar sus decisiones y supuestos.

Prueben también la ausencia de una fuente. Si no hay parte de operación, el programa no debe mostrar una disponibilidad inventada. Si solo se carga el historial, las funciones que sí disponen de datos pueden permanecer disponibles.

**Cierre:** la aplicación muestra una recomendación con respaldo y permite revisar su evidencia sin abrir el código.

<!-- page -->
# 12. Validación y lote de prueba
## Prompt P08: demostrar concordancia

Comparen antes de formatear. Conteos, claves y decisiones exigen igualdad exacta; para decimales declaren tolerancias. Por ejemplo, 0,000001 h para sumas y cortes y 1 CLP para la presentación monetaria. Si necesitan otra tolerancia, justifíquenla y mantengan el cálculo sin redondeo intermedio.

| Control del caso | Base | Base + lote |
| --- | --- | --- |
| Filas recibidas | 1.587 | 1.591 |
| Duplicados exactos | 0 | 1 |
| Filas tratadas, sin duplicado ni cronología invertida | 1.481 | 1.484 |
| Avisos de la cohorte | 327 | 328 |
| Detención de la cohorte, h | 2.580,5 | 2.586,5 |
| Costo de la cohorte, CLP | 511.950.484 | 513.150.484 |
| Modos de la cohorte | 42 | 42 |
| Pendientes del análisis | 55 | 56 |

```prompt
Crea una tabla de concordancia con prueba, versión de fuente, población/filtro, unidad, valor Excel, valor plataforma, diferencia, tolerancia, evidencia y resultado. Implementa pruebas automáticas del motor para los controles de esta guía y los valores de nuestro Excel. Los valores de referencia deben estar separados del cálculo de la aplicación.
Agrega el CSV 07 al historial en una copia. Verifica un correctivo elegible adicional con 6 h y 1.200.000 CLP; una preventiva fuera de la cohorte correctiva; un aviso abierto en pendientes; y una copia exacta que se cuenta una vez. Reaplicar el mismo lote no debe volver a sumar sus registros.
Comprueba que los indicadores de los seis pilotos, calculados con los CSV 02 y 03, permanezcan iguales. Prueba también filtros por familia, denominadores cero, valores ausentes y conflictos de programa. Ejecuta las pruebas, muestra las diferencias reales y corrige su causa. No cambies la referencia esperada solo para que una prueba pase.
```

**Cierre:** antes de cargar el lote, el grupo predice sus efectos. Después identifica los registros responsables y explica qué cálculos no cambian por conservar otra fuente y población.

<!-- page -->
# 13. Depuración y registro de IA
## Prompt P09 y evidencia de comprensión

Cuando una cifra difiera, revisen en orden: archivo y versión; tipos; exclusiones y duplicados; población y corte; unión de claves; agregación; denominador; presentación. Copien el error completo y el ejemplo mínimo que lo produce, conservando el archivo original.

```prompt
Ayúdame a corregir una diferencia sin reescribir el proyecto completo. La prueba es [nombre]; uso [archivos y versión]; población y filtro [detalle]; Excel entrega [valor y unidad] y la plataforma entrega [valor]. El error o salida completa es [pegar]. Adjunto las filas y la fórmula de referencia pertinentes.
Reproduce la diferencia, identifica la primera etapa que deja de coincidir y explica la causa. Propón una corrección acotada, agrega una prueba que detecte este mismo fallo y ejecútala junto con las pruebas relacionadas. Mantén los resultados de control independientes. Informa archivos cambiados, resultado observado y cualquier limitación pendiente. Si no puedes ejecutar, dilo y dame los pasos exactos para comprobarlo localmente; no afirmes que ya pasó.
```

### Registro mínimo: tres interacciones relevantes
| Campo | Qué deben anotar |
| --- | --- |
| Herramienta y fecha | Asistente, interfaz y momento de la interacción. |
| Solicitud | Prompt usado y archivos entregados como contexto. |
| Propuesta | Cambio o explicación que recibieron. |
| Comprobación | Prueba, dato o fórmula con que revisaron la propuesta. |
| Decisión del equipo | Aceptada, corregida o descartada y su razón. |
| Evidencia y autoría | Archivo, commit o captura y responsable de la revisión. |

Un registro puede describir un error de parseo de fecha, una confusión entre avisos y fallas confirmadas o una corrección de capacidad simultánea. El valor está en explicar qué comprobaron y por qué la solución final es válida.

No hace falta adjuntar conversaciones completas. Conserven las solicitudes y los fragmentos necesarios para comprender la comprobación. En los commits describan cambios concretos: por ejemplo, "Corregir corte de cierre y probar aviso abierto".

**Cierre:** cada integrante puede explicar una decisión o prueba propia con su evidencia; mencionar el nombre de una herramienta no demuestra comprensión del resultado.

<!-- page -->
# 14. Suban el proyecto a GitHub
## Prompt P10: preparar la publicación en Pages

Usen un repositorio de su equipo y conserven el código editable. Incluyan los datos simulados, instrucciones, pruebas y el sitio compilado. La configuración siguiente permite que el responsable active Pages después.

1. Configuren Vite con `base: './'` y salida `docs/`. Carguen los CSV de ejemplo mediante rutas relativas compatibles con la carpeta del repositorio.
2. Eviten rutas de servidor para las vistas: usen navegación interna o basada en hash. Una dirección a una ruta inexistente puede fallar al recargar en un alojamiento estático.
3. Ejecuten las pruebas y `npm run build`. Revisen el sitio generado con la vista previa local.
4. Incluyan `docs/.nojekyll` y suban el contenido generado junto con el código. No suban `node_modules`, claves, `.env` ni el entorno `.venv`.
5. En GitHub, el responsable selecciona Settings > Pages > Deploy from a branch > main > /docs y guarda. Comprueba después la URL y la carga de archivos.

GitHub documenta el alojamiento estático y Vite explica los ajustes de base para publicar en un subdirectorio. También puede usarse un flujo de GitHub Actions; elijan y documenten una sola estrategia. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages), [Vite](https://vite.dev/guide/static-deploy.html#github-pages).

```prompt
Prepara este proyecto para publicar en GitHub Pages desde main/docs, dejando la activación al responsable. Revisa base relativa, rutas de recursos, navegación, archivos CSV y salida estática. Configura el build para conservar docs/.nojekyll. Agrega un README con instalación, ejecución, pruebas, generación del sitio, reglas de datos y pasos de Pages.
Ejecuta pruebas y build y verifica el sitio bajo un subdirectorio, no solo en la raíz local. Comprueba que cargar el caso, importar CSV, agregar el lote y abrir las vistas funcionan sin un servidor de cálculo. Revisa que no existan rutas personales, claves ni dependencias de Python en el navegador. Indica qué archivos se deben versionar y cómo actualizar docs tras futuros cambios. No publiques ni cambies ajustes de una cuenta sin autorización.
```

**Cierre:** otra persona clona el repositorio, instala las dependencias documentadas y repite la ejecución. El README distingue repositorio, aplicación publicada y versión evaluada.

<!-- page -->
# 15. Graben el video técnico
## Prompt P11: video de 10-12 minutos con demostración

Utilicen OBS Studio o el grabador de pantalla que ya tengan. Prueben antes un fragmento de audio y texto. En OBS se agregan fuentes de captura de pantalla o ventana y audio; revisen el archivo grabado antes de la toma completa. [Guía oficial de OBS](https://obsproject.com/kb/quick-start-guide).

| Tiempo orientativo | Qué mostrar y explicar |
| --- | --- |
| 0:00-1:00 | Problema, objetivo y alcance del caso. |
| 1:00-3:00 | Un tratamiento de calidad, la OT de origen y un indicador contrastado con Excel. |
| 3:00-5:00 | Pareto, Jack Knife, criticidad y razón de la prioridad. |
| 5:00-7:00 | Un modo FMECA, su ruta RCM, acción, recursos y seguimiento. |
| 7:00-10:00 | Carga base, cambio de filtro y lote: predicción, ejecución y explicación del duplicado y las poblaciones. |
| 10:00-12:00 | Recomendación, beneficio esperado, límite principal y un uso de IA comprobado o corregido. |

```prompt
Con los resultados y capturas reales que adjunto, redacta un guion de video de 10-12 minutos para explicar y demostrar nuestra plataforma de gestión de activos. Usa el orden de la tabla de esta guía. Para cada tramo indica mensaje técnico, pantalla o diapositiva, acción que ejecutaremos y evidencia que debe quedar legible.
Reserva intervenciones con voz propia para todos los integrantes, identificados por nombre. Cada persona explicará al menos una decisión o comprobación propia durante 30-60 segundos o más según su aporte. Incluye una transición clara entre Excel, plataforma y lote. No inventes resultados ni afirmes ejecución o mejoras observadas donde solo hay estimaciones. Si falta una captura o cifra, marca el dato pendiente para que lo completemos antes de grabar.
```

Identifíquense al intervenir. La cámara es opcional. Se permiten cortes de edición para ordenar el relato, pero la secuencia de carga y actualización debe permitir verificar qué ocurrió. Si la aplicación tarda, expliquen el estado en pantalla y conserven evidencia de la secuencia.

**Cierre:** el archivo se reproduce, tiene audio comprensible, filtros y unidades legibles y permite localizar el aporte técnico de cada integrante. Anoten sus minutos en la tabla de aportes.

<!-- page -->
# 16. Elaboren las diapositivas con IA
## Prompt P12: 8-10 láminas, PDF y editable

Usen el asistente para organizar y mejorar el relato y el editor de diapositivas que tengan disponible para diseñar y exportar. PowerPoint permite guardar una versión PDF conservando un archivo editable separado. [Exportación oficial a PDF](https://support.microsoft.com/en-us/office/save-powerpoint-presentations-as-pdf-files-9b5c786b-9c6e-4fe6-81f6-9372f77c47c8).

| Lámina sugerida | Contenido y evidencia |
| --- | --- |
| 1 | Problema, objetivo y alcance. |
| 2 | Archivos, calidad y población de análisis. |
| 3 | Indicadores con unidades y exposición. |
| 4 | Malos actores, Jack Knife y criticidad. |
| 5 | FMECA y ruta RCM de un modo. |
| 6 | OT, recursos y restricciones. |
| 7 | Programa, economía y seguimiento. |
| 8 | Plataforma, concordancia y prueba del lote. |
| 9 | Recomendación y límites. |
| 10 | Uso de IA y aportes verificables. |

Pueden integrar contenidos para entregar ocho o nueve láminas. Usen gráficos y capturas reales. Una imagen generada que parece un dashboard no sustituye la evidencia de la aplicación.

```prompt
Propón una presentación de 8-10 diapositivas basada únicamente en nuestros resultados verificados, capturas y tabla de concordancia adjuntos. Sigue la secuencia de esta guía. Para cada lámina entrega título que comunique el hallazgo, hasta tres ideas breves, gráfico o captura que debemos insertar y notas para quien explica.
Conserva población, unidades, período y nombres de activos. Distingue mejoras estimadas de resultados observados y presenta los supuestos de la recomendación. Incluye el papel de la IA y un ejemplo de propuesta que comprobamos o corregimos. No agregues cifras, causas o capturas ficticias. Señala cualquier dato que falte. La presentación apoyará una demostración real en video y debe exportarse a PDF y a un formato editable.
```

Si prefieren automatizar un archivo PPTX con Python, pueden pedir al asistente un script con **python-pptx** que utilice textos y gráficos ya revisados. Después abran el resultado, revisen cada lámina y exporten el PDF. La generación de un PPTX no comprueba que su contenido técnico sea correcto.

**Cierre:** todas las cifras coinciden entre Excel, aplicación, video y diapositivas. El PDF y el editable se abren y muestran gráficos y texto legibles.

<!-- page -->
# 17. Entrega y revisión final
## Evidencia que otra persona pueda reproducir

| Producto | Qué debe incluir |
| --- | --- |
| Excel | Libro completo, fórmulas, decisiones y tabla de referencia. |
| Repositorio | Código, los CSV del caso, dependencias, pruebas, README y versión identificable. |
| Aplicación | Carga de datos, análisis, decisiones, programa, economía y validación. URL si está publicada y ejecución local reproducible. |
| Informe | Informe breve y síntesis ejecutiva de una página según el enunciado. |
| Video | 10-12 minutos de explicación y demostración, con aportes individuales localizables. |
| Diapositivas | 8-10 láminas en PDF y formato editable. |
| Evidencias | Concordancia, lote, registro de IA y tabla de aportes con archivo, prueba y minuto. |

### Revisión cruzada antes de entregar
1. Un integrante que no implementó el módulo carga los CSV originales y llega a los mismos resultados.
2. Una fila de control permite reconstruir fuente, tratamiento, población y cálculo.
3. Los tres Pareto y los cortes del Jack Knife coinciden con el mismo alcance en Excel.
4. Un ID enlaza FMECA, RCM, acción, OT y seguimiento; los supuestos están visibles.
5. El programa comprueba ventanas, plazos, HH y técnicos simultáneos por separado.
6. La economía distingue cero válido y supuesto ausente y mantiene sus unidades.
7. El lote actualiza los totales correctos y reaplicarlo no duplica eventos.
8. El proyecto puede guardarse y reabrirse, y el sitio funciona bajo el subdirectorio de Pages.
9. Se reproduce el video y cada persona puede explicar su evidencia técnica.
10. Los enlaces y archivos de entrega abren para el docente.

### Cómo se relaciona con la rúbrica
Excel aporta 25 puntos; plataforma, 25; interpretación, demostración e intervención en el cierre audiovisual, 40 grupales; aporte y comprensión, 10 individuales. Consulten los descriptores completos en **Rubrica_cierre_Excel_plataforma_video.pdf**.

La herramienta de IA puede ayudar a programar y comunicar. El equipo sigue siendo responsable de comprobar los datos, las reglas y las decisiones que presenta. Esta guía no introduce una nueva fecha, hora ni canal de entrega.

<!-- page -->
# 18. Fuentes para consultar
## Documentación oficial revisada el 14 de diciembre de 2026

### Herramientas de programación e IA
- [VS Code y GitHub Copilot: funciones de IA](https://code.visualstudio.com/docs/copilot/overview).
- [Codex: extensión e integración con el editor](https://developers.openai.com/codex/ide/).
- [Claude Code: inicio y uso en un proyecto](https://code.claude.com/docs/en/quickstart).

### Aplicación compatible con Pages
- [GitHub Pages: qué publica y cómo organiza los sitios](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages).
- [Vite: despliegue estático y base para GitHub Pages](https://vite.dev/guide/static-deploy.html#github-pages).
- [Papa Parse: lectura de archivos CSV en el navegador](https://www.papaparse.com/).
- [Plotly.js: ejes logarítmicos](https://plotly.com/javascript/log-plot/).
- [Vitest: inicio y ejecución de pruebas](https://vitest.dev/guide/).

### Verificación y automatización opcionales con Python
- [pandas: parámetros de lectura de CSV](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html).
- [NumPy: propósito y operaciones numéricas](https://numpy.org/doc/stable/user/whatisnumpy.html).
- [Plotly para Python: gráficos logarítmicos](https://plotly.com/python/log-plot/).
- [pytest: pruebas y comparación numérica](https://docs.pytest.org/en/stable/getting-started.html).
- [openpyxl: lectura de libros y limitaciones de fórmulas](https://openpyxl.readthedocs.io/en/stable/tutorial.html).
- [python-pptx: creación y edición de presentaciones](https://python-pptx.readthedocs.io/en/latest/).
- [Python: entornos virtuales con venv](https://docs.python.org/3/library/venv.html).

### Cierre audiovisual
- [OBS Studio: captura de pantalla y configuración inicial](https://obsproject.com/kb/quick-start-guide).
- [PowerPoint: exportación a PDF](https://support.microsoft.com/en-us/office/save-powerpoint-presentations-as-pdf-files-9b5c786b-9c6e-4fe6-81f6-9372f77c47c8).

### Fuentes de la asignatura
En la carpeta 01_Estudiantes: **Pauta_completar_Excel.pdf**, **Pauta_desarrollo_y_entrega_trabajo_final.pdf**, **Rubrica_cierre_Excel_plataforma_video.pdf**, **Enunciado (actualizado).pdf**, **Diagrama_RCM_II.pdf** y los CSV originales de **Adjuntos_CMMS**. Los controles numéricos se contrastaron con el desarrollo completo del caso.

La disponibilidad y la interfaz de las herramientas pueden cambiar. Consulten su documentación para instalación y acceso; la evaluación se basa en evidencia técnica reproducible y no en una marca o plan de suscripción.
