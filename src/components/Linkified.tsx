import type { MouseEvent } from 'react';

const URL_PATTERN = /(https?:\/\/[^\s<>"']+)/g;
const stop = (e: MouseEvent) => e.stopPropagation();

const PAIRS: Record<string, string> = { ')': '(', ']': '[', '}': '{' };

// Drop trailing sentence punctuation, and a closing bracket only when it has no opener in the URL.
function trimTrailing(url: string) {
  let end = url.length;

  while (end > 0) {
    const ch = url.charAt(end - 1);
    const opener = PAIRS[ch];

    if (opener) {
      const body = url.slice(0, end);

      if (body.split(ch).length <= body.split(opener).length) {
        break;
      }
    } else if (!'.,;:!?'.includes(ch)) {
      break;
    }
    end -= 1;
  }

  return url.slice(0, end);
}

/** Plain text with its http(s) URLs as links (Ember linkified event labels). */
export function Linkified({ text }: { text: unknown }) {
  return (
    <>
      {String(text)
        .split(URL_PATTERN)
        .map((part, i) => {
          if (i % 2 === 0) {
            return part;
          }
          // Closing punctuation after a URL belongs to the sentence, not the link.
          const url = trimTrailing(part);

          return (
            <span key={i}>
              <a href={url} target="_blank" rel="noopener noreferrer" onClick={stop}>
                {url}
              </a>
              {part.slice(url.length)}
            </span>
          );
        })}
    </>
  );
}
