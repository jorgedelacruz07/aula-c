import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { buildFinalWorkshopDraft } from "./build-final-workshop.mjs";
import { finalWorkshopLessons, finalWorkshopPractices } from "../web/js/final-workshop.js";
import { materialLabItem, findMaterialResource } from "../web/js/materials.js";

test("The reviewed source projection covers all teaching pages and uses only canonical C and exact cases", async () => {
  const draft = await buildFinalWorkshopDraft();
  assert.equal(draft.lessons.length, 2);
  assert.equal(draft.exercises.length, 6);
  assert.equal(draft.coverage.cases, 54);
  const allPages = [
    ...new Set(draft.lessons.concat(draft.exercises).flatMap((item) => item.sourcePages)),
  ].sort((a, b) => a - b);
  assert.deepEqual(allPages, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.deepEqual(draft.coverage.nonTeachingPages, [10]);
  for (const [index, item] of draft.lessons.entries())
    assert.equal(item.exampleC, await readFile(finalWorkshopLessons[index].path, "utf8"));
  for (const [index, item] of draft.exercises.entries()) {
    assert.equal(item.why, finalWorkshopPractices[index].why, "Publication must retain formula explanations");
    assert.equal(item.solutionC, await readFile(finalWorkshopPractices[index].solutionPath, "utf8"));
    assert.deepEqual(
      item.tests.map(({ expectedOutput, ...entry }) => ({ ...entry, output: expectedOutput })),
      finalWorkshopPractices[index].tests,
    );
    assert(item.teacherOpening && item.teacherQuestions.length && item.rubric.length);
  }
});

test("Published exercises preserve teacher guidance, symbols, error exit codes and stable reload identity", async () => {
  const draft = await buildFinalWorkshopDraft();
  const material = { ...draft, id: "reviewed-final", source: { title: "Taller final" } };
  const exercise = draft.exercises.find((item) => item.tests.some((test) => test.exitCode === 1));
  const index = draft.exercises.indexOf(exercise);
  const item = materialLabItem(material, exercise, index, "exercise");
  assert(item.teacherDetails.questions.length);
  assert(item.why.includes(exercise.why));
  assert(Object.keys(item.symbolExplanations).length);
  assert(item.tests.some((test) => test.exitCode === 1));
  assert.deepEqual(item.sourcePages, exercise.sourcePages);
  assert.equal(item.sourceTitle, "Taller final");
  assert.deepEqual(findMaterialResource([material], item.id), item);
  assert.equal(findMaterialResource([material], "missing"), null);
});
