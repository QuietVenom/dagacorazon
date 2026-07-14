export class BrowserDownloadError extends Error {
  constructor(cause?: unknown) {
    super("download-failed", { cause });
    this.name = "BrowserDownloadError";
  }
}

/**
 * Download already-serialized JSON and always release temporary browser
 * objects. Serialization and filenames remain the caller's responsibility.
 */
export function downloadJsonFile(
  filename: string,
  contents: string,
): void {
  let url: string | undefined;
  let anchor: HTMLAnchorElement | undefined;
  try {
    const blob = new Blob([contents], { type: "application/json" });
    url = URL.createObjectURL(blob);
    anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.hidden = true;
    document.body.append(anchor);
    anchor.click();
  } catch (error) {
    throw new BrowserDownloadError(error);
  } finally {
    anchor?.remove();
    if (url) URL.revokeObjectURL(url);
  }
}
