import { readConfig } from './config';

describe('readConfig', () => {
  it('defaults to a local API and store, with the standard reload timers', () => {
    expect(readConfig()).toMatchObject({
      apiHost: 'http://localhost:8080',
      apiNamespace: 'v4',
      storeHost: 'http://localhost:8081',
      storeNamespace: 'v1',
      buildReloadTimer: 5000,
      eventReloadTimer: 60000,
      logReloadTimer: 3000,
      showAvatar: true,
      rootURL: '/'
    });
  });

  it('falls back to the public hosts in a production build', () => {
    expect(readConfig({}, true)).toMatchObject({
      apiHost: 'https://api.screwdriver.cd',
      storeHost: 'https://store.screwdriver.cd'
    });
    expect(readConfig({ SDAPI_HOSTNAME: 'https://api.example.test' }, true).apiHost).toBe('https://api.example.test');
  });

  it("treats nginx's 'nil' for an unset variable as not set", () => {
    expect(readConfig({ SDAPI_HOSTNAME: 'nil', SDSTORE_HOSTNAME: 'nil' }, true)).toMatchObject({
      apiHost: 'https://api.screwdriver.cd',
      storeHost: 'https://store.screwdriver.cd'
    });
  });

  it('reads the boolean spellings the Ember config accepted', () => {
    for (const on of ['true', 'TRUE', 'on', 'yes', 'y', '1']) {
      expect(readConfig({ DOWNLOAD_ARTIFACT_DIR: on }).downloadArtifactDir).toBe(true);
    }
    for (const off of ['false', 'off', 'no', '0']) {
      expect(readConfig({ DOWNLOAD_ARTIFACT_DIR: off }).downloadArtifactDir).toBe(false);
    }
  });

  it('applies supplementary overrides with type coercion', () => {
    const cfg = readConfig({
      SDAPI_HOSTNAME: 'https://api.example.com',
      EVENT_RELOAD_TIMER: '500',
      BUILD_RELOAD_TIMER: 'not-a-number',
      SHOW_AVATAR: 'false',
      ROOT_URL: '/sd/'
    });

    expect(cfg.apiHost).toBe('https://api.example.com');
    expect(cfg.eventReloadTimer).toBe(500);
    expect(cfg.buildReloadTimer).toBe(5000);
    expect(cfg.showAvatar).toBe(false);
    expect(cfg.rootURL).toBe('/sd');
  });
});
