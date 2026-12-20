import type { JSX } from 'react'

/**
 * Server rendering for the web.
 *
 * Up to 2.x, dazo-ui's web components were styled by react-native-web, which
 * only collects its CSS on the server; these helpers sent it with the HTML.
 * Since 3.0 every web component sends its own style sheet with React 19's
 * `<style href precedence>`, which React puts in the page's <head> while
 * rendering on the server and streaming. There is nothing left to collect:
 * the helpers stay so existing apps keep compiling, and add nothing.
 */

/** @deprecated Nothing is collected since 3.0: the CSS is always empty. */
export interface StyleSheetContent {
  /** The tag's id. */
  id: string
  /** Always empty since 3.0. */
  textContent: string
}

/** @deprecated Kept for getStyleElement's signature. */
export interface StyleElementProps {
  /** Your Content-Security-Policy nonce, if the page has one. */
  nonce?: string
}

/**
 * @deprecated Since 3.0 the components send their CSS themselves; this
 * returns an empty sheet. Remove the call.
 */
export const getStyleSheet = (): StyleSheetContent => ({ id: 'dazo-ui-stylesheet', textContent: '' })

/**
 * @deprecated Since 3.0 the components send their CSS themselves; this
 * renders nothing. Remove it from your document.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- the same signature as before 3.0
export const getStyleElement = (props: StyleElementProps = {}): JSX.Element => <></>
