import { assetUrl } from '~/config/config';

const FROM = ['QUEUED', 'RUNNING', 'BLOCKED', 'CREATED', 'UNSTABLE'];
const ICONS: Record<string, string> = {
  SUCCESS: '✅',
  FAILURE: '❌',
  ABORTED: '⛔'
};

/** Same rule as Ember's event card: only a running event that reached a final status notifies. */
export function shouldNotify(
  before: string | undefined,
  next: string,
  allowed: boolean
): boolean {
  return (
    allowed &&
    before !== undefined &&
    FROM.includes(before) &&
    next in ICONS &&
    typeof Notification !== 'undefined' &&
    Notification.permission === 'granted'
  );
}

function show(title: string, body: string) {
  const notification = new Notification(title, {
    body,
    icon: assetUrl('/assets/icons/android-chrome-144x144.png')
  });

  notification.onclick = () => window.focus();
}

export function notifyBuildStatus(
  pipelineName: string | undefined,
  eventId: number,
  next: string
) {
  show(`SD.cd ${pipelineName ?? ''}`.trim(), `${ICONS[next]} ${next}: Event ${eventId}`);
}

/** A build page's own build finished (Ember's build banner). */
export function notifyJobStatus(
  pipelineName: string | undefined,
  jobName: string,
  next: string
) {
  show(`SD.cd ${pipelineName ?? ''}`.trim(), `${ICONS[next]} ${next}: ${jobName}`);
}
