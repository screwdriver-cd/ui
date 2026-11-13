import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Linkified } from './Linkified';

describe('Linkified', () => {
  it('turns http(s) URLs into safe links and leaves other text alone', () => {
    render(
      <p>
        <Linkified text="see https://example.test/report?id=1 and javascript:alert(1)" />
      </p>
    );
    const link = screen.getByRole('link', { name: 'https://example.test/report?id=1' });

    expect(link).toHaveAttribute('href', 'https://example.test/report?id=1');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });

  it('leaves closing punctuation out of the link and copes with non-string labels', () => {
    render(
      <p>
        <Linkified text="See report (https://example.test/run/42)." /> <Linkified text={42} />
      </p>
    );
    expect(screen.getByRole('link')).toHaveAttribute('href', 'https://example.test/run/42');
    expect(document.body).toHaveTextContent('See report (https://example.test/run/42). 42');
  });

  it('keeps closing brackets that belong to the URL', () => {
    render(<Linkified text="https://en.wikipedia.org/wiki/Foo_(bar)." />);
    expect(screen.getByRole('link')).toHaveAttribute('href', 'https://en.wikipedia.org/wiki/Foo_(bar)');
  });
});
