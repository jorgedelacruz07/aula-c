# Taller final 2026-2 · cobertura revisada

Fuente privada: `1INF01_01_Taller_Final_Propuesta_Solucion_2026_2.pdf`, 10 páginas, incorporada el 2026-12-04. SHA-256: `550bb0db008750ed2c89dfe95e10c6b102b80ba4bef61611c107a5d861f3c317`. El adjunto coincide con el original de administración. No se incorpora el PDF al repositorio ni a Hosting.

El taller contiene dos problemas integradores, desarrollados aquí con enunciados, C y datos de prueba propios, conservando sus modelos matemáticos. El contenido docente ocupa las páginas 1–9; la página 10 contiene únicamente la fecha. No se atribuyen estas soluciones propias al solucionario oficial ni se extrapolan sus reglas a otros cursos.

## Integración en el aula

Dos módulos intermedios después de cadenas y antes de recursión. Requieren entrada/validación, condiciones, ciclos, funciones y punteros; no requieren arreglos, estructuras, recursión ni memoria dinámica.

| Módulo                                                           | Inicio                                              | Aplicación                                                 | Reto                                                                 |
| ---------------------------------------------------------------- | --------------------------------------------------- | ---------------------------------------------------------- | -------------------------------------------------------------------- |
| Auditar viajes con ciclos anidados (`15-auditoria`)              | Un desplazamiento: diferencia, razón real y régimen | Franjas con eventos por centinela y reinicio de estado     | Varias unidades: omisiones, consolidación, mínimo, límites y alertas |
| Auditar lotes con módulos y referencias (`16-auditoria-modular`) | Validadores de configuración y unidad               | Función no lectora con múltiples salidas mediante punteros | Auditoría completa: validadores, lotes, evaluación y reporte modular |

Cada módulo tiene un ejemplo guiado con tres casos. Las seis prácticas tienen 48 casos adicionales (54 en total), solución comentada visible por defecto, descarga `.c`, plantilla opcional y guion docente. El alumno reconstruye el programa en su laptop; la ejecución web sirve como demostración.

Los identificadores anteriores permanecen estables. La numeración visible refleja la posición actual. La navegación conserva tres prácticas de la lección activa, sin filtros internos de otros temas.

## Mapa completo de conocimientos

| Páginas PDF | Conocimiento de la fuente                                                             | Cobertura                                       |
| ----------- | ------------------------------------------------------------------------------------- | ----------------------------------------------- |
| 1, 5–6      | Validación conjunta de configuración; terminar ante una configuración global inválida | Ambos módulos; validadores y retos              |
| 1–2, 5–6    | Validación por unidad; omitir una inválida sin consumir sus periodos                  | Ambos retos y práctica de validadores           |
| 2, 4, 6, 8  | Ciclos entidad → periodo → eventos; centinela antes de leer datos dependientes        | Franjas y ambos retos                           |
| 2, 4, 6, 8  | Estado anterior: inicializar al comienzo del periodo y actualizar tras cada evento    | Un viaje, franjas, un lote y retos              |
| 2, 6, 9     | División real; diferencia absoluta; fórmulas y unidades                               | Ejemplos guiados y las prácticas de evento/lote |
| 2–3, 6–7    | Acumuladores por periodo/unidad/global; contadores persistentes de régimen crítico    | Franjas y retos                                 |
| 3, 5, 7, 9  | Costos, límite inferior cero, alertas estrictas y mínimo entre unidades válidas       | Retos y ejemplo modular                         |
| 3, 5, 7, 9  | Primera unidad válida, empates, IDs originales y cero unidades válidas                | Retos con casos específicos                     |
| 7–9         | Prototipos, validadores, cálculo sin E/S y varias salidas mediante punteros           | Módulo y reto modular                           |
| 10          | Fecha, sin contenido docente adicional                                                | Registrada como página no docente               |

## Modelos y fronteras

### Ascensores · páginas 1–5

Configuración: `pMin >= -5`, `pMax <= 40`, `pMax-pMin >= 5`, entre 1 y 6 unidades y tarifa entre 0.50 y 2.50. Cada unidad acepta capacidad entre 300 y 1000 y entre 1 y 4 periodos. Una unidad inválida se omite conservando su ID.

En cada periodo, el piso anterior vuelve a `pMin`. Un peso `<= 0` termina antes de leer destino. Para cada viaje:

- `salto = abs(destino-anterior)+1`; incluso sin cambiar de piso el modelo prescribe un salto de 1.
- `razon = peso/capacidad`, con división real.
- `energia = 0.020*salto*(1+1.5*razon)*demanda`.
- Si `razon > 0.80`: `elongacion = 0.0050*salto*razon*razon*demanda` y aumenta el contador de sobrecargas.
- En caso contrario: `elongacion = 0.0015*salto*razon`. La demanda **no multiplica** esta rama.
- Actualizar el piso anterior después del viaje y sumar en el ámbito correcto.

Por unidad: `costo = energiaAcumulada*tarifa`, `vida = max(0,100-150*elongacionAcumulada)` y alerta cuando `vida < 60`. Un empate conserva la primera unidad válida; si no hay válidas se omite el mínimo. Una unidad válida sin viajes cuenta y conserva vida 100.

### Hornos · páginas 5–9

Configuración: mínimo entre 140 y 180, máximo entre 200 y 260, amplitud al menos 30, entre 1 y 8 unidades y tarifa entre 1.20 y 5.00. Cada horno acepta capacidad entre 4 y 24 y entre 1 y 4 turnos.

La temperatura anterior vuelve al mínimo en cada turno. Bandejas `<= 0` terminan antes de leer temperatura y tiempo. Por lote:

- `fc = (double)bandejas/capacidad`; la conversión ocurre antes de dividir.
- `salto = fabs(temperatura-anterior)`.
- `gas = (0.025*minutos*(1+0.80*fc)+0.008*salto)*humedad`.
- Es crítico si `temperatura > maxima || fc > 0.90`.
- Merma crítica: `0.12*(temperatura/100)*minutos*fc`.
- Merma normal: `0.04*(temperatura/100)*minutos`. La humedad **no multiplica** ninguna merma.

Las mermas del modelo se suman; no se promedian. Por unidad: `costo = gasAcumulado*tarifa`, `eficiencia = max(0,100-2.50*gasAcumulado-1.20*mermaAcumulada)` y alerta cuando `eficiencia < 55`. Los límites `.90`, temperatura máxima y eficiencia 55 no activan por igualdad la condición estricta correspondiente.

La fuente exige validadores de planta y unidad y al menos una función no lectora que modifique dos o más resultados mediante punteros. C pasa también los punteros por valor: se copia la dirección y la indirección permite cambiar los objetos del llamador.

## Aclaraciones para enseñar con precisión

- No se prescribe una prohibición de `for`, `break` o arreglos: el C del taller usa `for`/`for`/`while`. Las restricciones del archivo Parcial/Anidados no se trasladan a este taller.
- El texto pide leer juntos los extremos del rango, aunque un ejemplo/pseudocódigo separa sus lecturas. Aula C usa la configuración agrupada y una entrada completa por ejecución.
- Sobrepasar capacidad o temperatura máxima activa las fórmulas; no se rechaza como si fuera un error de lectura. Los factores positivos asumidos por la fuente se comprueban, junto con `scanf` y finitud, en estas adaptaciones.
- El C de referencia de la fuente no comprueba todas las conversiones. Las versiones propias sí detectan entrada incompleta/no numérica y evitan usar valores sin inicializar.
- El umbral se compara contra el `double` interno, no contra su impresión con dos decimales. Un valor mostrado como `55.00` puede ser ligeramente menor; no se añade un epsilon arbitrario.
- Son modelos académicos para enseñar programación, sin inferir validación de ingeniería para equipos reales.

## Trazabilidad y administración

`web/js/final-workshop.js` contiene metadatos, casos, referencias y plantillas. Las ocho soluciones viven exclusivamente en C: dos ejemplos en `lecciones/` y seis prácticas en `lecciones/practicas/`. `scripts/build-final-workshop.mjs` proyecta offline esos datos y fuentes a `.cache/final-workshop-reviewed.json`; no llama a IA ni publica por sí mismo.

La proyección pasa `safeDraft`, conserva códigos de salida, guía docente y explicaciones de símbolos y registra la cobertura. Tras verificarla, se aplica únicamente al documento subido y a su material derivado, conservando el original privado y una copia privada del borrador anterior. Los ocho documentos anteriores no se publican como parte de esta entrega.

El análisis automático sigue siendo una selección representativa acotada. La cobertura completa de este taller se obtuvo revisando el documento y comprobando los programas, no aumentando llamadas pagadas ni prometiendo extracción exhaustiva automática de futuros PDF.
