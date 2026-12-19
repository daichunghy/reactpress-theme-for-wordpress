const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')
const vm = require('node:vm')

const source = process.env.RP_THEME_TEST_SOURCE ||
  fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'theme.js'), 'utf8')

function fixture({ reduce = false, hover = false, focus = false, single = false } = {}) {
  const timers = new Map()
  let nextTimer = 0
  let replacements = 0
  function element(queries = {}) {
    const listeners = new Map()
    const attrs = new Map()
    const classes = new Set()
    return {
      addEventListener(type, listener) {
        if (!listeners.has(type)) listeners.set(type, [])
        listeners.get(type).push(listener)
      },
      dispatch(type, event = {}) {
        for (const listener of listeners.get(type) || []) listener(event)
      },
      setAttribute(name, value) { attrs.set(name, value) },
      getAttribute(name) { return attrs.get(name) },
      classList: {
        contains: (name) => classes.has(name),
        add: (name) => classes.add(name),
        remove: (name) => classes.delete(name),
        toggle: (name, force) => force ? classes.add(name) : classes.delete(name),
      },
      querySelector: (selector) => queries[selector] || null,
      querySelectorAll: (selector) => queries[selector] || [],
    }
  }

  const links = Array.from({length: single ? 1 : 3}, () => element())
  const slides = links.map((link) => element({'.rp-carousel__link': link}))
  const dots = links.map((_, i) => {
    const dot = element()
    dot.setAttribute('data-rp-carousel-dot', String(i))
    return dot
  })
  const prev = element()
  const next = element()
  const outside = element()
  const progressParent = {replaceChild() { replacements++ }}
  const newProgress = () => ({cloneNode: newProgress, parentNode: progressParent})
  const root = element({
    '.rp-carousel__slide': slides,
    '[data-rp-carousel-dot]': dots,
    '[data-rp-carousel-prev]': prev,
    '[data-rp-carousel-next]': next,
    '[data-rp-carousel-progress]': newProgress(),
  })
  root.matches = (selector) => selector === ':hover' && hover
  root.contains = (item) => [root, prev, next, ...links, ...slides, ...dots].includes(item)

  const media = element()
  media.matches = reduce
  const document = element({
    '[data-rp-carousel]': [root],
    '.rp-back-to-top': element(),
  })
  document.activeElement = focus ? links[0] : outside
  document.readyState = 'complete'
  document.documentElement = element()
  document.body = element()
  const window = {
    addEventListener() {},
    location: {href: 'https://fixture.invalid/', origin: 'https://fixture.invalid'},
    matchMedia: (query) => query === '(prefers-reduced-motion: reduce)' ? media : {matches: false},
    setInterval: (fn, delay) => {
      assert.equal(delay, 5000)
      timers.set(++nextTimer, fn)
      return nextTimer
    },
    clearInterval: (id) => timers.delete(id),
  }
  vm.runInNewContext(source, {window, document, URL}, {filename: 'assets/js/theme.js'})
  return {
    root, links, slides, dots, prev, next, outside,
    paused: () => root.classList.contains('is-paused'),
    active: () => slides.findIndex((slide) => slide.classList.contains('is-active')),
    timers: () => timers.size,
    progressResets: () => replacements,
    tick: () => Array.from(timers.values()).forEach((fn) => fn()),
    reduce: (value) => {
      media.matches = value
      media.dispatch('change', {matches: value})
    },
  }
}

test('normal autoplay and manual navigation preserve selected state and a single timer', () => {
  const f = fixture()
  assert.equal(f.timers(), 1)
  f.tick()
  assert.equal(f.active(), 1)
  f.prev.dispatch('click')
  assert.equal(f.active(), 0)
  f.dots[2].dispatch('click')
  assert.equal(f.active(), 2)
  assert.equal(f.slides[2].getAttribute('aria-hidden'), 'false')
  assert.equal(f.dots[2].getAttribute('aria-selected'), 'true')
  assert.equal(f.links[2].tabIndex, 0)
  assert.equal(f.links[1].tabIndex, -1)
  assert.equal(f.timers(), 1)
})

test('pointer exit cannot displace the keyboard-focused slide', () => {
  const f = fixture()
  f.root.dispatch('mouseenter')
  f.root.dispatch('focusin')
  f.root.dispatch('mouseleave')
  assert.equal(f.paused(), true)
  f.tick()
  assert.equal(f.active(), 0)
  assert.equal(f.links[0].tabIndex, 0)
  assert.equal(f.slides[0].getAttribute('aria-hidden'), 'false')
  f.root.dispatch('focusout', {relatedTarget: f.next})
  assert.equal(f.timers(), 0)
  const resets = f.progressResets()
  f.root.dispatch('focusout', {relatedTarget: f.outside})
  assert.equal(f.progressResets(), resets + 1)
  assert.equal(f.paused(), false)
  f.tick()
  assert.equal(f.active(), 1)
})

test('focus exit does not resume a still-hovered carousel', () => {
  const f = fixture()
  f.root.dispatch('mouseenter')
  f.root.dispatch('focusin')
  f.root.dispatch('focusout', {relatedTarget: f.outside})
  assert.equal(f.timers(), 0)
  assert.equal(f.paused(), true)
  f.root.dispatch('mouseleave')
  assert.equal(f.timers(), 1)
})

test('initial focus or hover prevents an unwanted autoplay start', () => {
  for (const state of [{focus: true}, {hover: true}]) {
    const f = fixture(state)
    assert.equal(f.timers(), 0)
    assert.equal(f.paused(), true)
  }
})

test('reduced motion blocks autoplay but leaves manual controls usable', () => {
  const f = fixture({reduce: true})
  assert.equal(f.timers(), 0)
  assert.equal(f.paused(), true)
  f.tick()
  assert.equal(f.active(), 0)
  f.next.dispatch('click')
  assert.equal(f.active(), 1)
  assert.equal(f.timers(), 0)
  f.dots[2].dispatch('click')
  assert.equal(f.active(), 2)
  assert.equal(f.timers(), 0)
})

test('media preference changes respect a remaining focus pause', () => {
  const f = fixture()
  f.reduce(true)
  assert.equal(f.timers(), 0)
  f.root.dispatch('focusin')
  f.reduce(false)
  assert.equal(f.timers(), 0)
  f.root.dispatch('focusout', {relatedTarget: f.outside})
  assert.equal(f.timers(), 1)
  assert.equal(f.paused(), false)
})

test('a single slide never installs an interval', () => {
  const f = fixture({single: true})
  assert.equal(f.timers(), 0)
})
