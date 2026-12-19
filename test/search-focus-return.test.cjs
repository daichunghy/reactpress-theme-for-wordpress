const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')
const vm = require('node:vm')

const source = process.env.RP_THEME_TEST_SOURCE ||
  fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'theme.js'), 'utf8')

function fixture({wide = false} = {}) {
  let active
  let moved
  let document
  const frames = []
  const timeouts = []
  function element(visible = () => true) {
    const classes = new Set()
    const attributes = new Map()
    const listeners = new Map()
    return {
      classList: {
        add: (key) => classes.add(key),
        remove: (key) => classes.delete(key),
        contains: (key) => classes.has(key),
        toggle: (key, force = !classes.has(key)) => {
          if (force) classes.add(key)
          else classes.delete(key)
          return force
        },
      },
      style: {setProperty() {}},
      setAttribute: (key, value) => attributes.set(key, value),
      getAttribute: (key) => attributes.get(key),
      addEventListener(type, fn) {
        if (!listeners.has(type)) listeners.set(type, [])
        listeners.get(type).push(fn)
      },
      dispatch(type, props = {}) {
        for (const fn of listeners.get(type) || []) fn({preventDefault() {}, ...props})
      },
      focus() { if (visible()) active = this },
      getClientRects() { return visible() ? [true] : [] },
    }
  }
  const header = element()
  const desktopActions = element()
  const drawer = element()
  const tools = element()
  tools.parentElement = desktopActions
  for (const target of [drawer, desktopActions]) {
    target.appendChild = (child) => { child.parentElement = target }
  }
  const toggle = element(() => !moved.matches)
  const search = element(() => tools.parentElement !== drawer || header.classList.contains('is-menu-open'))
  const modal = element()
  modal.hidden = true
  const input = element(() => !modal.hidden)
  input.select = () => {}
  const close = element(() => !modal.hidden)
  modal.querySelector = (query) => query === '[data-rp-search-input]' ? input : null
  modal.querySelectorAll = (query) => query === '[data-rp-search-close]' ? [close] : [input,close]
  modal.contains = (node) => node === modal || node === input || node === close
  const body = element()
  const footerButton = element()
  const outside = element()
  active = body
  document = element()
  document.readyState = 'complete'
  document.body = body
  document.documentElement = element()
  Object.defineProperty(document,'activeElement',{get:()=>active})
  document.querySelector = (query) => ({
    '.rp-header': header,
    '.rp-header-bar': header,
    '.rp-header-tools': tools,
    '.rp-header-actions': desktopActions,
    '.rp-mobile-drawer': drawer,
    '[data-rp-menu-toggle]': toggle,
    '[data-rp-search-modal]': modal,
    '[data-rp-search-modal].is-open': modal.classList.contains('is-open') ? modal : null,
    '.rp-back-to-top': footerButton,
  }[query] || null)
  document.querySelectorAll = (query) => query === '[data-rp-search-open]' ? [search] : []

  moved = element()
  moved.matches = wide
  const window = {
    location: {href:'https://fixture.invalid/',origin:'https://fixture.invalid'},
    matchMedia: () => moved,
    addEventListener() {},
    requestAnimationFrame(fn) { frames.push(fn) },
    setTimeout(fn) { timeouts.push(fn) },
  }
  vm.runInNewContext(source, {document, window, URL}, {filename: 'assets/js/theme.js'})
  return {
    body, outside, toggle, modal, search, close, input, document,
    open({focus = true} = {}) {
      if (!moved.matches && !header.classList.contains('is-menu-open')) toggle.dispatch('click')
      if (focus) search.focus()
      search.dispatch('click')
      for (const fn of frames.splice(0)) fn()
      assert.equal(document.activeElement, input)
    },
    escape() { document.dispatch('keydown',{key:'Escape'}) },
    resize(wideViewport) { moved.matches = wideViewport; moved.dispatch('change') },
    settled() {
      for (const fn of timeouts.splice(0)) fn()
      if (modal.hidden && modal.contains(active)) active = body
    },
    isDrawerOpen: () => header.classList.contains('is-menu-open'),
  }
}

test('mobile Escape restores the visible menu toggle, not its hidden Search button', () => {
  const f = fixture()
  f.open()
  assert.equal(f.isDrawerOpen(), false)
  assert.equal(f.toggle.getAttribute('aria-expanded'), 'false')
  f.escape()
  f.settled()
  assert.equal(f.document.activeElement, f.toggle)
  assert.equal(f.modal.hidden, true)
  assert.equal(f.body.style.overflow, '')
})

test('the close button uses the same mobile focus fallback', () => {
  const f = fixture()
  f.open()
  f.close.focus()
  f.close.dispatch('click')
  f.settled()
  assert.equal(f.document.activeElement, f.toggle)
})

test('desktop Escape still restores Search', () => {
  const f = fixture({wide:true})
  f.open()
  f.escape()
  f.settled()
  assert.equal(f.document.activeElement, f.search)
})

test('return prefers the new visible desktop opener after a breakpoint change', () => {
  const f = fixture()
  f.open()
  f.resize(true)
  f.escape()
  f.settled()
  assert.equal(f.document.activeElement, f.search)
})

test('mouse activation restores Search even when the platform never focused the button', () => {
  const f = fixture({wide:true})
  f.outside.focus()
  f.open({focus:false})
  f.escape()
  f.settled()
  assert.equal(f.document.activeElement, f.search)
})

test('closing an already closed dialog does not move focus', () => {
  const f = fixture()
  f.outside.focus()
  f.escape()
  f.settled()
  assert.equal(f.document.activeElement, f.outside)
})
