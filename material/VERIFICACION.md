# Verificación de la entrega

Revisión del 14 de diciembre de 2026, sobre la versión inicial de la plataforma.

| Comprobación | Resultado |
| --- | --- |
| Pruebas automatizadas del motor y reglas | 51 aprobadas con Vitest. |
| Compilación TypeScript y sitio estático | Correcta con `npm run build`. |
| Concordancia con referencia Excel del caso | 25 controles en base y base + lote, incluidas rutas y salidas RCM. |
| Verificación independiente con pandas | Controles base y lote coincidentes. |
| Pruebas de interfaz en navegador | 42 comprobaciones aprobadas, sin excepciones JavaScript ni recursos fallidos. |
| Alojamiento estático bajo subdirectorio | Probado el contenido de `docs/` con recursos relativos y navegación por hash. |
| Vistas de escritorio y móvil | Nueve secciones comprobadas, sin desborde horizontal de la página. Las tablas anchas permiten desplazamiento interno. |
| Material PDF | Rúbrica de 5 páginas y guía de 19 páginas, revisadas en sus renderizados. |

Las pruebas del motor cubren carga original, apóstrofes, fechas, exclusiones, duplicados, fuentes faltantes, confiabilidad, Pareto, cortes propios de bombas, criticidad, ventanas, preparación, HH, concurrencia, economía con cero y ausencia, decisiones RCM e importación del proyecto.

La revisión de interfaz utilizó Chrome en escritorio de 1440 × 1000 y móvil de 390 × 844. Se cargaron los ocho archivos, se filtraron bombas, se aplicó y reaplicó el lote, se forzó una sobreasignación, se cambió el supuesto P-F, se verificaron ceros y entradas ausentes y se guardó y recuperó un proyecto. Se comprobó también rechazo de CSV incompleto conservando la carga anterior.

Estos controles verifican el caso simulado y su implementación. Los supuestos técnicos S00-S03 siguen identificados para validación; no equivalen a evidencia de planta. La publicación efectiva en GitHub Pages queda a cargo del propietario del repositorio.

Para repetir las comprobaciones de cálculo, ejecutar `npm test`; para compilar, `npm run build`; para el contraste opcional independiente, consultar `verification/verificar_caso.py` y sus dependencias.
