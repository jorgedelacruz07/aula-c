/* Contenido propio a partir de los conceptos del taller; el PDF original es privado.
 * Las fórmulas se conservan para estudiar el modelo, con programas y datos nuevos. */
const sourceTitle = "Taller para el Examen Final · Fundamentos de Programación · 2026-2";
const prerequisites = ["03-entrada", "04-decisiones", "05-ciclos", "06-funciones", "07-punteros"];
const numericContract =
  "Ampliación didáctica: comprueba scanf y rechaza NaN/infinito; demanda, humedad y tiempo deben ser positivos cuando se soliciten. Se suponen enteros y cálculos representables. No se almacenan viajes ni lotes en arreglos.";
const elevatorModel =
  "Modelo (PDF pp. 1–2): salto=|destino-anterior|+1; r=peso/capacidad; E=.020*salto*(1+1.5*r)*demanda. Si r>.80, L=.0050*salto*r*r*demanda y cuenta una sobrecarga; si r<=.80, L=.0015*salto*r, sin demanda. Actualiza anterior solo después del viaje.";
const ovenModel =
  "Modelo (PDF pp. 5–7): salto=|temperatura-anterior|; fc=(double)bandejas/capacidad; G=(.025*minutos*(1+.80*fc)+.008*salto)*humedad. Si temperatura>maxima O fc>.90, M=.12*(temperatura/100)*minutos*fc y cuenta un crítico; en otro caso M=.04*(temperatura/100)*minutos. Humedad no multiplica M.";
const starter =
  "/* Plantilla del taller: reconstruye el contrato y una traza antes del código. */\n#include <stdio.h>\n\nint main(void) {\n    /* TODO: lee, valida, procesa y presenta según el enunciado. */\n    /* TODO: conserva cada acumulador en el ámbito que le corresponde. */\n    return 0;\n}\n";

export const finalWorkshopLessons = [
  {
    id: "15-auditoria",
    title: "Auditar viajes con ciclos anidados",
    everyday:
      "Una bitácora de mantenimiento reúne viajes, franjas y ascensores sin guardar listas de eventos.",
    level: "Intermedio",
    topic: "Auditorías en flujo",
    minutes: 55,
    sourceTitle,
    sourcePages: [1, 2, 3, 4, 5],
    prerequisites,
    concept:
      "Taller final, PDF pp. 1–5: combina configuración, unidades, periodos y eventos. Los ciclos de unidades y periodos tienen cantidad fija; el de eventos termina con peso<=0, sin leer destino. Reinicia anterior=piso mínimo, viajes, energía y elongación en cada periodo; conserva sobrecargas y totales de la unidad hasta terminarla. El ejemplo guiado usa capacidad 500, demanda 1 y piso inicial -1; lee pares peso/destino hasta el peso centinela.",
    why: `${elevatorModel} Configuración completa: piso mínimo>=-5, máximo<=40, amplitud>=5, N en 1..6 y tarifa en .50..2.50. Lee juntos los extremos; el resto, individualmente. Una configuración inválida termina todo; capacidad fuera de 300..1000 o franjas fuera de 1..4 omite solo la unidad. Costo=energía*tarifa; vida=max(0,100-150*elongación), alerta solo si vida<60. Suma costos válidos y conserva el primer ID de menor vida; sin unidades válidas no hay mínimo. fabs calcula valor absoluto real; isfinite descarta valores no finitos; break sale del ciclo más interno. El taller permite for y while. ${numericContract}`,
    trap: "No arrastres la posición entre franjas ni reinicies el total del ascensor en cada viaje. r=.80 es normal; un destino igual todavía tiene salto 1. Peso mayor que la capacidad se procesa como sobrecarga, sin rechazo adicional. No se impone una validación de destino ausente en el documento.",
    teacher:
      "Traza tres columnas de alcance: viaje → franja → ascensor → edificio. Borra únicamente la fila de estado de la franja al iniciar la siguiente.",
    teacherDetails: {
      questions: [
        "¿Qué dato deja de leerse al recibir un peso negativo?",
        "¿Por qué el primer ascensor válido debe poder ser crítico aunque tenga vida 100?",
        "¿Qué cambia al usar < en vez de <= para actualizar el mínimo?",
      ],
      blindspots: [
        "Aplicar demanda a la elongación normal.",
        "Confundir ID original con cantidad de unidades válidas.",
        "Rechazar sobrecarga en lugar de calcularla.",
        "Usar porcentajes ya redondeados para decidir una alerta.",
      ],
      rubric: [
        "Ubica cada inicialización en su alcance y justifica el centinela.",
        "Respeta ambos regímenes y el +1 del salto.",
        "Resuelve cero unidades válidas, empates, clamp y alerta estricta.",
        "Comprueba lecturas antes de usar los datos.",
      ],
      blackboard:
        "id | franja | anterior | destino | salto | r | dE | dL → total de franja → total de unidad → costo/mínimo global.",
    },
    challenge:
      "Explica cómo modificar el ejemplo guiado para dos franjas independientes sin guardar un solo viaje; después contrasta con la práctica Aplicación.",
    path: "lecciones/15-auditoria.c",
    symbols: ["for", "while", "if / else", "++", "+=", "<=", "<", "||", "&&", "(tipo)", "%.2f", "return"],
    tests: [
      {
        name: "Viaje en el umbral normal",
        input: "400 3\n0\n",
        output: "Viajes: 1 | Energia: 0.220000 | Vida: 99.10\n",
      },
      {
        name: "Centinela sin destino",
        input: "-4\n",
        output: "Viajes: 0 | Energia: 0.000000 | Vida: 100.00\n",
      },
      { name: "Lectura no finita", input: "nan\n", output: "Entrada invalida\n", exitCode: 1 },
    ],
  },
  {
    id: "16-auditoria-modular",
    title: "Auditar lotes con módulos y referencias",
    everyday:
      "Una planta necesita separar reglas de aceptación, cálculo por lote y reporte de mantenimiento.",
    level: "Intermedio",
    topic: "Auditorías modulares",
    minutes: 65,
    sourceTitle,
    sourcePages: [5, 6, 7, 8, 9],
    prerequisites,
    concept:
      "Taller final, PDF pp. 5–9: divide la auditoría en validadores de planta/unidad, cálculo por lote y evaluación por horno. Una función no dedicada a leer debe modificar al menos dos resultados mediante punteros. C sigue pasando por valor: se copian direcciones y la indirección modifica los objetos del llamador. El ejemplo guiado lee gas total, merma total y tarifa; devuelve costo y eficiencia por dirección.",
    why: `${ovenModel} Planta válida: mínima en 140..180, máxima en 200..260, amplitud>=30, N en 1..8 y tarifa en 1.20..5. Capacidad en 4..24 y turnos en 1..4; una unidad inválida se omite. Cada turno reinicia anterior=mínima. Bandejas<=0 termina el turno antes de leer temperatura o minutos. Suma gas y merma entre lotes/turnos, sin promediar porcentajes; costo=gas*tarifa; eficiencia=max(0,100-2.50*gas-1.20*merma); alerta solo si eficiencia<55. Conserva el primer mínimo válido y omite esa línea si no existe. fabs e isfinite pertenecen a math.h; el cast debe preceder a la división. ${numericContract}`,
    trap: "Con fc=.90 y temperatura=máxima el lote es estándar; basta superar cualquiera de esos límites para ser crítico. Las bandejas sobre capacidad y la temperatura sobre el máximo no se rechazan: activan el modelo. No mezcles funciones que calculan con impresiones que impiden reutilizarlas.",
    teacher:
      "Dibuja cajas gas, merma y críticos en main; pasa sus direcciones y sigue tres escrituras. Luego reinicia solo los acumuladores de turno y conserva críticos del horno.",
    teacherDetails: {
      questions: [
        "¿Qué pierde (double)(bandejas/capacidad) frente a (double)bandejas/capacidad?",
        "¿Por qué (*criticos)++ necesita paréntesis?",
        "¿Una temperatura superior al máximo es dato rechazado o régimen de operación?",
      ],
      blindspots: [
        "Usar && donde el régimen crítico exige ||.",
        "Reiniciar críticos en cada turno.",
        "Modificar copias escalares esperando actualizar main.",
        "Arrastrar la última temperatura al turno siguiente.",
      ],
      rubric: [
        "Escribe validadores con contratos separados y retorno lógico.",
        "Implementa un módulo de cálculo con dos o más salidas por dirección.",
        "Distingue contador del turno y contador del horno.",
        "Conserva min/max inclusivos, alerta estricta y primer empate.",
      ],
      blackboard:
        "main: gas/merma/críticos → &objetos → módulo: *gas += dG; *merma += dM; (*críticos)++ → main informa.",
    },
    challenge:
      "Integra el cálculo de lotes y la evaluación de hornos sin variables globales ni arreglos; justifica cada parámetro por valor o por dirección.",
    path: "lecciones/16-auditoria-modular.c",
    symbols: ["prototipo", "return", "&", "*", "(*p)++", "(tipo)", "||", "&&", "for", "while", "+=", "%.2f"],
    tests: [
      { name: "Dos salidas independientes", input: "2 3 3\n", output: "Costo: 6.00 | Eficiencia: 91.40\n" },
      {
        name: "Eficiencia truncada en cero",
        input: "40 0 1.2\n",
        output: "Costo: 48.00 | Eficiencia: 0.00\n",
      },
      { name: "Tarifa no finita", input: "2 3 inf\n", output: "Entrada invalida\n", exitCode: 1 },
    ],
  },
];

const practiceDefinitions = [
  {
    id: "practica-15-viaje",
    lessonId: "15-auditoria",
    title: "Inspeccionar un desplazamiento de prueba",
    difficulty: "Inicio",
    minutes: 20,
    sourcePages: [1, 2],
    statement:
      "Antes de registrar una jornada, calcula el salto, la ocupación, el consumo y el desgaste de un único viaje de prueba. Emplea el modelo del taller y muestra qué régimen eliges.",
    inputDescription:
      "anterior destino (enteros), capacidad peso demanda (reales), en ese orden. Capacidad 300..1000; peso y demanda positivos finitos. Los pisos son enteros representables, sin validación adicional de destino.",
    outputDescription:
      "Dos líneas: Salto y Ocupacion (3 decimales); Energia y Elongacion (6 decimales), Sobrecarga 0/1, exactamente como en los casos. Lectura o dominio inválido: Entrada invalida y retorno 1.",
    constraints: [
      "Usa división real y el salto absoluto más uno.",
      "No rechaces peso superior a capacidad: el régimen lo contempla.",
      numericContract,
    ],
    hints: [
      "Convierte los pisos a double antes de restarlos; fabs devuelve su diferencia absoluta.",
      "Comprueba r>.80, no r>=.80; la demanda solo aparece en una fórmula de elongación.",
    ],
    concept: "Una transición con estado anterior y dos regímenes de cálculo.",
    why: `${elevatorModel} Desarrollo: valida → calcula salto y razón → elige elongación → informa valores sin redondear durante el cálculo.`,
    trap: "Si ambos pisos coinciden, salto=1; con ocupación .80 la elongación todavía es normal.",
    teacher:
      "Compara dos viajes de igual distancia con r=.80 y r=.90; pide identificar qué términos cambian.",
    challenge: "Diseña un caso que detecte simultáneamente la ausencia de +1 y un >= incorrecto.",
    teacherDetails: {
      questions: [
        "¿Por qué el peso puede superar la capacidad sin invalidar este modelo?",
        "¿La presentación con tres decimales cambia la razón utilizada en el if?",
      ],
      blindspots: ["Aplicar demanda a ambos regímenes.", "Tratar el mismo piso como consumo cero."],
      rubric: [
        "Calcula con double y valida antes de dividir.",
        "Distingue frontera normal y sobrecarga estricta.",
        "Explica la resta convertida antes de ejecutarla.",
      ],
      blackboard: "anterior=-2, destino=2 → salto=5; 400/500=.80 → E=.330000, L=.006000 con demanda 1.5.",
    },
    tests: [
      {
        name: "Frontera normal y demanda distinta de uno",
        input: "-2 2 500 400 1.5\n",
        output:
          "Salto: 5 | Ocupacion: 0.800\nEnergia: 0.330000 kWh | Elongacion: 0.006000 mm | Sobrecarga: 0\n",
      },
      {
        name: "Sobrecarga sin cambio de piso",
        input: "2 2 500 450 1.5\n",
        output:
          "Salto: 1 | Ocupacion: 0.900\nEnergia: 0.070500 kWh | Elongacion: 0.006075 mm | Sobrecarga: 1\n",
      },
      {
        name: "Peso superior a capacidad se procesa",
        input: "0 0 300 600 2\n",
        output:
          "Salto: 1 | Ocupacion: 2.000\nEnergia: 0.160000 kWh | Elongacion: 0.040000 mm | Sobrecarga: 1\n",
      },
      { name: "Falta demanda", input: "0 1 500 400\n", output: "Entrada invalida\n", exitCode: 1 },
      { name: "Peso no finito", input: "0 1 500 nan 1\n", output: "Entrada invalida\n", exitCode: 1 },
      { name: "Demanda negativa", input: "0 1 500 400 -1\n", output: "Entrada invalida\n", exitCode: 1 },
    ],
  },
  {
    id: "practica-15-franjas",
    lessonId: "15-auditoria",
    title: "Reiniciar una bitácora por franja",
    difficulty: "Aplicación",
    minutes: 35,
    sourcePages: [2, 4],
    statement:
      "Una cabina ya configurada realiza varias pruebas independientes. Procesa cada franja desde el piso mínimo, lee viajes hasta un peso no positivo y conserva los totales de todas las franjas.",
    inputDescription:
      "piso mínimo entero, capacidad real 300..1000, F entero 1..4. Por franja: demanda positiva finita; después pesos y, solo si el peso es positivo, un destino entero. Peso<=0 cierra la franja y no tiene destino.",
    outputDescription:
      "Una línea Franja j: viajes=V energia=E elongacion=L; al final Total: energia=E elongacion=L. Reales con 6 decimales. Entrada invalida y retorno 1 si falla una lectura o dominio; conserva líneas ya emitidas.",
    constraints: [
      "Reinicia anterior, viajes, energía y elongación dentro del ciclo de franjas.",
      "El total general comienza una sola vez.",
      numericContract,
    ],
    hints: [
      "F es una cantidad exacta, mientras el número de viajes solo se conoce al leer el centinela.",
      "Lee primero peso; si termina, no consumas el siguiente dato como destino.",
    ],
    concept: "Dos ciclos con condiciones de terminación distintas y acumuladores de distinto alcance.",
    why: `${elevatorModel} Desarrollo: para cada franja reinicia estado → lee demanda → procesa viajes → imprime y consolida. La última posición de una franja no participa en la siguiente.`,
    trap: "Mover anterior fuera del ciclo de franjas hace que la segunda prueba empiece donde terminó la primera.",
    teacher:
      "Traza el oráculo de dos franjas: .400500/.012075 y .260000/.001500; distingue el +1 de un viaje al mismo piso.",
    challenge:
      "Explica por qué un centinela negativo sin ningún destino posterior debe terminar correctamente.",
    teacherDetails: {
      questions: [
        "¿Qué variables se reinician una vez y cuáles F veces?",
        "¿Cuántos destinos se leen en una franja vacía?",
      ],
      blindspots: [
        "Leer peso/destino como una pareja incluso para el centinela.",
        "Sumar solo la última franja o reiniciar el total demasiado pronto.",
      ],
      rubric: [
        "Conserva una invariante por franja y otra global.",
        "Reinicia la posición al piso mínimo.",
        "Comprueba EOF durante el evento sin inventar un centinela.",
      ],
      blackboard: "franja 1: -2→2→2; franja 2: -2→2, no 2→2; E total=.660500, L total=.013575.",
    },
    tests: [
      {
        name: "Oraculo independiente de dos franjas",
        input: "-2 500 2\n1.5\n400 2\n450 2\n0\n2\n100 2\n-3\n",
        output:
          "Franja 1: viajes=2 energia=0.400500 elongacion=0.012075\nFranja 2: viajes=1 energia=0.260000 elongacion=0.001500\nTotal: energia=0.660500 elongacion=0.013575\n",
      },
      {
        name: "Franja vacia con centinela negativo sin destino",
        input: "-1 300 1\n1\n-7\n",
        output:
          "Franja 1: viajes=0 energia=0.000000 elongacion=0.000000\nTotal: energia=0.000000 elongacion=0.000000\n",
      },
      {
        name: "Demanda no multiplica elongacion normal",
        input: "0 500 1\n3\n250 4\n0\n",
        output:
          "Franja 1: viajes=1 energia=0.525000 elongacion=0.003750\nTotal: energia=0.525000 elongacion=0.003750\n",
      },
      {
        name: "Falta destino de un peso positivo",
        input: "0 500 1\n1\n100\n",
        output: "Entrada invalida\n",
        exitCode: 1,
      },
      { name: "Demanda no finita", input: "0 500 1\nnan\n", output: "Entrada invalida\n", exitCode: 1 },
    ],
  },
  {
    id: "practica-15-condominio",
    lessonId: "15-auditoria",
    title: "Consolidar una inspección de cabinas",
    difficulty: "Reto",
    minutes: 60,
    sourcePages: [1, 2, 3, 4, 5],
    statement:
      "Construye un reporte de inspección completo para una nueva bitácora de ascensores. Descarta unidades de ficha inválida, registra todas las franjas de las válidas y elige la primera unidad de menor vida útil conservando su identificador original.",
    inputDescription:
      "Lee juntos piso mínimo y máximo; luego N y tarifa individualmente. Condiciones: mínimo>=-5, máximo<=40, amplitud>=5, N 1..6, tarifa .50..2.50. Por ID: capacidad 300..1000 y F 1..4; si falla cualquiera, omite la unidad sin leer sus franjas. Por franja: demanda positiva, luego pesos con destino solo si peso>0; peso<=0 cierra.",
    outputDescription:
      "Edificio invalido termina con retorno 0. Unidad inválida: Ascensor ID omitido. En válidas: línea de franja (viajes, energía y elongación con 6 decimales), resumen (costo y vida con 2, sobrecargas), Revisar cable ID si vida<60. Total y primer crítico; omite crítico si cero válidas. Formato exacto en casos. Entrada invalida retorna 1; no borra salidas previas.",
    constraints: [
      "Costo=E*tarifa; vida=max(0,100-150*L); decide alerta antes del redondeo.",
      "Un ascensor válido con cero viajes cuenta; empates conservan el primer ID.",
      "No rechaces sobrecarga ni añadas una regla de destino ausente en la fuente.",
      numericContract,
    ],
    hints: [
      "Inicializa el ID crítico a 0 y actualízalo en la primera unidad válida o con vida estrictamente menor.",
      "La rama de unidad inválida no contiene el ciclo de franjas; el siguiente ID sigue avanzando.",
    ],
    concept: "Auditoría en flujo con tres niveles, validación jerárquica y mínimo con ausencia explícita.",
    why: `${elevatorModel} Desarrollo: validar edificio → recorrer IDs → validar ficha → franjas/viajes → costo y vida → agregar costo y mínimo. Los datos inválidos del edificio terminan todo; los de una ficha omiten únicamente esa unidad.`,
    trap: "Cantidad evaluada no es el ID de la unidad: si se omiten 1 y 2, la primera válida sigue siendo 3.",
    teacher:
      "Contrasta cero válidas, dos vacías empatadas y una vida reducida a cero; cada caso exige una decisión distinta en el mínimo.",
    challenge:
      "Demuestra que el reporte conserva la primera unidad crítica incluso si dos vidas negativas se ajustan a cero.",
    teacherDetails: {
      questions: [
        "¿Qué se imprime con cero unidades válidas?",
        "¿Vida 60 exige alerta? ¿Cuál es la elongación correspondiente?",
        "¿Por qué se suman costos sin redondear cada unidad?",
      ],
      blindspots: [
        "Comparar el mínimo inicialmente con 0 o solo con 100 sin manejar la primera unidad.",
        "Eliminar una ficha inválida y renumerar las siguientes.",
        "Reiniciar sobrecargas por franja.",
      ],
      rubric: [
        "Respeta todos los límites y niveles de descarte.",
        "Produce correctamente el oráculo .6605/.013575 y costo .83.",
        "Cubre ausencia, empates, clamp y alerta estricta.",
        "No lee destinos tras centinelas.",
      ],
      blackboard:
        "válidos=0, crítico=0 → ficha válida → válidos++ → vida → primer ID o vida menor; costo global independiente del mínimo.",
    },
    tests: [
      {
        name: "Oraculo completo con reinicio y frontera .80",
        input: "-2 8\n1\n1.25\n500\n2\n1.5\n400 2\n450 2\n0\n2\n100 2\n-3\n",
        output:
          "Ascensor 1 / Franja 1: viajes=2 energia=0.400500 elongacion=0.012075\nAscensor 1 / Franja 2: viajes=1 energia=0.260000 elongacion=0.001500\nAscensor 1: costo=0.83 vida=97.96 sobrecargas=1\nTotal: evaluados=1 costo=0.83\nCritico: 1 vida=97.96\n",
      },
      {
        name: "Dos omisiones conservan ID 3",
        input: "0 5\n3\n1\n299\n1\n300\n0\n500\n1\n1\n100 5\n0\n",
        output:
          "Ascensor 1 omitido\nAscensor 2 omitido\nAscensor 3 / Franja 1: viajes=1 energia=0.156000 elongacion=0.001800\nAscensor 3: costo=0.16 vida=99.73 sobrecargas=0\nTotal: evaluados=1 costo=0.16\nCritico: 3 vida=99.73\n",
      },
      {
        name: "Ninguna unidad valida",
        input: "0 5\n2\n1\n200\n1\n300\n5\n",
        output: "Ascensor 1 omitido\nAscensor 2 omitido\nTotal: evaluados=0 costo=0.00\n",
      },
      {
        name: "Empate vacio conserva primer ID",
        input: "0 5\n2\n1\n500\n1\n1\n0\n600\n1\n2\n-1\n",
        output:
          "Ascensor 1 / Franja 1: viajes=0 energia=0.000000 elongacion=0.000000\nAscensor 1: costo=0.00 vida=100.00 sobrecargas=0\nAscensor 2 / Franja 1: viajes=0 energia=0.000000 elongacion=0.000000\nAscensor 2: costo=0.00 vida=100.00 sobrecargas=0\nTotal: evaluados=2 costo=0.00\nCritico: 1 vida=100.00\n",
      },
      {
        name: "Vida ajustada a cero y peso mayor a capacidad",
        input: "-5 40\n1\n1\n300\n1\n2\n600 40\n0\n",
        output:
          "Ascensor 1 / Franja 1: viajes=1 energia=7.360000 elongacion=1.840000\nAscensor 1: costo=7.36 vida=0.00 sobrecargas=1\nRevisar cable 1\nTotal: evaluados=1 costo=7.36\nCritico: 1 vida=0.00\n",
      },
      {
        name: "Alerta sin clamp",
        input: "0 30\n1\n1\n400\n1\n1\n400 29\n400 0\n0\n",
        output:
          "Ascensor 1 / Franja 1: viajes=2 energia=3.000000 elongacion=0.300000\nAscensor 1: costo=3.00 vida=55.00 sobrecargas=2\nRevisar cable 1\nTotal: evaluados=1 costo=3.00\nCritico: 1 vida=55.00\n",
      },
      {
        name: "Vida exactamente 60 no alerta",
        input: "0 30\n1\n1\n300\n1\n1\n400 29\n0\n",
        output:
          "Ascensor 1 / Franja 1: viajes=1 energia=1.800000 elongacion=0.266667\nAscensor 1: costo=1.80 vida=60.00 sobrecargas=1\nTotal: evaluados=1 costo=1.80\nCritico: 1 vida=60.00\n",
      },
      {
        name: "Amplitud insuficiente termina sin fichas",
        input: "0 4\n1\n1\n",
        output: "Edificio invalido\n",
      },
      {
        name: "Extremos inclusivos y cuatro franjas vacias",
        input: "-5 0\n1\n.5\n1000\n4\n1\n-1\n2\n-2\n3\n0\n4\n0\n",
        output:
          "Ascensor 1 / Franja 1: viajes=0 energia=0.000000 elongacion=0.000000\nAscensor 1 / Franja 2: viajes=0 energia=0.000000 elongacion=0.000000\nAscensor 1 / Franja 3: viajes=0 energia=0.000000 elongacion=0.000000\nAscensor 1 / Franja 4: viajes=0 energia=0.000000 elongacion=0.000000\nAscensor 1: costo=0.00 vida=100.00 sobrecargas=0\nTotal: evaluados=1 costo=0.00\nCritico: 1 vida=100.00\n",
      },
      {
        name: "Suma dos costos validos y selecciona el segundo minimo",
        input: "0 5\n2\n2\n500\n1\n1\n100 5\n0\n500\n1\n1\n500 5\n0\n",
        output:
          "Ascensor 1 / Franja 1: viajes=1 energia=0.156000 elongacion=0.001800\nAscensor 1: costo=0.31 vida=99.73 sobrecargas=0\nAscensor 2 / Franja 1: viajes=1 energia=0.300000 elongacion=0.030000\nAscensor 2: costo=0.60 vida=95.50 sobrecargas=1\nTotal: evaluados=2 costo=0.91\nCritico: 2 vida=95.50\n",
      },
      {
        name: "Demanda cero detectada al abrir franja",
        input: "0 5\n1\n1\n500\n1\n0\n",
        output: "Entrada invalida\n",
        exitCode: 1,
      },
    ],
  },
  {
    id: "practica-16-validadores",
    lessonId: "16-auditoria-modular",
    title: "Probar dos contratos de aceptación",
    difficulty: "Inicio",
    minutes: 25,
    sourcePages: [5, 6, 7, 9],
    statement:
      "Antes de auditar una planta, construye y prueba dos funciones: una acepta o rechaza la configuración general y otra la ficha de un horno. En este ensayo informa ambos resultados de forma independiente, incluso si la planta no sería aceptada.",
    inputDescription:
      "Mínima máxima (reales juntos), N entero, tarifa real, capacidad entera y turnos enteros, el resto individual. Planta: mínima 140..180, máxima 200..260, amplitud>=30, N 1..8, tarifa 1.20..5; horno: capacidad 4..24, turnos 1..4.",
    outputDescription:
      "Planta: valida o Planta: invalida; después Horno: valido o Horno: invalido, una línea por contrato. Falla de lectura o real no finito: Entrada invalida, retorno 1.",
    constraints: [
      "Cada validador retorna int lógico y no lee ni imprime.",
      "No confundas límites individuales con amplitud mínima.",
      numericContract,
    ],
    hints: [
      "Une con && todas las condiciones necesarias; acepta los extremos con >= y <=.",
      "No hagas que el segundo resultado dependa del primero: este ejercicio ensaya contratos separados.",
    ],
    concept: "Descomponer una validación compuesta en predicados reutilizables.",
    why: "Desarrollo: leer y comprobar conversiones → llamar ambos validadores por valor → presentar cada respuesta. Que mínima=180 y máxima=200 satisfagan sus rangos no basta: la amplitud de 20 es insuficiente. En la auditoría completa, la configuración inválida sí detiene el procesamiento.",
    trap: "Confundir el ensayo independiente de validadores con el flujo final, que no debe leer hornos de una planta inválida.",
    teacher:
      "Construye una tabla con los dos extremos térmicos válidos pero amplitud insuficiente; añade luego capacidades 3 y 24.",
    challenge: "Propón un caso que falle únicamente por tarifa y otro que falle únicamente por amplitud.",
    teacherDetails: {
      questions: [
        "¿Por qué cada validador devuelve int y no imprime su resultado?",
        "¿Cuál condición no queda garantizada al validar los extremos térmicos?",
      ],
      blindspots: [
        "Omitir la amplitud.",
        "Usar OR entre condiciones que deben cumplirse simultáneamente.",
        "Aceptar NaN porque todas las comparaciones de rechazo dan falso.",
      ],
      rubric: [
        "Incluye todas las condiciones y extremos inclusivos.",
        "Separa validación, lectura y presentación.",
        "Comprueba scanf e isfinite antes de consumir los datos.",
      ],
      blackboard:
        "mín=180 ✓; máx=200 ✓; diferencia=20 ✗ → planta inválida; capacidad=10, turnos=2 → horno válido.",
    },
    tests: [
      {
        name: "Limites inferiores inclusivos",
        input: "140 200\n1\n1.2\n4\n1\n",
        output: "Planta: valida\nHorno: valido\n",
      },
      {
        name: "Limites superiores inclusivos",
        input: "180 260\n8\n5\n24\n4\n",
        output: "Planta: valida\nHorno: valido\n",
      },
      {
        name: "Extremos validos amplitud insuficiente",
        input: "180 200\n3\n2\n10\n2\n",
        output: "Planta: invalida\nHorno: valido\n",
      },
      {
        name: "Minima fuera de rango",
        input: "139 220\n2\n2\n10\n2\n",
        output: "Planta: invalida\nHorno: valido\n",
      },
      {
        name: "Capacidad insuficiente",
        input: "150 210\n2\n2\n3\n1\n",
        output: "Planta: valida\nHorno: invalido\n",
      },
      {
        name: "Demasiados turnos",
        input: "150 210\n2\n2\n10\n5\n",
        output: "Planta: valida\nHorno: invalido\n",
      },
      {
        name: "Tarifa no finita",
        input: "150 210\n2\nnan\n10\n1\n",
        output: "Entrada invalida\n",
        exitCode: 1,
      },
      {
        name: "Falta ficha completa",
        input: "150 210\n2\n2\n10\n",
        output: "Entrada invalida\n",
        exitCode: 1,
      },
    ],
  },
  {
    id: "practica-16-lote",
    lessonId: "16-auditoria-modular",
    title: "Actualizar tres resultados de una cocción",
    difficulty: "Aplicación",
    minutes: 40,
    sourcePages: [6, 7, 9],
    statement:
      "Ensaya un lote de una nueva tanda de producción. Una función de cálculo acumula gas, merma y cantidad de críticos mediante tres parámetros de salida; main solo prepara los datos y presenta los resultados.",
    inputDescription:
      "capacidad y bandejas enteras; anterior, temperatura, minutos, máxima y humedad reales, en ese orden. Capacidad 4..24; bandejas>0; minutos y humedad positivos; reales finitos. La configuración térmica se considera ya aceptada y aquí no se vuelve a validar.",
    outputDescription:
      "Gas: G | Merma: M | Criticos: C; G y M con 6 decimales. Error de lectura/dominio: Entrada invalida, retorno 1.",
    constraints: [
      "Implementa una función no dedicada a leer que modifique los tres acumuladores por dirección.",
      "Separa la prueba de régimen del cálculo de gas; no rechaces bandejas sobre capacidad ni temperatura superior al máximo.",
      numericContract,
    ],
    hints: [
      "Pasa &gas, &merma y &criticos; dentro del módulo usa *gas, *merma y (*criticos)++.",
      "Convierte bandejas antes de dividir; usa OR para los dos motivos independientes de criticidad.",
    ],
    concept: "Parámetros por valor para datos y copias de direcciones para actualizar varios objetos.",
    why: `${ovenModel} Desarrollo: inicializa acumuladores → valida datos → pasa direcciones al módulo → suma incrementos → presenta. La temperatura anterior se recibe por valor: su actualización entre lotes corresponde al llamador.`,
    trap: "*criticos++ avanza la copia del puntero; (*criticos)++ cambia el contador. Con bandejas 9/capacidad 10 se necesita .9, no 0.",
    teacher:
      "Dibuja tres objetos en main y tres flechas locales; prueba por separado temperatura alta y ocupación alta.",
    challenge:
      "Explica qué cambiaría al procesar dos lotes usando la misma función sin reiniciar los acumuladores.",
    teacherDetails: {
      questions: [
        "¿Qué dato debe cambiar main para el siguiente lote?",
        "¿Por qué humedad no modifica la merma?",
        "¿Cuál prueba descubre usar && en la condición crítica?",
      ],
      blindspots: [
        "Aplicar un cast después de dividir enteros.",
        "Modificar una copia escalar en vez del acumulador.",
        "Contar dos veces un lote que supera ambos límites.",
      ],
      rubric: [
        "Usa tres salidas por dirección con objetos inicializados.",
        "Conserva cada fórmula y las dos causas independientes de criticidad.",
        "El módulo no lee ni imprime.",
        "Justifica la propiedad de la temperatura anterior.",
      ],
      blackboard:
        "cap=10, B=9, T=210, Tmax=210 → fc=.90; normal. Cambiar solo T a 211 activa OR; cambiar solo B a 10 también.",
    },
    tests: [
      {
        name: "Ocupacion .90 y temperatura maxima son normales",
        input: "10 9 150 210 10 210 1\n",
        output: "Gas: 0.910000 | Merma: 0.840000 | Criticos: 0\n",
      },
      {
        name: "Critico solo por temperatura",
        input: "10 5 210 211 10 210 1\n",
        output: "Gas: 0.358000 | Merma: 1.266000 | Criticos: 1\n",
      },
      {
        name: "Critico solo por ocupacion",
        input: "10 10 200 200 10 210 1\n",
        output: "Gas: 0.450000 | Merma: 2.400000 | Criticos: 1\n",
      },
      {
        name: "Bandejas mayores a capacidad no se rechazan",
        input: "10 12 200 200 10 210 1\n",
        output: "Gas: 0.490000 | Merma: 2.880000 | Criticos: 1\n",
      },
      { name: "Tiempo cero", input: "10 5 150 200 0 210 1\n", output: "Entrada invalida\n", exitCode: 1 },
      {
        name: "Humedad no finita",
        input: "10 5 150 200 10 210 nan\n",
        output: "Entrada invalida\n",
        exitCode: 1,
      },
      { name: "Falta humedad", input: "10 5 150 200 10 210\n", output: "Entrada invalida\n", exitCode: 1 },
    ],
  },
  {
    id: "practica-16-panaderia",
    lessonId: "16-auditoria-modular",
    title: "Consolidar una auditoría térmica modular",
    difficulty: "Reto",
    minutes: 70,
    sourcePages: [5, 6, 7, 8, 9],
    statement:
      "Audita una nueva jornada de hornos con turnos y lotes variables. Organiza validadores, cálculo por lote y evaluación final en funciones; conserva el primer horno menos eficiente y suma el costo de las unidades aceptadas.",
    inputDescription:
      "Lee juntos mínima y máxima; luego N y tarifa individualmente. Planta: mínima 140..180, máxima 200..260, amplitud>=30, N 1..8, tarifa 1.20..5. Por horno: capacidad 4..24, turnos 1..4; si inválido, omite sus turnos. Por turno: humedad positiva; después bandejas y, solo si >0, temperatura y minutos individualmente. Bandejas<=0 cierra sin otros datos; minutos positivos, reales finitos.",
    outputDescription:
      "Planta invalida termina con retorno 0. Horno ID omitido para ficha inválida. Por turno: lotes, gas y merma con 6 decimales; por horno: costo/eficiencia con 2 y críticos; Revisar horno ID si eficiencia<55. Total y primer crítico, sin línea crítica si ninguna unidad válida. Formato exacto en casos. Entrada invalida retorna 1 y conserva líneas anteriores.",
    constraints: [
      "Validadores de planta y horno; función de lote con gas/merma/críticos por dirección y función de evaluación con costo/eficiencia por dirección.",
      "Costo=G*tarifa; eficiencia=max(0,100-2.50*G-1.20*M); alerta estricta antes de redondear.",
      "Reinicia anterior=mínima por turno y conserva críticos por horno; no promedies merma.",
      numericContract,
    ],
    hints: [
      "La unidad inválida no consume humedad ni lotes: vuelve directamente al siguiente ID.",
      "Después de cada lote actualiza anterior; al abrir cada turno vuelve a mínima.",
      "Inicializa ID crítico en 0 y usa comparación estricta para conservar empates.",
    ],
    concept: "Composición de contratos: validación jerárquica, procesamiento en flujo y salidas múltiples.",
    why: `${ovenModel} Desarrollo: planta válida → IDs → ficha válida → turnos → lotes → consolidación por horno → costo, clamp, alerta y mínimo. Funciones de cálculo sin E/S permiten seguir el flujo de datos sin variables globales.`,
    trap: "Si la segunda tanda comienza con la temperatura del turno anterior, el gas cambia aunque los lotes del turno sean iguales. La humedad cambia el gas y deja la merma igual. La alerta compara el double interno, no su impresión: 55.00 puede ocultar un valor ligeramente menor que 55 por aritmética binaria. No se promete cálculo decimal exacto ni se añade un EPS arbitrario.",
    teacher:
      "Deriva a mano el oráculo: turno 1 G=1.268 y M=2.106; turno 2 G=1.820 y M=.840; total G=3.088, M=2.946, eficiencia=88.7448.",
    challenge:
      "Diseña una jornada en que dos hornos lleguen a eficiencia cero y explica por qué sigue ganando el primero.",
    teacherDetails: {
      questions: [
        "¿Qué ocurre si todas las fichas son inválidas?",
        "¿Qué parte de la función debe cambiar para devolver costo y eficiencia?",
        "¿Eficiencia 55 exige mantenimiento?",
      ],
      blindspots: [
        "Reiniciar el contador de críticos por turno.",
        "Perder el ID original al contar válidos.",
        "Promediar merma en lugar de acumularla.",
        "Actualizar el mínimo con <= y reemplazar el primer empate.",
      ],
      rubric: [
        "Respeta validadores, centinelas, reinicios y tres ámbitos.",
        "Un módulo no lector modifica al menos dos salidas.",
        "Reproduce G=3.088/M=2.946 con datos propios.",
        "Cubre omisiones, ausencia de mínimo, empates, clamp y umbral estricto.",
      ],
      blackboard:
        "lote → gas/merma de turno; fin de turno → gas/merma de horno; fin de horno → costo/eficiencia → costo total y primer mínimo.",
    },
    tests: [
      {
        name: "Oraculo independiente con dos turnos",
        input: "150 210\n1\n1.5\n10\n2\n1\n9\n210\n10\n5\n211\n10\n0\n2\n9\n210\n10\n-4\n",
        output:
          "Horno 1 / Turno 1: lotes=2 gas=1.268000 merma=2.106000\nHorno 1 / Turno 2: lotes=1 gas=1.820000 merma=0.840000\nHorno 1: costo=4.63 eficiencia=88.74 criticos=1\nTotal: auditados=1 costo=4.63\nCritico: 1 eficiencia=88.74\n",
      },
      {
        name: "Omisiones conservan ID 3",
        input: "150 210\n3\n2\n25\n1\n4\n0\n10\n1\n1\n9\n210\n10\n-2\n",
        output:
          "Horno 1 omitido\nHorno 2 omitido\nHorno 3 / Turno 1: lotes=1 gas=0.910000 merma=0.840000\nHorno 3: costo=1.82 eficiencia=96.72 criticos=0\nTotal: auditados=1 costo=1.82\nCritico: 3 eficiencia=96.72\n",
      },
      {
        name: "Ningun horno valido",
        input: "150 210\n2\n2\n3\n1\n10\n5\n",
        output: "Horno 1 omitido\nHorno 2 omitido\nTotal: auditados=0 costo=0.00\n",
      },
      {
        name: "Empate vacio conserva primer horno",
        input: "150 210\n2\n2\n10\n1\n1\n-1\n10\n1\n2\n0\n",
        output:
          "Horno 1 / Turno 1: lotes=0 gas=0.000000 merma=0.000000\nHorno 1: costo=0.00 eficiencia=100.00 criticos=0\nHorno 2 / Turno 1: lotes=0 gas=0.000000 merma=0.000000\nHorno 2: costo=0.00 eficiencia=100.00 criticos=0\nTotal: auditados=2 costo=0.00\nCritico: 1 eficiencia=100.00\n",
      },
      {
        name: "Eficiencia ajustada a cero",
        input: "150 220\n1\n2\n10\n1\n2\n10\n250\n300\n0\n",
        output:
          "Horno 1 / Turno 1: lotes=1 gas=28.600000 merma=90.000000\nHorno 1: costo=57.20 eficiencia=0.00 criticos=1\nRevisar horno 1\nTotal: auditados=1 costo=57.20\nCritico: 1 eficiencia=0.00\n",
      },
      {
        name: "Alerta antes del clamp",
        input: "150 220\n1\n2\n10\n1\n2\n10\n250\n80\n0\n",
        output:
          "Horno 1 / Turno 1: lotes=1 gas=8.800000 merma=24.000000\nHorno 1: costo=17.60 eficiencia=49.20 criticos=1\nRevisar horno 1\nTotal: auditados=1 costo=17.60\nCritico: 1 eficiencia=49.20\n",
      },
      {
        name: "Eficiencia 55 no exige alerta",
        input: "140 210\n1\n2\n10\n1\n4.56\n1\n140\n120\n0\n",
        output:
          "Horno 1 / Turno 1: lotes=1 gas=14.774400 merma=6.720000\nHorno 1: costo=29.55 eficiencia=55.00 criticos=0\nTotal: auditados=1 costo=29.55\nCritico: 1 eficiencia=55.00\n",
      },
      { name: "Amplitud invalida termina sin hornos", input: "180 200\n1\n2\n", output: "Planta invalida\n" },
      {
        name: "Humedad no finita",
        input: "150 210\n1\n2\n10\n1\nnan\n",
        output: "Entrada invalida\n",
        exitCode: 1,
      },
      {
        name: "Suma global y nuevo minimo de horno",
        input: "150 210\n2\n2\n10\n1\n1\n9\n210\n10\n0\n10\n1\n1\n10\n210\n10\n0\n",
        output:
          "Horno 1 / Turno 1: lotes=1 gas=0.910000 merma=0.840000\nHorno 1: costo=1.82 eficiencia=96.72 criticos=0\nHorno 2 / Turno 1: lotes=1 gas=0.930000 merma=2.520000\nHorno 2: costo=1.86 eficiencia=94.65 criticos=1\nTotal: auditados=2 costo=3.68\nCritico: 2 eficiencia=94.65\n",
      },
      {
        name: "Lote incompleto no equivale a centinela",
        input: "150 210\n1\n2\n10\n1\n1\n5\n180\n",
        output: "Entrada invalida\n",
        exitCode: 1,
      },
    ],
  },
];

export const finalWorkshopPractices = practiceDefinitions.map((practice) => ({
  sourceTitle,
  prerequisites,
  sourceC: starter,
  solutionPath: `lecciones/practicas/${practice.id}.c`,
  ...practice,
}));
