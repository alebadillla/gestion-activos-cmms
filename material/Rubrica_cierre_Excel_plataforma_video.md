# Rúbrica del trabajo final
## Excel, plataforma digital y cierre audiovisual
**Gestión de Activos ACT010-B | Guía de evaluación | 14 de diciembre de 2026**

El trabajo demuestra cómo transformar una descarga de CMMS en un diagnóstico, una intervención justificada y una plataforma digital verificable. Se conserva la distribución del trabajo original y se adapta la exposición presencial a un video con diapositivas elaboradas con apoyo de IA.

| Componente | Puntaje máximo | Aplicación |
| --- | --- | --- |
| Desarrollo en Excel | 25 | Evaluación del libro y su evidencia técnica. |
| Plataforma construida con apoyo de IA | 25 | Aplicación ejecutable, código, datos y pruebas. |
| Video y diapositivas | 40 | Puntaje grupal de comunicación técnica. |
| Aporte y comprensión individual | 10 | Puntaje propio de cada integrante. |
| Total por estudiante | 100 | Excel + plataforma + cierre grupal + aporte individual. |

### Cómo se asignan los puntos
Cada criterio se califica en uno de cuatro niveles: **100 %, 75 %, 50 % o 0 %**. El puntaje del criterio es su máximo multiplicado por el nivel alcanzado. Se suman los criterios sin redondear resultados intermedios. Por ejemplo, un criterio de 7 puntos en nivel 75 % aporta 5,25 puntos.

**Nivel 0 % común a todos los criterios:** no hay evidencia verificable o el producto no permite comprobar el criterio. Una captura aislada no acredita que una función se ejecute y recalcule.

La pauta de desarrollo del Excel continúa desde **Malos_Actores**, ya trabajado por el curso. El libro entregado conserva el desarrollo anterior y agrega las decisiones y el plan posteriores.

### Evidencias que acompañan la evaluación
Libro Excel con fórmulas; repositorio o proyecto editable; los mismos ocho CSV de la actividad; instrucciones de ejecución; tabla de concordancia y pruebas base/lote; video de 10-12 minutos; 8-10 diapositivas en PDF y editable; registro de al menos tres usos relevantes de IA y tabla de aportes individuales.

La guía técnica propone GitHub Pages. La plataforma debe trabajar con los archivos originales y sus adjuntos; los valores esperados sirven para comprobar el cálculo, nunca para sustituirlo. La selección de herramientas y el costo de una suscripción no dan puntaje adicional.

Esta rúbrica conserva los 25 puntos de Excel y los 25 de plataforma de la rúbrica original. Los 50 puntos finales se distribuyen en 40 grupales y 10 individuales según la modalidad audiovisual solicitada. No fija una nueva fecha, hora o canal de entrega.

<!-- page -->
# 1. Desarrollo en Excel
## 25 puntos

### E1. Calidad y trazabilidad de los datos - 6 puntos
**100 %:** conserva la fuente, tipifica los datos y documenta limpieza, exclusiones, duplicados, población y corte. Concilia OT, avisos, horas y costos y permite llegar a los registros que respaldan los resultados.

**75 %:** la base, la población y los resultados principales son correctos y rastreables; falta una comprobación secundaria o el fundamento de un tratamiento que no cambia la conclusión.

**50 %:** importa y trata parte de la base, pero deja errores en fechas, conteo único, tratamiento de vacíos o inclusión de registros que afectan los resultados.

### E2. Indicadores, fórmulas y tablero - 7 puntos
**100 %:** presenta fórmulas visibles y correctas, fuentes, exposición, período y unidades. Distingue avisos del historial de fallas confirmadas; muestra tendencia, filtros e interpretación coherente.

**75 %:** los indicadores centrales se verifican y sus denominadores son correctos; falta una medida secundaria, un filtro o parte de la interpretación mensual.

**50 %:** presenta cálculos parciales o usa una población, denominador o unidad incorrectos que cambian la interpretación; el tablero no permite reconstruir parte de los resultados.

### E3. Pareto, Jack Knife y criticidad - 7 puntos
**100 %:** entrega tres Pareto ordenados con acumulados correctos; Jack Knife con ejes logarítmicos, cortes y cuadrantes verificables; contraste por familia; matriz de criticidad, justificación de prioridad y escalamiento.

**75 %:** los análisis y la prioridad principal son correctos; falta un contraste secundario, una referencia o parte de la interpretación de criticidad.

**50 %:** los gráficos o la matriz están incompletos o contienen errores de orden, acumulado, cortes, ejes o consecuencia que debilitan la prioridad.

### E4. FMECA, RCM II y plan de intervención - 5 puntos
**100 %:** vincula dos modos de un activo con sus efectos, rutas RCM, tareas o acciones y fundamento técnico. Presenta una OT, programa factible, economía y dos indicadores de seguimiento; identifica supuestos y validaciones pendientes.

**75 %:** la cadena técnica y el programa son coherentes; falta un respaldo secundario de intervalo, OT, cálculo económico o seguimiento.

**50 %:** hay vínculos parciales entre modo, consecuencia, RCM e intervención; una decisión o restricción relevante carece de fundamento o comprobación.

**Aplicación del nivel 0 %:** según la regla común de la página 1. Los criterios E1-E4 suman 25 puntos.

<!-- page -->
# 2. Plataforma digital con apoyo de IA
## 25 puntos

### P1. Importación y validación de datos - 5 puntos
**100 %:** carga los CSV originales 00-06 y agrega 07 como lote de prueba. Conserva identificadores y fuente, trata apóstrofes, fechas y números; informa aceptados, duplicados, exclusiones y observaciones con su motivo.

**75 %:** la carga y las reglas principales son reproducibles; falta un motivo de tratamiento, un detalle de trazabilidad o una comprobación secundaria de un adjunto.

**50 %:** lee solo parte de los archivos, requiere una base previamente corregida o aplica tratamientos que impiden comprobar fielmente los resultados.

### P2. Indicadores, gráficos y filtros - 7 puntos
**100 %:** calcula desde los datos cargados indicadores, tres Pareto y Jack Knife, y recalcula al cambiar datos o filtros. Expone población, unidad y cortes y permite consultar el detalle de origen. Las funciones se ejecutan en la aplicación publicada o local entregada.

**75 %:** los resultados centrales se recalculan y son correctos; falta una vista secundaria, un detalle visual o un acceso secundario al respaldo.

**50 %:** parte del análisis es estático o presenta errores de filtros, denominadores, acumulados o cortes; el usuario no puede verificar los resultados principales.

### P3. Concordancia con Excel y actualización - 8 puntos
**100 %:** compara Excel y plataforma con la misma versión, población y filtros. Expone valor, diferencia, tolerancia y evidencia. Ejecuta base y lote y explica el correctivo, la preventiva, el abierto y el duplicado, así como los indicadores de pilotos que conservan su fuente.

**75 %:** la comparación principal coincide y la actualización funciona; falta una prueba secundaria, su evidencia o un detalle de tolerancia.

**50 %:** compara pocos controles, deja diferencias sin resolver o no demuestra que el lote y su duplicado se procesen correctamente. Una igualdad de cifras escritas manualmente no demuestra recálculo.

### P4. Decisiones, seguimiento y uso de IA - 5 puntos
**100 %:** muestra dos rutas RCM vinculadas al FMECA, acciones, OT, programa, economía y seguimiento. Identifica juicios técnicos y supuestos. Entrega código, README y al menos tres interacciones de IA con comprobación y decisión del equipo; otra persona reproduce el flujo.

**75 %:** la cadena de decisión y la ejecución se pueden rastrear; falta un detalle de seguimiento, evidencia de IA o instrucción secundaria.

**50 %:** la decisión está incompleta, el uso de IA no se verifica o las instrucciones y archivos no permiten reproducir una parte relevante del trabajo.

**Aplicación del nivel 0 %:** según la página 1. Los criterios P1-P4 suman 25 puntos.

<!-- page -->
# 3. Video y diapositivas con IA
## 50 puntos: 40 grupales y 10 individuales

### V1. Interpretación del diagnóstico - 15 puntos grupales
**100 %:** explica indicadores con población, período y unidades; contrasta los tres Pareto, interpreta Jack Knife y criticidad y fundamenta la prioridad con datos legibles y coherentes entre video, diapositivas y Excel.

**75 %:** interpreta los resultados principales y fundamenta la prioridad; omite una comparación o detalle secundario que no cambia su recomendación.

**50 %:** describe cifras sin interpretarlas o comete errores de población, exposición, cuadrante o riesgo que afectan el argumento técnico.

### V2. Demostración y verificación - 15 puntos grupales
**100 %:** muestra una fórmula y sus registros en Excel y reproduce el resultado en la plataforma. Demuestra carga base, cambio de filtro y actualización con el lote; predice y explica los efectos y la eliminación del duplicado. La secuencia permite comprobar la ejecución real.

**75 %:** demuestra la concordancia central y el efecto del lote; falta una comprobación o explicación secundaria.

**50 %:** muestra solo una parte del flujo o deja sin comprobar la coincidencia entre versiones, filtros y resultados actualizados.

### V3. Intervención y seguimiento - 10 puntos grupales
**100 %:** explica la ruta RCM de un modo desde su efecto y consecuencia, justifica la tarea o acción, intervalo o validación pendiente, recursos, ventana y restricción. Interpreta economía y explica cómo medirá la mejora. Expresa una recomendación y su límite principal.

**75 %:** la ruta y la propuesta son coherentes y factibles; falta un detalle secundario de intervalo, costo, recurso, restricción o seguimiento.

**50 %:** presenta una acción general sin evidencia suficiente para defender su selección, factibilidad o efecto esperado.

### V4. Aporte y comprensión - 10 puntos individuales
**100 %:** el integrante se identifica y explica con voz propia una decisión o prueba técnica realizada por él o ella, muestra su evidencia y precisa cómo la comprobó. La tabla de aportes permite ubicar archivo y minuto.

**75 %:** identifica un aporte verificable y explica la comprobación principal, con una imprecisión menor o un respaldo secundario incompleto.

**50 %:** describe un aporte de forma general, lee una explicación sin conectar la evidencia o no demuestra comprensión de su decisión o prueba.

**0 %:** no hay intervención técnica individual verificable o no se identifica al integrante y su aporte.

El video dura 10-12 minutos y las diapositivas tienen 8-10 láminas. Cada integrante participa con voz propia durante al menos 30 segundos; se recomienda 30-60 segundos o más según el aporte. La cámara es opcional. Se entrega PDF y editable de las diapositivas. El formato y la legibilidad se valoran por su efecto sobre la evidencia; no generan un puntaje separado ni duplican uno ya asignado.

<!-- page -->
# 4. Registro de evaluación
## Puntaje por equipo y por estudiante

| Código y criterio | Máximo | Nivel % | Puntos |
| --- | --- | --- | --- |
| E1. Calidad y trazabilidad | 6 | | |
| E2. Indicadores y tablero | 7 | | |
| E3. Pareto, Jack Knife y criticidad | 7 | | |
| E4. FMECA, RCM y plan | 5 | | |
| P1. Importación | 5 | | |
| P2. Indicadores, gráficos y filtros | 7 | | |
| P3. Concordancia y lote | 8 | | |
| P4. Decisión, seguimiento e IA | 5 | | |
| V1. Interpretación | 15 | | |
| V2. Demostración | 15 | | |
| V3. Intervención | 10 | | |
| Subtotal compartido del equipo | 90 | | |
| V4. Aporte individual | 10 | | |
| Total del estudiante | 100 | | |

Registrar equipo, integrantes, URL del repositorio, versión o commit evaluado, URL de la aplicación si existe y ubicación de Excel, video y diapositivas. Para V4, repetir la calificación por integrante.

### Cómo distinguir los criterios
En Excel se evalúan construcción y fundamento del análisis. En plataforma se evalúan implementación, recálculo y reproducibilidad. En el cierre audiovisual se evalúan comprensión, explicación y demostración de esa evidencia. Un mismo archivo puede respaldar varios criterios cuando se observan dimensiones distintas.

Las decisiones FMECA/RCM se juzgan con el contexto y los supuestos del grupo. No se exige copiar una única intervención ni el mismo programa horario de referencia; una variante debe justificar su lógica y cumplir las restricciones.

Los indicadores sin datos de ejecución real deben declarar la ausencia de línea base o registros. Una mejora estimada no equivale a una mejora observada. Un beneficio económico negativo no elimina por sí mismo una obligación de control de seguridad o ambiente.

### Referencias del curso
Rubricas.pdf, secciones 1 y 2; Pauta_completar_Excel.pdf; Pauta_desarrollo_y_entrega_trabajo_final.pdf; Enunciado (actualizado).pdf y Diagrama_RCM_II.pdf. Esta actualización reemplaza el formato presencial del componente de presentación por video y diapositivas.
