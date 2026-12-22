// CORE-07 stage 2: the browser's download, which the saver is handed (saveLogic.ts's `download`). A page file: it names
// browser globals (`document`, `URL`, `Blob`), so no Node test imports it; the saver's tests hand in their own. As v3's
// (ImageAssetService.js 885 to 894): the bytes as a Blob of type application/zip, a link to it with the file's name,
// clicked once, removed. The link's address is let go a minute later, not at once, so a browser that starts the
// download after the click returns still finds it; the page keeps nothing else. A browser never overwrites a download:
// two saves of one name give two files. Proved on the page (tests/a11y/project.mjs): Save by keyboard downloads a file
// of the dated name, and that file opens to the same project.

/** How long a file's address is kept after its link is clicked. */
const KEEP_MS = 60_000;

/** Hands `bytes` to the person as a file named `name`, through the browser's own download. */
export function download(bytes: Uint8Array, name: string): void {
  const address = URL.createObjectURL(new Blob([bytes.slice()], { type: 'application/zip' }));
  const link = document.createElement('a');
  link.href = address;
  link.download = name;
  link.hidden = true;
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    setTimeout(() => {
      URL.revokeObjectURL(address);
    }, KEEP_MS);
  }
}
