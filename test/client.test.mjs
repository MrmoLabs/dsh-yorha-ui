import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

class FakeClassList {
  #values = new Set();

  add(value) {
    this.#values.add(value);
  }

  remove(value) {
    this.#values.delete(value);
  }

  contains(value) {
    return this.#values.has(value);
  }
}

class FakeElement {
  #attributes = new Map();

  constructor(tagName) {
    this.tagName = tagName.toUpperCase();
    this.children = [];
    this.classList = new FakeClassList();
    this.dataset = {};
    this.parentNode = null;
  }

  appendChild(child) {
    child.parentNode = this;
    this.children.push(child);
    return child;
  }

  setAttribute(name, value) {
    this.#attributes.set(name, value);
  }

  getAttribute(name) {
    return this.#attributes.get(name) ?? null;
  }

  hasAttribute(name) {
    return this.#attributes.has(name);
  }

  remove() {
    if (!this.parentNode) return;
    const index = this.parentNode.children.indexOf(this);
    if (index >= 0) this.parentNode.children.splice(index, 1);
    this.parentNode = null;
  }
}

class FakeDocument {
  constructor({ ready = true } = {}) {
    this.documentElement = new FakeElement('html');
    this.head = ready ? new FakeElement('head') : null;
    this.body = ready ? new FakeElement('body') : null;
    this.listeners = new Map();
  }

  createElement(tagName) {
    return new FakeElement(tagName);
  }

  addEventListener(type, listener) {
    this.listeners.set(type, listener);
  }

  removeEventListener(type, listener) {
    if (this.listeners.get(type) === listener) this.listeners.delete(type);
  }
}

class FakeMutationObserver {
  static instances = [];

  constructor(callback) {
    this.callback = callback;
    this.disconnected = false;
    FakeMutationObserver.instances.push(this);
  }

  observe() {}

  disconnect() {
    this.disconnected = true;
  }
}

async function loadClient(document = new FakeDocument(), require = () => assert.fail('theme alone needs no runtime modules'), browser = {}) {
  FakeMutationObserver.instances = [];
  const source = await readFile(new URL('../dist/client.js', import.meta.url), 'utf8');
  let registration;
  const context = {
    document,
    MutationObserver: FakeMutationObserver,
    Math: Object.assign(Object.create(Math), { random: browser.random ?? Math.random }),
    window: {
      ...browser,
      __ModuleLoader__: {
        load(value) {
          registration = value;
        }
      }
    }
  };

  vm.runInNewContext(source, context, { filename: 'dist/client.js' });
  assert.ok(registration, 'client bundle must self-register');
  return { client: registration.factory(require), document, registration };
}

async function verifyStartup(random, expectedScene, language, status) {
  const document = new FakeDocument();
  const rootAttributes = new Set();
  const windowListeners = new Map();
  const motionListeners = new Map();
  const systemThemeListeners = new Map();
  let shell;
  let now = 0;
  let nextFrame;
  let watchdog;
  let fragmentDraws = 0;
  let openingPaper;
  let scene;
  let openingText = [];
  let selections = 0;
  const root = {
    hasAttribute: name => rootAttributes.has(name),
    setAttribute: name => rootAttributes.add(name),
    querySelector(selector) {
      if (selector === ':scope > [data-dsh-boot]') return shell ? null : {};
      assert.equal(selector, '[data-shell-overlay]');
      return shell;
    },
  };
  document.getElementById = () => root;
  document.body.append = child => document.body.appendChild(child);
  const createElement = document.createElement.bind(document);
  document.createElement = (tagName) => {
    const element = createElement(tagName);
    if (tagName !== 'canvas') return element;
    const methods = ['fillRect', 'fillText', 'beginPath', 'moveTo', 'lineTo',
      'closePath', 'fill', 'stroke', 'drawImage', 'clearRect', 'setLineDash',
      'save', 'restore', 'clip', 'arc', 'ellipse'];
    const canvasContext = Object.fromEntries(methods.map(name => [name, () => {}]));
    canvasContext.fillRect = (x, y, width, height) => {
      if (x === 0 && y === 0 && width === 320 && height === 220) {
        openingPaper = canvasContext.fillStyle;
        openingText = [];
        scene = undefined;
      }
      if (['#35322c', '#908574'].includes(canvasContext.fillStyle)) scene = 'support';
    };
    canvasContext.ellipse = () => { scene = 'orbit'; };
    canvasContext.fillText = value => { openingText.push(value); };
    canvasContext.drawImage = (...args) => {
      if (args.length === 9 && (args[3] !== args[7] || args[4] !== args[8])) fragmentDraws++;
    };
    return Object.assign(element, { style: {}, setAttribute() {}, getContext: () => canvasContext, toDataURL: () => 'data:image/png;base64,' });
  };
  const media = {
    matches: true,
    addEventListener: (name, listener) => motionListeners.set(name, listener),
    removeEventListener: name => motionListeners.delete(name),
  };
  const systemTheme = {
    matches: true,
    addEventListener: (name, listener) => systemThemeListeners.set(name, listener),
    removeEventListener: name => systemThemeListeners.delete(name),
  };
  document.documentElement.setAttribute('data-ds-theme-source', 'light');
  const { client } = await loadClient(document, undefined, {
    random() { selections++; return random; },
    matchMedia: query => query === '(prefers-color-scheme: dark)' ? systemTheme : media,
    navigator: { language },
    innerWidth: 320,
    innerHeight: 220,
    performance: { now: () => now },
    requestAnimationFrame(callback) { nextFrame = callback; return 1; },
    cancelAnimationFrame() { nextFrame = undefined; },
    setTimeout(callback, delay) { watchdog = { callback, delay }; return 2; },
    clearTimeout() { watchdog = undefined; },
    addEventListener: (name, listener) => windowListeners.set(name, listener),
    removeEventListener: name => windowListeners.delete(name),
  });

  const reduced = applyClient(client);
  assert.equal(document.body.children.some(child => child.tagName === 'CANVAS'), false);
  assert.equal(rootAttributes.size, 0);
  assert.equal(selections, 0);
  decorationCleanup(reduced.effects)();
  media.matches = false;
  const first = applyClient(client);
  const [canvas] = document.body.children;
  const [observer, themeObserver] = FakeMutationObserver.instances;
  assert.equal(canvas.dataset.yorhaStartup, 'waiting');
  assert.equal(openingPaper, '#e6e0d0');
  assert.equal(scene, expectedScene);
  assert.deepEqual(openingText, ['YoRHa', status]);
  assert.match(canvas.style.cssText, /pointer-events:none/);
  assert.equal(typeof watchdog.callback, 'function');
  assert.equal(watchdog.delay, 4000);
  assert.equal(nextFrame, undefined);

  systemTheme.matches = false;
  document.documentElement.setAttribute('data-ds-theme-source', 'dark');
  themeObserver.callback();
  assert.equal(openingPaper, '#2d2a24');
  assert.equal(scene, expectedScene);

  document.documentElement.setAttribute('data-ds-theme-source', 'system');
  themeObserver.callback();
  assert.equal(openingPaper, '#e6e0d0');
  systemTheme.matches = true;
  systemThemeListeners.get('change')();
  assert.equal(openingPaper, '#2d2a24');
  assert.equal(scene, expectedScene);
  windowListeners.get('resize')();
  assert.equal(scene, expectedScene);

  shell = {};
  observer.callback();
  nextFrame();
  assert.equal(canvas.dataset.yorhaStartup, 'playing');
  assert(watchdog.delay > 4800);
  assert.equal(observer.disconnected, true);

  now = 2400;
  nextFrame();
  assert.equal(document.body.children[0], canvas);
  assert(fragmentDraws > 0);
  document.documentElement.setAttribute('data-ds-theme-source', 'light');
  themeObserver.callback();
  assert.equal(openingPaper, '#e6e0d0');
  assert.equal(scene, expectedScene);
  assert.equal(canvas.dataset.yorhaStartup, 'playing');

  now = 4799;
  nextFrame();
  assert.equal(document.body.children[0], canvas);

  now = 4800;
  nextFrame();
  assert.equal(document.body.children.some(child => child.tagName === 'CANVAS'), false);
  assert.equal(themeObserver.disconnected, true);
  assert.equal(windowListeners.size + motionListeners.size + systemThemeListeners.size + document.listeners.size, 0);
  assert.equal(nextFrame, undefined);
  assert.equal(watchdog, undefined);
  const reloaded = applyClient(client);
  assert.equal(document.body.children.some(child => child.tagName === 'CANVAS'), false);
  assert.equal(selections, 1);
  for (const effect of [...first.effects, ...reloaded.effects]) effect.cleanup?.();
}

test('startup selects one scene per load, follows the theme, and completes the full sweep', async (t) => {
  await t.test('support unit', () => verifyStartup(.49, 'support', 'zh-CN', '正在准备工作区'));
  await t.test('orbital link', () => verifyStartup(.50, 'orbit', 'en', 'Preparing workspace'));
});

function applyClient(client, extra = {}) {
  const effects = [];
  const tokenLayers = [];
  const ctx = {
    theme: {
      overrideTokens(source, tokens) {
        tokenLayers.push({ source, tokens });
        return () => {};
      }
    },
    effect(callback, label) {
      effects.push({ label, cleanup: callback() });
    },
    ...extra,
  };

  client.apply(ctx);
  return { effects, tokenLayers };
}

function decorationCleanup(effects) {
  const effect = effects.find(({ label }) => label.includes('strict geometry'));
  assert.equal(typeof effect?.cleanup, 'function');
  return effect.cleanup;
}

test('bundle registers the canonical package contract', async () => {
  const { client, registration } = await loadClient();

  assert.equal(registration.id, 'dsh-yorha-ui');
  assert.equal(typeof client.apply, 'function');
  assert.deepEqual(Array.from(client.inject), ['theme']);
});

test('apply mounts one token layer and shared decorations until the last cleanup', async () => {
  const { client, document } = await loadClient();
  const first = applyClient(client);
  const second = applyClient(client);

  assert.equal(first.tokenLayers.length, 1);
  assert.equal(first.tokenLayers[0].source, 'yorha-palette');
  const { tokens } = first.tokenLayers[0];
  assert.equal(Object.keys(tokens).length, 116);
  assert.deepEqual(tokens['--dsw-menu-surface-fill'], tokens['--dsw-specific-menu']);
  assert.deepEqual(tokens['--dsw-alias-menu-group-header-fill'], tokens['--dsw-specific-menu']);
  assert.equal(document.head.children.length, 1);
  assert.equal(document.body.children.length, 1);
  const [link] = document.body.children;
  assert.equal(link.tagName, 'A');
  assert.equal(link.href, 'https://github.com/MrmoLabs/dsh-yorha-ui');
  assert.equal(link.target, '_blank');
  assert.equal(link.rel, 'noreferrer');
  assert.equal(link.textContent, 'YoRHa // TACTICAL INTERFACE  11945');
  assert.equal(document.head.children[0].dataset.plugin, 'dsh-yorha-ui');
  assert.ok(document.body.classList.contains('dsh-plugin-yorha'));

  decorationCleanup(first.effects)();
  assert.equal(document.head.children.length, 1, 'first cleanup must preserve shared decorations');
  assert.equal(document.body.children[0], link);

  decorationCleanup(second.effects)();
  assert.equal(document.head.children.length, 0);
  assert.equal(document.body.children.length, 0);
  assert.ok(!document.body.classList.contains('dsh-plugin-yorha'));
});

test('decoration mounting retries when head and body appear after apply', async () => {
  const document = new FakeDocument({ ready: false });
  const { client } = await loadClient(document);
  const { effects } = applyClient(client);

  assert.ok(document.listeners.has('DOMContentLoaded'));
  assert.equal(FakeMutationObserver.instances.length, 1);

  document.head = new FakeElement('head');
  document.body = new FakeElement('body');
  FakeMutationObserver.instances[0].callback();

  assert.equal(document.head.children.length, 1);
  assert.equal(document.body.children[0].tagName, 'A');
  assert.ok(!document.listeners.has('DOMContentLoaded'));
  assert.ok(FakeMutationObserver.instances[0].disconnected);

  decorationCleanup(effects)();
  assert.equal(document.head.children.length, 0);
  assert.equal(document.body.children.length, 0);
});

test('optional presentation contributes a localized hero and reads the bound session status', async () => {
  const { client } = await loadClient(new FakeDocument(), (name) => {
    assert.equal(name, 'react');
    return {
      useRef(initial) {
        return { current: initial };
      },
      useEffect() {},
      createElement(type, props, ...children) {
        return typeof type === 'function' ? type(props ?? {}) : { type, props, children };
      }
    };
  });
  const registrations = new Map();
  const cleanups = [];
  let dictionaries;
  applyClient(client, {
    inject(services, activate) {
      assert.deepEqual(Array.from(services), ['slots', 'locale']);
      activate({
        effect(callback) {
          cleanups.push(callback());
        },
        locale: {
          register(namespace, texts) {
            assert.equal(namespace, 'dsh-yorha-ui');
            dictionaries = texts;
            return () => { dictionaries = undefined; };
          },
        },
        slots: {
          inject(_name, install) {
            const value = install();
            const local = typeof value === 'function' ? [value] : [...value];
            const dispose = () => local.forEach(cleanup => cleanup());
            cleanups.push(dispose);
            return dispose;
          },
          register(options, component) {
            registrations.set(options.name, component);
            return () => registrations.delete(options.name);
          },
        },
      });
    },
  });
  assert.equal(registrations.size, 5);
  const frame = registrations.get('conversation.hero.frame');
  const content = { type: 'composer' };
  assert.deepEqual(frame({ hero: false, children: content }).children, [null, null, content]);
  const [scan, game, wrappedContent] = frame({ hero: true, children: content }).children;
  assert.equal(scan.type, 'canvas');
  assert.equal(scan.props['aria-hidden'], true);
  assert.equal(game.props.className, 'yorha-scan-game');
  assert.equal(wrappedContent, content);
  const t = key => dictionaries.zh[key];
  const renderHero = registrations.get('conversation.hero.brand.mark');
  for (const [locale, help] of [['zh', '选择工作区或输入指令'], ['en', 'Choose a workspace or enter a command.']]) {
    const [, heading, helper] = renderHero({ t: key => dictionaries[locale][key] }).children;
    assert.equal(heading.props.role, 'heading');
    assert.equal(heading.children[0], 'Glory to mankind');
    assert.equal(helper.children[0], help);
  }
  const render = registrations.get('conversation.session.header.utilities');
  assert.equal(render({ sessionId: 'current', t }), null);
  const snapshot = new Map([
    ['other', { running: true, pendingInteraction: { kind: 'approval' } }],
  ]);
  const props = { sessionId: 'current', t, useSessionStatus: select => select(snapshot) };
  assert.equal(render(props).children[0], null);
  snapshot.set('current', { running: true });
  assert.equal(render(props).children[0], '执行中');
  snapshot.set('current', { running: true, pendingInteraction: { kind: 'approval' } });
  assert.equal(render(props).children[0], '等待审批');
  snapshot.set('current', { running: false, pendingInteraction: { kind: 'question' } });
  assert.equal(render(props).children[0], '等待回答');
  snapshot.set('current', { running: false, completionFailed: true });
  assert.equal(render(props).children[0], null);
  cleanups.reverse().forEach(cleanup => cleanup());
  assert.equal(registrations.size, 0);
  assert.equal(dictionaries, undefined);
});
