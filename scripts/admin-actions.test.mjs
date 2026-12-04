import test from "node:test";
import assert from "node:assert/strict";
import { createDocumentUploadHandler } from "../web/js/admin-upload.js";
import { createDocumentPublisher } from "../web/js/admin-publish.js";

function deferred() {
  let resolve;
  const promise = new Promise((done) => {
    resolve = done;
  });
  return { promise, resolve };
}
function uploadFixture(request, prepareDocument = async () => {}) {
  let resets = 0;
  const button = { disabled: false },
    messages = [];
  const form = {
    querySelector: () => button,
    reset() {
      resets++;
    },
  };
  const fields = new Map([
    ["file", new File(["%PDF-1.7"], "taller.pdf", { type: "application/pdf" })],
    ["title", "Taller"],
    ["course", "C"],
  ]);
  const handler = createDocumentUploadHandler({
    request,
    prepareDocument,
    refreshDocuments: async () => {},
    uploadStatus: (message, kind) => messages.push({ message, kind }),
    reviewStatus: (message, kind) => messages.push({ message, kind }),
    readForm: () => fields,
    createId: () => "source-id",
  });
  return {
    handler,
    form,
    button,
    messages,
    get resets() {
      return resets;
    },
    event: () => ({ preventDefault() {}, currentTarget: form }),
  };
}

test("An async upload resets the captured form after currentTarget expires, and blocks duplicate submits", async () => {
  const gate = deferred();
  let requests = 0;
  const fixture = uploadFixture(async () => {
    requests++;
    if (requests === 1) await gate.promise;
    return {};
  });
  const event = fixture.event();
  const running = fixture.handler(event);
  event.currentTarget = null; // DOM event state after dispatch; browser regression also exercised manually.
  await fixture.handler(fixture.event());
  assert.equal(requests, 1);
  assert.equal(fixture.button.disabled, true);
  gate.resolve();
  await running;
  assert.equal(fixture.resets, 1);
  assert.equal(fixture.button.disabled, false);
  assert.equal(requests, 2);
  assert(fixture.messages.some(({ kind }) => kind === "success"));
  assert(!fixture.messages.some(({ kind }) => kind === "error"));
});

test("A failed analysis preserves upload inputs, releases the button, and can recover without stale errors", async () => {
  let failing = true;
  const fixture = uploadFixture(
    async () => ({}),
    async () => {
      if (failing) throw new Error("Cuota agotada");
    },
  );
  await fixture.handler(fixture.event());
  assert.equal(fixture.resets, 0);
  assert.equal(fixture.button.disabled, false);
  assert.equal(fixture.messages.at(-1).kind, "error");
  failing = false;
  await fixture.handler(fixture.event());
  assert.equal(fixture.resets, 1);
  assert.equal(fixture.messages.at(-1).kind, "success");
});

function publisherFixture(overrides = {}) {
  const state = { document: { id: "a", title: "Documento A" }, text: '{"documentTitle":"A"}' };
  const requests = [],
    messages = [],
    busy = [],
    publications = [];
  const handler = createDocumentPublisher({
    getDocument: () => state.document,
    getDraftText: () => state.text,
    request: async (path, options) => {
      requests.push({ path, options });
      return { document: { id: "a", status: "published" } };
    },
    confirmReview: () => true,
    onPublished: (result) => publications.push(result),
    refreshDocuments: async () => {},
    reviewStatus: (message, kind) => messages.push({ message, kind }),
    setBusy: (value) => busy.push(value),
    ...overrides,
  });
  return { handler, state, requests, messages, busy, publications };
}

test("Publication saves and confirms the same reviewed document before sending confirm:true", async () => {
  const fixture = publisherFixture();
  await fixture.handler();
  assert.deepEqual(
    fixture.requests.map(({ path }) => path),
    ["/admin/documents/a/draft", "/admin/documents/a/publish"],
  );
  assert.deepEqual(JSON.parse(fixture.requests[1].options.body), { confirm: true });
  assert.equal(fixture.publications.length, 1);
  assert.equal(fixture.messages.at(-1).kind, "success");
  assert.deepEqual(fixture.busy, [true, false]);
});

test("Changed selection or edited JSON during save never publishes a stale document", async () => {
  for (const change of ["document", "text"]) {
    const gate = deferred();
    const paths = [];
    const fixture = publisherFixture({
      request: async (path) => {
        paths.push(path);
        await gate.promise;
        return {};
      },
    });
    const running = fixture.handler();
    if (change === "document") fixture.state.document = { id: "b", title: "B" };
    else fixture.state.text = '{"documentTitle":"B"}';
    await fixture.handler(); // pending publication is locked
    gate.resolve();
    await running;
    assert.deepEqual(paths, ["/admin/documents/a/draft"]);
    assert.equal(fixture.publications.length, 0);
    assert(fixture.messages.at(-1).message.includes("cambió"));
  }
});

test("Cancellation, invalid JSON and publish failures never report success", async () => {
  const cancelled = publisherFixture({ confirmReview: () => false });
  await cancelled.handler();
  assert.equal(cancelled.requests.length, 1);
  const invalid = publisherFixture();
  invalid.state.text = "{";
  await invalid.handler();
  assert.equal(invalid.requests.length, 0);
  assert.equal(invalid.messages.at(-1).kind, "error");
  const failed = publisherFixture({
    request: async (path) => {
      if (path.endsWith("publish")) throw new Error("No se publicó");
      return {};
    },
  });
  await failed.handler();
  assert.equal(failed.publications.length, 0);
  assert.equal(failed.messages.at(-1).kind, "error");
  assert.deepEqual(failed.busy, [true, false]);
});

test("A refresh failure after publishing is reported as published, not as a failed publication", async () => {
  const fixture = publisherFixture({
    refreshDocuments: async () => {
      throw new Error("offline");
    },
  });
  await fixture.handler();
  assert.equal(fixture.publications.length, 1);
  assert.equal(fixture.messages.at(-1).kind, "success");
  assert(fixture.messages.at(-1).message.includes("Actualizar"));
});
