import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { runInNewContext } from "node:vm";

const source = await readFile(new URL("../web/js/mobile-nav.js", import.meta.url), "utf8");

function tap(path, options = {}) {
  const actions = [];
  let click;
  const menu = {
    classList: { toggle: (_, open) => actions.push(open ? "open" : "close") },
    addEventListener: (_, listener) => (click = listener),
  };
  const button = { addEventListener() {}, setAttribute() {}, focus: () => actions.push("focus") };
  const document = {
    querySelector: (id) => (id === "#topbar-menu" ? menu : button),
    querySelectorAll: () => [],
    addEventListener() {},
  };
  const location = new URL("https://example.org/?leccion=01-hola#laboratorio");
  location.assign = (url) => actions.push(url);
  const window = { matchMedia: () => ({ addEventListener() {} }) };
  runInNewContext(source, { document, window, location });
  const link = Object.assign(new URL(path, location), { hasAttribute: () => false });
  click({
    button: 0,
    target: { closest: () => link },
    preventDefault: () => actions.push("prevent"),
    ...options,
  });
  return actions;
}

test("mobile menu starts same-window navigation before hiding the tapped link", () => {
  for (const path of ["/archivo", "/admin"]) {
    assert.deepEqual(tap(path), ["prevent", "https://example.org" + path, "close"]);
  }
  assert.deepEqual(tap("/"), ["prevent", "close", "focus"]);
});

test("modified, canceled and external clicks retain browser behavior", () => {
  for (const options of [{ button: 1 }, { metaKey: true }, { ctrlKey: true }, { defaultPrevented: true }]) {
    assert.deepEqual(tap("/archivo", options), []);
  }
  assert.deepEqual(tap("https://other.example/"), []);
});
