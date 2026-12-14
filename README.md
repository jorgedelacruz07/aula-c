# Aula C · Aprende, experimenta, enseña

Guía interactiva y cuaderno de cátedra para dominar el lenguaje C y preparar clases universitarias (orientada a referencias de PUCP, UNI y UNMSM): **16 lecciones comentadas**, **48 prácticas progresivas con 213 casos de referencia**, **26 ejercicios del archivo**, **Modo Docente**, laboratorio WebAssembly y un flujo privado para convertir documentos en material de enseñanza revisado.

---

## Características Principales

1. **Problemas cotidianos y enfoque visual intuitivo**:
   - Cada lección y ejercicio incluye un título claro y una **analogía de la vida real** destacada (ej. _Sumatoria acumulada (1 a N)_ modelada como una caja registradora o podómetro; _Validación de entrada_ como control de acceso; _Punteros_ como cajero automático que entrega dos resultados simultáneos; _Memoria dinámica_ como planilla con empleados a pedido).
   - Identificación visual con íconos temáticos y badges de nivel (_Básico_, _Intermedio_, _Avanzado_).

2. **Modo Docente Reforzado (Cockpit pedagógico universitario)**:
   - Panel estructurado diseñado para profesores y jefes de práctica (JPs) con:
     - 🎯 **Estrategia de apertura en clase**: Cómo motivar el problema antes de compilar.
     - ❓ **Preguntas socráticas**: Preguntas de activación mental para formular a los alumnos.
     - ⚠️ **Puntos ciegos frecuentes**: Errores comunes en exámenes y laboratorios universitarios (ej. `while(i<=n);`, `scanf` sin `&`, truncamiento en división entera `7/2=3`, off-by-one en arreglos).
     - 📋 **Criterios de evaluación y rúbrica**: Qué penalizar con cero y qué buenas prácticas exigir (cero variables globales, modularidad limpia, validación en cascada).
     - ✏️ **Trazabilidad en pizarra**: La tabla o esquema exacto que el docente debe dibujar.

3. **Tema Oscuro (Dark Theme) y UI/UX Compacta**:
   - Conmutador instantáneo de tema Claro / Oscuro en la barra superior con persistencia en `localStorage` y detección automática de preferencia de sistema (`prefers-color-scheme`).
   - Espacios en blanco optimizados: reducción drástica de márgenes y paddings excesivos para lograr un entorno denso, legible y ergonómico tipo panel de control.
   - Tamaños de fuente ajustados para máxima legibilidad tanto en pantallas estándar como Retina.

4. **Subpágina Rediseñada de Mentoría PUCP (`/archivo`)**:
   - Integrada plenamente con el sistema de diseño y tokens de Aula C.
   - Enlace directo de regreso al Aula C principal y selector de tema compartido.
   - Trazador interactivo de memoria y pila de llamadas (call stack), recetario de algoritmos sin arreglos, explorador de código con árbol top-down y quiz cazador de bugs.
5. **Administración docente (`/admin`)**:
   - Acceso Google limitado en el backend a `jdelacruzp7@gmail.com`.
   - Carga privada de PDF, DOCX, TXT y Markdown a Cloud Storage.
   - Gemini en cuota gratuita prepara teoría, código comentado y ejercicios cotidianos con referencias a páginas o secciones.
   - El borrador se puede editar y solo aparece en el aula después de guardarlo y publicarlo expresamente.
   - Analiza el documento completo para proponer una selección de hasta 3 lecciones y 4 ejercicios con referencias al origen. No equivale a convertir automáticamente cada página en una lección.
   - Si Gemini corta su respuesta, el API vuelve a intentarlo una vez con una selección más compacta. Los errores de cuota, conexión o tiempo se distinguen y el original sigue disponible para reanalizar.
   - La administración local abre por defecto la **Biblioteca principal**, compartida con producción y con los documentos incorporados por el asistente.
   - El selector **Pruebas locales** usa el prefijo `dev/`; sus archivos se eliminan tras 7 días.

El [taller final 2026-2](docs/TALLER-FINAL-2026-2.md) añade dos módulos y seis prácticas, con cobertura revisada de las páginas docentes 1–9 y 54 casos entre ejemplos y prácticas. La subida captura el formulario antes de esperar al API; la publicación conserva el documento y borrador revisados, bloquea duplicados y distingue errores de refresco de una publicación ya guardada.

La biblioteca y su progresión temática se registran en [Fuentes docentes incorporadas](docs/FUENTES-DOCENTES.md). Los materiales derivados conservan preguntas, rúbricas y explicaciones propias de símbolos cuando se llevan al laboratorio.

## Practicar junto a la teoría

En **Aprende haciendo · La teoría, al lado del código**, cada lección ofrece tres prácticas: **Inicio**, **Aplicación** y **Reto**. Esta dificultad es relativa al tema; el nivel de contenidos sigue siendo Básico, Intermedio o Avanzado. Las tres prácticas mostradas pertenecen siempre a la lección activa. Los filtros superiores y la lista lateral permiten buscar y cambiar de lección; el panel de prácticas no repite esa navegación. Su progreso cuenta únicamente las prácticas de esa lección.

Cada práctica abre directamente su **solución C17 completa y comentada**, junto al enunciado, contrato de entrada/salida, restricciones, desarrollo y casos de referencia. El alumno estudia la explicación en Aula C y reconstruye el programa en su laptop; puede descargar el `.c` resuelto y consultar indicaciones para Xcode o una terminal con GCC/Clang. La ejecución web sirve como demostración de clase.

**Abrir plantilla opcional** conserva una alternativa de preparación docente. Sus borradores se guardan en una ruta distinta de la solución: un borrador antiguo con TODO no sustituye al código resuelto. **Ver solución comentada** vuelve al programa completo y **Restaurar solución** recupera el original si se modificó. Las verificaciones comprueban casos, no acreditan el aprendizaje del alumno. La URL abre por defecto el ejercicio resuelto.

Son problemas propios, organizados según los temas de las guías compartidas y referencias oficiales universitarias; no son exámenes oficiales ni equivalencias de cursos. [Catálogo, metodología y referencias](docs/PRACTICAS.md).

---

## Empezar

Requisitos: Node 26 (mise), npm, Doppler CLI con sesión y credenciales ADC de Google Cloud con acceso al bucket; Clang para las pruebas nativas.

```sh
npm ci
npm --prefix api ci
npm run dev
```

Abre **<http://127.0.0.1:5183>**. El puerto es fijo en loopback y coincide con el catálogo de Switchboard (`aulac`).
Una sola vez, configura ADC para impersonar el service account de ejecución (sin descargar una clave):

```sh
npm run dev:auth
```

El comando guarda credenciales solo en `~/.config/aula-c/gcloud/`; no modifica el ADC global usado por otros proyectos.

`npm run dev` inicia Vite en `5183` y el API de pruebas en `5184`; ese API usa `Doppler dev-tools/dev`, ADC y el prefijo `dev/` del bucket de Aula C. En `http://localhost:5183/admin`, **Biblioteca principal** consulta el API compartido a través de Vite; **Pruebas locales** consulta el API local y sus archivos caducan a los 7 días. La biblioteca principal permite revisar los documentos procesados desde el asistente y conserva sus cambios entre local y producción.

| Comando             | Resultado                                                                                                                                     |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`       | Prepara contenido; inicia web `127.0.0.1:5183` y API `127.0.0.1:5184` usando Doppler y GCS                                                    |
| `npm run format`    | Formatea API, web, scripts y documentación con Prettier; conserva las fuentes C originales                                                    |
| `npm run quick`     | Comprueba formato, pruebas de integración, lecciones, 213 casos de las prácticas y 52 casos del archivo; construye la web y revisa whitespace |
| `npm run quick:fix` | Variante mutante de `quick`: aplica Prettier (`npm run format`) y luego pruebas, build y whitespace                                           |
| `npm run test:c`    | Controles académicos existentes: `make verify anidados test_anidados`                                                                         |
| `npm run build`     | Genera `dist/` para Hosting; para producción usa la URL de API `VITE_AULA_API_URL`                                                            |
| `npm run deploy`    | Construye la API localmente, la publica en Cloud Run y publica Auth + web en Firebase Hosting `aula-c-jorge`                                  |
| `make web`          | Alias de `npm run dev`                                                                                                                        |

---

## Estructura de la Ruta de Aprendizaje

1. **Tu primer programa**: Saludo formal en consola (`printf`, directiva `#include`, terminación con `return 0;`).
2. **Variables y división**: Repartir la cuenta del restaurante (división entera `7/2=3`, división real `7.0/2=3.50`, operador `%`).
3. **Validar entrada**: Control de acceso por edad (lectura robusta con `scanf`, validación de dominio en cascada).
4. **Condicionales**: Sistema de calificación y actas (bifurcaciones `if/else`, rangos con `&&`, prevención de asignación accidental).
5. **Sumatoria acumulada (1 a N)**: Caja registradora e invariante (`while`, acumulador `suma += i`, avance `i++`).
6. **Funciones modulares**: Máquina calculadora y reutilización (contratos de función, prototipos, paso por valor).
7. **Punteros y referencias**: Cajero con dos resultados simultáneos (direcciones de memoria con `&`, desreferenciación con `*`).
8. **Arreglos y límites**: Registro de temperaturas (memoria contigua, indexación `0` a `n-1`, prevención de desbordamiento).
9. **Cadenas de texto**: Credencial y saludo con terminador nulo (arreglo de `char`, centinela `\0`, lectura segura con `fgets`).
10. **Auditoría de viajes**: Ciclos unidad/periodo/evento, centinelas, estado anterior, acumuladores y mínimos.
11. **Auditoría modular de lotes**: Validadores, fórmulas por régimen y múltiples salidas mediante punteros.
12. **Recursión**: Cuenta regresiva y cálculo factorial (caso base obligatorio, caso inductivo, pila de llamadas).
13. **Memoria dinámica**: Planilla de tamaño a pedido (`malloc`, `free`, prevención de fugas de memoria).
14. **Estructuras (struct)**: Ficha de estudiante (agrupamiento de datos, acceso con punto `.` y con flecha `->`).
15. **Archivos y E/S**: Guardar historial en disco (flujos `FILE *`, `fopen`, `fclose`, persistencia y `rewind`).
16. **Listas enlazadas**: Fila de atención bancaria (nodos auto-referenciados, puntero `siguiente`, centinela `NULL`).

---

## Catálogo de Ejercicios y Casos de Examen

El repositorio incluye 26 ejercicios universitarios originales (perfiles Parcial y Anidados de EEGGCC PUCP), categorizados por dificultad y con casos de prueba reales:

- **Básico**: Secuencia numérica contigua, sumatorias, lotes de datos, triángulo de Pascal con `for`, tablas de multiplicar pitagóricas, polinomios completos, MCM y series de Wallis.
- **Intermedio**: Sensores de iluminación con punteros por referencia, rotación de dígitos y suma multibase, conjetura de Collatz y números de Catalan, intervalos y rectas, fracciones de Euclides, números capicúas multibase, números poderosos e intocables.
- **Avanzado**: Trabajo mecánico de un resorte (Ley de Hooke con sumas de Riemann), validación de PIN bancario seguro de 6 cifras, números felices y primos, números de Zuckerman y Lucas, centro de gravedad y momentos, conversión de base especial $n^k \to n$, números de Lynch-Bell y Ormiston, patrones geométricos y triángulos ASCII.

---

## Publicación en Firebase Hosting

La ejecución C ocurre completamente en WebAssembly (WASI/Clang 8) dentro del navegador. El flujo de documentos usa un API Node.js aparte en Cloud Run; no ejecuta código C ni crea una base de datos.

- **URL de producción**: <https://aula-c-jorge.web.app>
- Sitio Firebase Hosting y Authentication: `aula-c-jorge`.
- API, GCS y Secret Manager: proyecto `aula-c-knowledge-jorge`, con facturación vinculada; por tanto puede haber cargos por almacenamiento, Cloud Run, red y Artifact Registry. Cloud Run usa mínimo cero, una instancia máxima y limitación de CPU en reposo.
- Gemini usa una API key de un proyecto separado sin facturación, para permanecer en el nivel gratuito. La disponibilidad y la cuota dependen de Google; los datos enviados a Gemini siguen sus condiciones del nivel gratuito, aceptadas por el propietario.
- Los originales GCS son privados. Solo el material publicado en JSON se sirve públicamente. No se crean claves de cuentas de servicio.
- Para desplegar una nueva versión:
  ```sh
  npm run deploy
  ```

Para publicar solo los archivos estáticos sin modificar Auth ni la API, usa `npm run deploy -- --hosting-only`. Para publicar únicamente una corrección del API, usa `npm run deploy -- --api-only`. Para actualizar únicamente la web con el API ya existente, usa `npm run deploy -- --web-only`.

---

## Pruebas Nativas (Terminal y Xcode)

### Make

```sh
make list       # Lista los ejercicios disponibles por nivel
make ej1        # Compila y corre el ejercicio ej1 con Clang nativo
make test       # Ejecuta los casos de pruebas/ y verifica salida exacta
make reglas     # Revisa las restricciones académicas de los perfiles
make verify     # Compilación y verificación exhaustiva de calidad
```

### Xcode

1. Abre `Aula C.xcodeproj`.
2. En `MyTool/main.c`, selecciona el ejercicio activo modificando `#define EJERCICIO <id>` (ej. `a2` o `ej1`).
3. Presiona **Cmd + R** para depurar paso a paso con el depurador LLDB.
