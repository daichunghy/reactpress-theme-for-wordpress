import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

const script = readFileSync(new URL('../assets/js/theme.js', import.meta.url), 'utf8')

function createClassList(initial = []) {
  const values = new Set(initial)
  return {
    add(value) {
      values.add(value)
    },
    contains(value) {
      return values.has(value)
    },
    remove(value) {
      values.delete(value)
    },
    toggle(value, force) {
      const enabled = force === undefined ? !values.has(value) : Boolean(force)
      if (enabled) values.add(value)
      else values.delete(value)
      return enabled
    },
  }
}

function startTheme(storedTheme) {
  const attrs = {}
  const listeners = {}
  const themeButton = {
    attributes: attrs,
    addEventListener(name, callback) {
      listeners[name] = callback
    },
    setAttribute(name, value) {
      attrs[name] = value
    },
  }
  const rootClassList = createClassList()
  const bodyClassList = createClassList()
  const documentListeners = {}
  const body = {
    appendChild() {},
    classList: bodyClassList,
    style: {},
  }
  const document = {
    addEventListener(name, callback) {
      documentListeners[name] = callback
    },
    body,
    createElement() {
      return {
        addEventListener() {},
        classList: createClassList(),
        setAttribute() {},
      }
    },
    documentElement: {
      classList: rootClassList,
      style: { setProperty() {} },
    },
    querySelector() {
      return null
    },
    querySelectorAll(selector) {
      return selector === '[data-rp-theme-toggle]' ? [themeButton] : []
    },
    readyState: 'loading',
  }
  let persistedTheme = storedTheme
  const window = {
    addEventListener() {},
    location: { href: 'https://example.test/', origin: 'https://example.test' },
    localStorage: {
      getItem() {
        return persistedTheme
      },
      setItem(_key, value) {
        persistedTheme = value
      },
    },
    matchMedia() {
      return { addEventListener() {} }
    },
    reactpressBlog: {
      infinite: false,
      i18n: {
        themeDark: 'Ativar tema escuro',
        themeLight: 'Ativar tema claro',
      },
    },
    scrollY: 0,
    scrollTo() {},
  }

  runInNewContext(script, { URL, document, window })
  documentListeners.DOMContentLoaded()
  return { attrs, listeners, rootClassList, persistedTheme: () => persistedTheme }
}

test('stored dark mode announces the light action and pressed state', () => {
  const state = startTheme('dark')
  assert.equal(state.attrs['aria-pressed'], 'true')
  assert.equal(state.attrs['aria-label'], 'Ativar tema claro')
  state.listeners.click()
  assert.equal(state.attrs['aria-pressed'], 'false')
  assert.equal(state.attrs['aria-label'], 'Ativar tema escuro')
  assert.equal(state.persistedTheme(), 'light')
})

test('stored light mode announces the dark action and unpressed state', () => {
  const state = startTheme('light')
  assert.equal(state.attrs['aria-pressed'], 'false')
  assert.equal(state.attrs['aria-label'], 'Ativar tema escuro')
  state.listeners.click()
  assert.equal(state.attrs['aria-pressed'], 'true')
  assert.equal(state.attrs['aria-label'], 'Ativar tema claro')
  assert.equal(state.persistedTheme(), 'dark')
})

test('no stored preference starts in light mode and exposes the dark action', () => {
  const state = startTheme(null)
  assert.equal(state.attrs['aria-pressed'], 'false')
  assert.equal(state.attrs['aria-label'], 'Ativar tema escuro')
})
