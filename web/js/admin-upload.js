/** Capture the DOM form synchronously: event.currentTarget expires after dispatch. */
export function createDocumentUploadHandler({
  request,
  prepareDocument,
  refreshDocuments,
  uploadStatus,
  reviewStatus,
  readForm = (element) => new FormData(element),
  createId = () => crypto.randomUUID(),
}) {
  let pending = false;
  return async (event) => {
    event.preventDefault();
    if (pending) return;
    const formElement = event.currentTarget;
    const form = readForm(formElement);
    const file = form.get("file");
    const title = String(form.get("title") || "").trim();
    const button = formElement.querySelector("button[type=submit]");
    const extension = file instanceof File ? file.name.toLowerCase().slice(file.name.lastIndexOf(".")) : "";
    const contentType = {
      ".pdf": "application/pdf",
      ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ".txt": "text/plain",
      ".md": "text/markdown",
    }[extension];
    if (!(file instanceof File) || !contentType) {
      uploadStatus("Selecciona un PDF, DOCX, TXT o Markdown (.md).", "error");
      return;
    }
    if (!file.size || file.size > 25 * 1024 * 1024) {
      uploadStatus("El PDF debe pesar como máximo 25 MB.", "error");
      return;
    }
    button.disabled = true;
    pending = true;
    try {
      reviewStatus("");
      uploadStatus("Preparando una subida privada y temporal…");
      const id = createId();
      await request(`/admin/documents/${id}/upload`, {
        method: "POST",
        body: JSON.stringify({
          title,
          fileName: file.name,
          contentType,
          size: file.size,
          course: form.get("course"),
          semester: form.get("semester"),
          level: form.get("level"),
        }),
      });
      await request(`/admin/documents/${id}/source`, {
        method: "PUT",
        headers: { "Content-Type": contentType },
        body: file,
      });
      uploadStatus("Documento privado recibido. Preparando el borrador…");
      await prepareDocument({ id, title });
      uploadStatus(`“${title}” ya está listo para revisión.`, "success");
      formElement.reset();
    } catch (error) {
      uploadStatus(error.message, "error");
      reviewStatus(error.message, "error");
      await refreshDocuments().catch(() => {});
    } finally {
      button.disabled = false;
      pending = false;
    }
  };
}
