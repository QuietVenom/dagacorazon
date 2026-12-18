export class BrowserDownloadError extends Error {
  constructor(cause?: unknown) {
    super("download-failed", { cause });
    this.name = "BrowserDownloadError";
  }
}

/**
 * Hand the browser a file it saves, and always release the temporary browser
 * objects: the file lives in memory only until the browser has taken it.
 * Contents and filenames remain the caller's responsibility.
 */
export function downloadFile(
  filename: string,
  contents: BlobPart,
  type: string,
): void {
  let url: string | undefined;
  let anchor: HTMLAnchorElement | undefined;
  try {
    const blob = new Blob([contents], { type });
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

/** Download already-serialized JSON. */
export function downloadJsonFile(filename: string, contents: string): void {
  downloadFile(filename, contents, "application/json");
}
