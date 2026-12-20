'use client'

import type { StyleElementProps } from './index'

/** @deprecated Kept for DazoStyles' signature. */
export type DazoStylesProps = StyleElementProps

/**
 * @deprecated Since 3.0 dazo-ui's web components send their CSS with the
 * server-rendered HTML themselves (React 19 `<style precedence>`), in the App
 * Router too. This renders nothing; remove it from your root layout.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- the same signature as before 3.0
export const DazoStyles = (props: DazoStylesProps): null => null
