import { createDocumentPublisher } from "./admin-publish.js";
import { createDocumentUploadHandler } from "./admin-upload.js";
import { initializeApp } from "firebase/app";
import {
  GoogleAuthProvider,
  getAuth,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from "firebase/auth";
import { apiBase, firebaseConfig } from "./firebase-config.js";
import { adminLibraries, chooseAdminLibrary } from "./admin-library.js";

const ADMIN_EMAIL = "jdelacruzp7@gmail.com";
const documentStatusLabels = {
  uploading: "Subiendo",
  uploaded: "Subido",
  processing: "Analizando",
  draft: "Borrador",
  published: "Publicado",
  quota: "Cuota agotada",
  failed: "Revisar error",
};
const $ = (selector) => document.querySelector(selector);
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

let currentDocument = null;
let documents = [];
const libraries = adminLibraries({ development: import.meta.env.DEV, apiBase });
let savedLibrary;
try {
  savedLibrary = localStorage.getItem("aula-c:admin-library");
} catch {
  /* Browser storage can be unavailable. */
}
let activeLibrary = chooseAdminLibrary(libraries, savedLibrary);
let pendingRequests = 0;
const librarySelect = $("#library-select");
librarySelect.replaceChildren(...libraries.map((library) => new Option(library.title, library.id)));
librarySelect.value = activeLibrary.id;
$("#library-picker").hidden = libraries.length < 2;
$("#library-description").textContent = activeLibrary.description;

function status(element, message, kind = "") {
  element.textContent = message;
  element.dataset.kind = kind;
}

function escapeHtml(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );
}

async function request(path, options = {}) {
  const library = activeLibrary;
  pendingRequests++;
  librarySelect.disabled = true;
  try {
    const token = await auth.currentUser?.getIdToken();
    const response = await fetch(`${library.apiBase}${path}`, {
      ...options,
      headers: {
        ...(options.body && !(options.body instanceof Blob) ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.message || `La solicitud falló (${response.status}).`);
    return body;
  } finally {
    pendingRequests--;
    librarySelect.disabled = pendingRequests > 0;
  }
}

function renderDocuments() {
  const list = $("#documents-list");
  if (!documents.length) {
    list.innerHTML = '<p class="empty">Esta biblioteca todavía no tiene documentos.</p>';
    return;
  }
  list.innerHTML = documents
    .map(
      (document) => `
    <button class="document-row" type="button" data-document="${escapeHtml(document.id)}" aria-current="${document.id === currentDocument?.id}">
      <span><strong>${escapeHtml(document.title)}</strong><small>${escapeHtml(document.course || "Sin curso indicado")} · ${new Date(document.createdAt).toLocaleDateString("es-PE")}</small></span>
      <span class="document-status">${escapeHtml(documentStatusLabels[document.status] || document.status || "subido")}</span>
    </button>`,
    )
    .join("");
  list.querySelectorAll("[data-document]").forEach((button) => {
    button.addEventListener("click", () => selectDocument(button.dataset.document));
  });
}

function renderDraft(draft) {
  $("#draft-json").value = draft ? JSON.stringify(draft, null, 2) : "";
  const summary = $("#draft-summary");
  if (!draft) {
    summary.textContent = "Este documento todavía no tiene un borrador didáctico.";
  } else {
    const sourcePages = [
      ...new Set(
        [...(draft.lessons || []), ...(draft.exercises || [])].flatMap((item) => item.sourcePages || []),
      ),
    ].sort((a, b) => a - b);
    summary.replaceChildren();
    const intro = document.createElement("p");
    intro.textContent = `${draft.documentTitle || "Documento"}: ${draft.topicSummary || "Sin resumen"}`;
    const counts = document.createElement("p");
    counts.textContent = `${draft.lessons?.length || 0} lecciones · ${draft.exercises?.length || 0} ejercicios · páginas citadas: ${sourcePages.length ? sourcePages.join(", ") : "revisar referencias"}`;
    summary.append(intro, counts);
    if (typeof draft.coverage?.summary === "string") {
      const coverage = document.createElement("p");
      coverage.textContent = draft.coverage.summary;
      summary.append(coverage);
    }
    for (const lesson of draft.lessons || []) {
      const row = document.createElement("p");
      row.textContent = `Lección: ${lesson.title} · ${lesson.level} · ${lesson.topic}`;
      summary.append(row);
    }
    for (const exercise of draft.exercises || []) {
      const row = document.createElement("p");
      row.textContent = `Ejercicio: ${exercise.title} · ${exercise.everyday}`;
      summary.append(row);
    }
  }
  const enabled = Boolean(draft);
  $("#save-draft").disabled = !enabled;
  $("#publish-draft").disabled = !enabled;
  $("#delete-document").hidden = !currentDocument;
  $("#review-status").textContent =
    documentStatusLabels[currentDocument?.status] || currentDocument?.status || "Sin borrador";
  $("#reanalyze-document").hidden =
    !currentDocument || !["uploaded", "failed", "quota"].includes(currentDocument.status);
}

async function refreshDocuments() {
  const library = activeLibrary;
  const result = await request("/admin/documents");
  if (library !== activeLibrary) return;
  documents = result.documents || [];
  renderDocuments();
}

async function selectDocument(id) {
  const library = activeLibrary;
  status($("#upload-status"), "");
  status($("#review-message"), "Cargando documento…");
  try {
    const result = await request(`/admin/documents/${encodeURIComponent(id)}`);
    if (library !== activeLibrary) return;
    currentDocument = result.document;
    renderDraft(result.draft);
    $("#review-title").textContent = currentDocument.title;
    renderDocuments();
    status(
      $("#review-message"),
      "Comprueba explicaciones, soluciones y correspondencia con las páginas originales.",
    );
  } catch (error) {
    status($("#review-message"), error.message, "error");
  }
}

async function prepareDocument(metadata) {
  const selectionAtStart = currentDocument;
  status(
    $("#review-message"),
    "Gemini está leyendo el documento y preparando propuestas… Puede tardar un par de minutos.",
  );
  const result = await request(`/admin/documents/${metadata.id}/analyze`, { method: "POST", body: "{}" });
  if (currentDocument !== selectionAtStart && currentDocument?.id !== metadata.id) {
    await refreshDocuments();
    return;
  }
  currentDocument = result.document;
  renderDraft(result.draft);
  $("#review-title").textContent = currentDocument.title;
  await refreshDocuments();
  status($("#review-message"), "Borrador listo. Revísalo antes de publicar.", "success");
  $("#review-card").scrollIntoView({ behavior: "smooth", block: "start" });
}

$("#sign-in").addEventListener("click", async () => {
  status($("#auth-message"), "Abriendo Google…");
  try {
    await signInWithPopup(auth, provider);
  } catch (error) {
    if (error.code === "auth/popup-blocked") {
      await signInWithRedirect(auth, provider);
      return;
    }
    const message =
      error.code === "auth/operation-not-allowed"
        ? "El proveedor Google aún no está activado en Firebase Authentication."
        : error.code === "auth/popup-closed-by-user"
          ? "Se cerró la ventana de acceso. Puedes volver a intentarlo."
          : error.message;
    status($("#auth-message"), message, "error");
  }
});

$("#sign-out").addEventListener("click", () => signOut(auth));
$("#refresh-documents").addEventListener("click", () =>
  refreshDocuments().catch((error) => status($("#review-message"), error.message, "error")),
);

librarySelect.addEventListener("change", async () => {
  if (pendingRequests) {
    librarySelect.value = activeLibrary.id;
    return;
  }
  activeLibrary = chooseAdminLibrary(libraries, librarySelect.value);
  try {
    localStorage.setItem("aula-c:admin-library", activeLibrary.id);
  } catch {
    /* Optional preference. */
  }
  currentDocument = null;
  documents = [];
  $("#library-description").textContent = activeLibrary.description;
  $("#review-title").textContent = "Borrador docente";
  renderDraft(null);
  $("#documents-list").textContent = "Cargando documentos…";
  status($("#upload-status"), "");
  status($("#review-message"), "Cargando biblioteca…");
  try {
    await refreshDocuments();
    status($("#review-message"), "Selecciona un documento de esta biblioteca para revisarlo.");
  } catch (error) {
    $("#documents-list").textContent = "No se pudo cargar esta biblioteca.";
    status($("#review-message"), error.message, "error");
  }
});

$("#reanalyze-document").addEventListener("click", async () => {
  if (!currentDocument) return;
  const button = $("#reanalyze-document");
  button.disabled = true;
  try {
    await prepareDocument(currentDocument);
  } catch (error) {
    status($("#review-message"), error.message, "error");
    await refreshDocuments().catch(() => {});
  } finally {
    button.disabled = false;
  }
});

$("#upload-form").addEventListener(
  "submit",
  createDocumentUploadHandler({
    request,
    prepareDocument,
    refreshDocuments,
    uploadStatus: (message, kind) => status($("#upload-status"), message, kind),
    reviewStatus: (message, kind) => status($("#review-message"), message, kind),
  }),
);

$("#save-draft").addEventListener("click", async () => {
  if (!currentDocument) return;
  const documentId = currentDocument.id;
  const draftText = $("#draft-json").value;
  status($("#review-message"), "Guardando borrador…");
  try {
    const draft = JSON.parse(draftText);
    const result = await request(`/admin/documents/${encodeURIComponent(documentId)}/draft`, {
      method: "PUT",
      body: JSON.stringify(draft),
    });
    if (currentDocument?.id !== documentId) return;
    currentDocument = result.document;
    const editedDuringSave = $("#draft-json").value !== draftText;
    if (!editedDuringSave) renderDraft(result.draft);
    const displayedText = $("#draft-json").value;
    await refreshDocuments();
    status(
      $("#review-message"),
      !editedDuringSave && $("#draft-json").value === displayedText
        ? "Cambios guardados en el borrador privado."
        : "Borrador guardado; tienes cambios nuevos pendientes de guardar.",
      "success",
    );
  } catch (error) {
    status(
      $("#review-message"),
      error instanceof SyntaxError
        ? "El borrador no es JSON válido. Corrige la sintaxis y guarda otra vez."
        : error.message,
      "error",
    );
  }
});

$("#publish-draft").addEventListener(
  "click",
  createDocumentPublisher({
    getDocument: () => currentDocument,
    getDraftText: () => $("#draft-json").value,
    request,
    confirmReview: (message) => window.confirm(message),
    onPublished: (result) => {
      currentDocument = result.document;
      $("#review-status").textContent = "Publicado";
      status($("#upload-status"), "");
    },
    refreshDocuments,
    reviewStatus: (message, kind) => status($("#review-message"), message, kind),
    setBusy: (value) => {
      $("#publish-draft").disabled = value || !$("#draft-json").value.trim();
    },
  }),
);

$("#delete-document").addEventListener("click", async () => {
  if (
    !currentDocument ||
    !window.confirm(
      "Se borrarán el documento original, el borrador y cualquier publicación asociada. ¿Continuar?",
    )
  )
    return;
  try {
    await request(`/admin/documents/${currentDocument.id}`, { method: "DELETE" });
    currentDocument = null;
    $("#review-title").textContent = "Borrador docente";
    renderDraft(null);
    await refreshDocuments();
    status($("#review-message"), "Documento eliminado.", "success");
  } catch (error) {
    status($("#review-message"), error.message, "error");
  }
});

function syncThemeButton() {
  const current = document.documentElement.dataset.theme || "light";
  $("#theme-icon").textContent = current === "dark" ? "☀️" : "🌙";
  $("#theme-text").textContent = current === "dark" ? "Claro" : "Oscuro";
}

syncThemeButton();

$("#theme-toggle").addEventListener("click", () => {
  const current = document.documentElement.dataset.theme || "light";
  const next = current === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("aula-theme", next);
  syncThemeButton();
});

getRedirectResult(auth).catch((error) => {
  const message =
    error.code === "auth/operation-not-allowed"
      ? "El proveedor Google aún no está activado en Firebase Authentication."
      : error.message;
  status($("#auth-message"), message, "error");
});

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    $("#auth-panel").hidden = false;
    $("#workspace").hidden = true;
    $("#sign-out").hidden = true;
    status($("#auth-message"), "Acceso protegido por Google.");
    currentDocument = null;
    return;
  }
  if (user.email?.toLowerCase() !== ADMIN_EMAIL || !user.emailVerified) {
    await signOut(auth);
    status($("#auth-message"), `Cuenta no autorizada. Usa ${ADMIN_EMAIL}.`, "error");
    return;
  }
  $("#auth-panel").hidden = true;
  $("#workspace").hidden = false;
  $("#sign-out").hidden = false;
  try {
    await refreshDocuments();
    status($("#review-message"), `Sesión iniciada como ${user.email}.`, "success");
  } catch (error) {
    status($("#review-message"), error.message, "error");
  }
});
