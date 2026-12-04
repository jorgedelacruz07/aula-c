/** Keep a publication tied to the reviewed document and editor snapshot. */
export function createDocumentPublisher({
  getDocument,
  getDraftText,
  request,
  confirmReview,
  onPublished,
  refreshDocuments,
  reviewStatus,
  setBusy,
}) {
  let pending = false;
  return async () => {
    const document = getDocument();
    if (!document || pending) return;
    const id = document.id;
    const draftText = getDraftText();
    const unchanged = () => getDocument()?.id === id && getDraftText() === draftText;
    pending = true;
    setBusy(true);
    reviewStatus("Guardando el borrador antes de publicar…");
    try {
      const draft = JSON.parse(draftText);
      await request(`/admin/documents/${encodeURIComponent(id)}/draft`, {
        method: "PUT",
        body: JSON.stringify(draft),
      });
      if (!unchanged()) {
        reviewStatus("La selección o el borrador cambió. Revísalo de nuevo antes de publicar.");
        return;
      }
      if (
        !(await confirmReview(
          `¿Ya verificaste la precisión, los ejemplos y las páginas citadas de «${document.title}»? El material aparecerá en el aula pública.`,
        ))
      ) {
        reviewStatus("Borrador guardado. Publicación cancelada.");
        return;
      }
      if (!unchanged()) {
        reviewStatus("La selección o el borrador cambió. No se publicó el material.");
        return;
      }
      const result = await request(`/admin/documents/${encodeURIComponent(id)}/publish`, {
        method: "POST",
        body: JSON.stringify({ confirm: true }),
      });
      if (getDocument()?.id === id) onPublished(result);
      reviewStatus(`«${document.title}» publicado en Aula C.`, "success");
      try {
        await refreshDocuments();
      } catch {
        reviewStatus(`«${document.title}» publicado. Pulsa Actualizar para recargar la lista.`, "success");
      }
    } catch (error) {
      reviewStatus(error instanceof SyntaxError ? "El borrador no es JSON válido." : error.message, "error");
    } finally {
      pending = false;
      setBusy(false);
    }
  };
}
