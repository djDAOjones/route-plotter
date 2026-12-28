// CORE-11 stage 2: how a late answer about the version is heard. Help can be open before the site has said which version
// this page is; when that wait ends, About's words change where they stand, and a sighted author sees it. This says the
// same words to a screen reader (WCAG 4.1.3), in a region of About's own: the editor's stands outside the dialog, where
// a reader that keeps to an open dialog may not hear it. The region is empty until then, so that opening Help says
// nothing of it, and an answer that came before Help opened is simply read where it stands.
import { createAnnouncementQueue } from '../kit/announce';
import type { KeptVersion } from './version';
import { versionWords } from './words';

type QueueParts = Parameters<typeof createAnnouncementQueue>;

/**
 * Says About's words about the version in `region` when the wait for it ends, however it ends, so that the change is
 * heard as well as seen; `later` is the queue's timer. Gives back the call that stops it, for when Help closes.
 */
export function tellLateVersion(version: KeptVersion, region: QueueParts[0], later: QueueParts[1]): () => void {
  const { announce } = createAnnouncementQueue(region, later);
  return version.subscribe(() => { announce(versionWords(version.read()), 'polite', { essential: true }); });
}
