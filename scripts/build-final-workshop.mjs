// Offline projection of reviewed metadata + canonical C. Never uploads or publishes by itself.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { pathToFileURL, fileURLToPath } from "node:url";
import { finalWorkshopLessons, finalWorkshopPractices } from "../web/js/final-workshop.js";
import { symbols } from "../web/js/learning.js";
import { safeDraft } from "../api/server.mjs";

const root = new URL("../", import.meta.url);
const teaching = (item) => ({
  teacherOpening: item.teacher,
  teacherQuestions: item.teacherDetails.questions,
  commonErrors: item.teacherDetails.blindspots,
  rubric: item.teacherDetails.rubric,
  blackboard: item.teacherDetails.blackboard,
});
const cases = (item) => item.tests.map(({ output, ...test }) => ({ ...test, expectedOutput: output }));
const explanations = (item) =>
  item.symbols.map((symbol) => ({
    symbol,
    explanation: item.symbolExplanations?.[symbol] || symbols[symbol],
  }));

export async function buildFinalWorkshopDraft() {
  const lessons = await Promise.all(
    finalWorkshopLessons.map(async (item) => ({
      title: item.title,
      level: item.level,
      topic: item.topic,
      everyday: item.everyday,
      concept: item.concept,
      why: item.why,
      minutes: item.minutes,
      symbols: explanations(item),
      exampleC: await readFile(new URL(item.path, root), "utf8"),
      sourcePages: item.sourcePages,
      sourceSections: [item.id === "15-auditoria" ? "Problema 1 · Ascensores" : "Problema 2 · Hornos"],
      ...teaching(item),
      tests: cases(item),
    })),
  );
  const exercises = await Promise.all(
    finalWorkshopPractices.map(async (item) => {
      const parent = finalWorkshopLessons.find((lesson) => lesson.id === item.lessonId);
      return {
        title: item.title,
        level: parent.level,
        topic: parent.topic,
        everyday: item.everyday || parent.everyday,
        difficulty: item.difficulty,
        statement: item.statement,
        why: item.why,
        input: item.inputDescription,
        output: item.outputDescription,
        constraints: item.constraints,
        hints: item.hints,
        solutionC: await readFile(new URL(item.solutionPath, root), "utf8"),
        sourcePages: item.sourcePages,
        sourceSections: [parent.id === "15-auditoria" ? "Problema 1 · Ascensores" : "Problema 2 · Hornos"],
        symbols: explanations(parent),
        ...teaching(item),
        tests: cases(item),
      };
    }),
  );
  return safeDraft({
    documentTitle: "Taller final 2026-2 · Auditorías secuenciales y modulares",
    course: "PUCP · 1INF01 · Fundamentos de Programación",
    topicSummary:
      "Desarrollo revisado de los dos problemas del taller: auditorías de ascensores y hornos. Validación global y por unidad, ciclos entidad/periodo/evento, centinelas, estado anterior, fórmulas por régimen, acumuladores, contadores, costos, mínimos, límites e interfaces con punteros. Enunciados, programas y datos nuevos de Aula C, con las fórmulas del material y trazabilidad por páginas.",
    lessons,
    exercises,
    coverage: {
      summary:
        "Cobertura revisada de las páginas docentes 1–9; la página 10 contiene solo la fecha. Dos módulos, seis ejercicios resueltos y 54 casos verificados (48 de prácticas y 6 guiados).",
      totalPages: 10,
      teachingPages: [1, 2, 3, 4, 5, 6, 7, 8, 9],
      nonTeachingPages: [10],
      sourceSha256: "550bb0db008750ed2c89dfe95e10c6b102b80ba4bef61611c107a5d861f3c317",
      resources: [...finalWorkshopLessons, ...finalWorkshopPractices].map((item) => ({
        id: item.id,
        pages: item.sourcePages,
      })),
      cases: lessons.concat(exercises).reduce((sum, item) => sum + item.tests.length, 0),
    },
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const draft = await buildFinalWorkshopDraft();
  const directory = new URL(".cache/", root);
  await mkdir(directory, { recursive: true });
  const destination = new URL("final-workshop-reviewed.json", directory);
  await writeFile(destination, JSON.stringify(draft, null, 2) + "\n");
  console.log(
    `Proyección revisada: ${fileURLToPath(destination)} (${draft.lessons.length} lecciones, ${draft.exercises.length} ejercicios, ${draft.coverage.cases} casos). No se ha publicado.`,
  );
}
