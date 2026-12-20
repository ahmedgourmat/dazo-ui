// @vitest-environment node
// Runs like a real server: no DOM, only the HTML React writes.
import { renderToStaticMarkup, renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Button, Checkbox, Container, Input, Text, ThemeProvider } from '../index'
import { isWeb } from '../hooks/platform'
import { getStyleElement, getStyleSheet } from './index'
import { DazoStyles } from './next'

/** Every class in the HTML, e.g. "dz-button". */
const classesIn = (html: string): string[] => [
  ...new Set([...html.matchAll(/class="([^"]*)"/g)].flatMap((match) => match[1].split(/\s+/)).filter(Boolean)),
]

/** The CSS of the <style> tags React put in the HTML: the web components' own sheets. */
const styleTagsIn = (html: string): string => [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((match) => match[1]).join('')

const page = (
  <ThemeProvider>
    <Container padding='md' gap='sm' backgroundColor='surface'>
      <Text variant='title'>Sign in</Text>
      <Input placeholder='Email' />
      <Checkbox label='Remember me' />
      <Button label='Continue' />
    </Container>
  </ThemeProvider>
)

// Web only: dazo-ui/server and dazo-ui/next are web subpaths, and iOS and
// Android have no CSS.
describe.runIf(isWeb)('server rendering (#77)', () => {
  it('has a rule for every class in the server-rendered HTML, so the page is styled before JavaScript loads', () => {
    const html = renderToString(page)
    const css = styleTagsIn(html)
    const classes = classesIn(html)

    expect(classes.length).toBeGreaterThan(5)
    const unstyled = classes.filter((name) => !css.includes(`.${name}`))
    expect(unstyled).toEqual([])
  })

  it('sends each style sheet once, however many components use it', () => {
    const html = renderToString(
      <ThemeProvider>
        <Button label='One' />
        <Button label='Two' />
      </ThemeProvider>,
    )

    // React writes the sheets of one precedence into one tag, named in data-href.
    const hrefs = [...html.matchAll(/data-href="([^"]*)"/g)].flatMap((match) => match[1].split(' '))
    expect(hrefs.filter((href) => href === 'dz-button')).toHaveLength(1)
    expect(styleTagsIn(html).split(':where(.dz-button){')).toHaveLength(2)
  })

  it('sends the theme variables with the HTML, light and dark, so nothing flashes', () => {
    const html = renderToString(
      <ThemeProvider>
        <span>hello</span>
      </ThemeProvider>,
    )
    const id = html.match(/data-dz-theme="([^"]+)"/)?.[1]
    expect(id).toBeTruthy()
    expect(html).toMatch(/<style[^>]*data-precedence="dazo"/)
    expect(html).toContain(`[data-dz-theme="${id}"]{`)
    expect(html).toContain('@media (prefers-color-scheme: dark)')
  })
})

// Up to 2.x these sent react-native-web's collected CSS. Since 3.0 they are
// kept so apps that call them still compile, and they add nothing.
describe.runIf(isWeb)('deprecated helpers', () => {
  it('getStyleSheet returns an empty sheet, and getStyleElement renders nothing', () => {
    renderToString(page)

    expect(getStyleSheet().textContent).toBe('')
    expect(renderToStaticMarkup(getStyleElement({ nonce: 'r4nd0m' }))).toBe('')
  })

  it('DazoStyles renders nothing', () => {
    expect(renderToStaticMarkup(<DazoStyles nonce='r4nd0m' />)).toBe('')
  })
})
