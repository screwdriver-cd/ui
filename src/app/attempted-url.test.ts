import { consumeAttemptedUrl, rememberAttemptedUrl } from './attempted-url';

describe('attempted url', () => {
  it('returns a remembered path once', () => {
    rememberAttemptedUrl('/v2/pipelines/4/events?jobId=2');
    expect(consumeAttemptedUrl()).toBe('/v2/pipelines/4/events?jobId=2');
    expect(consumeAttemptedUrl()).toBeNull();
  });

  it.each(['//evil.example/x', '/\\evil.example', 'https://evil.example', ''])('refuses %s', url => {
    rememberAttemptedUrl(url);
    expect(consumeAttemptedUrl()).toBeNull();
  });
});
