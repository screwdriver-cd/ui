import { useEffect } from 'react';

/** Sets document.title while the page is mounted. */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    const previous = document.title;

    document.title = title;

    return () => {
      // Only if the title is still ours: a page that took over (a detail page's own <title>) keeps it.
      if (document.title === title) {
        document.title = previous;
      }
    };
  }, [title]);
}
