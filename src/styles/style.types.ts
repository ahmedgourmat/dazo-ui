// Style and ref types for the public props, the same on iOS, Android and the web.
// They list only what works on every platform, so the web .d.ts files never
// need React Native's types. Each one is a subset of React Native's own type,
// so the native components pass it on without a cast.

/** A length in density-independent pixels (CSS px on the web), a percentage, or 'auto'. */
export type DazoDimension = number | 'auto' | `${number}%`

type DazoTransformItem =
  | { translateX: number | `${number}%` }
  | { translateY: number | `${number}%` }
  | { scale: number }
  | { scaleX: number }
  | { scaleY: number }
  | { rotate: string }
  | { rotateX: string }
  | { rotateY: string }
  | { rotateZ: string }
  | { skewX: string }
  | { skewY: string }

/** Transforms applied in order, each an object with one key: `[{ translateY: 4 }, { rotate: '45deg' }]`. */
export type DazoTransform = ReadonlyArray<DazoTransformItem>

/**
 * Shadows. The theme's levels use `boxShadow` on the web and the other keys on
 * iOS (shadow*) and Android (elevation); each platform ignores the rest.
 */
export interface DazoShadowStyle {
  boxShadow?: string
  shadowColor?: string
  shadowOpacity?: number
  shadowRadius?: number
  shadowOffset?: { width: number; height: number }
  /** Android only. */
  elevation?: number
}

/** Style of a box (View on iOS and Android, a div on the web). */
export interface DazoViewStyle extends DazoShadowStyle {
  display?: 'none' | 'flex'
  flex?: number
  flexDirection?: 'row' | 'column' | 'row-reverse' | 'column-reverse'
  flexWrap?: 'wrap' | 'nowrap' | 'wrap-reverse'
  flexGrow?: number
  flexShrink?: number
  flexBasis?: DazoDimension
  alignItems?: 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline'
  alignSelf?: 'auto' | 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline'
  alignContent?: 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'space-between' | 'space-around'
  justifyContent?: 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around' | 'space-evenly'
  gap?: number
  rowGap?: number
  columnGap?: number

  margin?: DazoDimension
  marginTop?: DazoDimension
  marginRight?: DazoDimension
  marginBottom?: DazoDimension
  marginLeft?: DazoDimension
  marginHorizontal?: DazoDimension
  marginVertical?: DazoDimension
  padding?: DazoDimension
  paddingTop?: DazoDimension
  paddingRight?: DazoDimension
  paddingBottom?: DazoDimension
  paddingLeft?: DazoDimension
  paddingHorizontal?: DazoDimension
  paddingVertical?: DazoDimension

  width?: DazoDimension
  height?: DazoDimension
  minWidth?: DazoDimension
  maxWidth?: DazoDimension
  minHeight?: DazoDimension
  maxHeight?: DazoDimension
  aspectRatio?: number

  position?: 'absolute' | 'relative'
  top?: DazoDimension
  right?: DazoDimension
  bottom?: DazoDimension
  left?: DazoDimension
  zIndex?: number

  backgroundColor?: string
  opacity?: number
  overflow?: 'visible' | 'hidden' | 'scroll'

  borderWidth?: number
  borderTopWidth?: number
  borderRightWidth?: number
  borderBottomWidth?: number
  borderLeftWidth?: number
  borderColor?: string
  borderTopColor?: string
  borderRightColor?: string
  borderBottomColor?: string
  borderLeftColor?: string
  borderStyle?: 'solid' | 'dotted' | 'dashed'
  borderRadius?: number
  borderTopLeftRadius?: number
  borderTopRightRadius?: number
  borderBottomLeftRadius?: number
  borderBottomRightRadius?: number

  transform?: DazoTransform
}

/** A font weight: the names CSS and React Native both know, or 100 to 900. */
export type DazoFontWeight =
  | 'normal' | 'bold'
  | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900'
  | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900

/** Style of text (Text on iOS and Android, a span or p on the web). */
export interface DazoTextStyle extends DazoViewStyle {
  color?: string
  fontFamily?: string
  fontSize?: number
  fontStyle?: 'normal' | 'italic'
  fontWeight?: DazoFontWeight
  letterSpacing?: number
  /** In pixels, not a multiple of the font size. */
  lineHeight?: number
  textAlign?: 'auto' | 'left' | 'right' | 'center' | 'justify'
  textDecorationLine?: 'none' | 'underline' | 'line-through' | 'underline line-through'
  textTransform?: 'none' | 'capitalize' | 'uppercase' | 'lowercase'
}

type Falsy = false | null | undefined

/** A list of styles that can hold more lists. */
export type DazoStyleArray<T> = Array<T | Falsy | ReadonlyArray<T | Falsy> | DazoStyleArray<T>>

/**
 * A style, or a list of styles (nested lists and false/null/undefined allowed),
 * later ones winning. Shaped like React Native's StyleProp so it passes to it as is.
 */
export type DazoStyleProp<T> = T | Falsy | DazoStyleArray<T>

/**
 * What a component's `ref` points to: on iOS and Android the native view, on
 * the web the DOM element. Both have more methods; these are the ones every
 * platform has.
 */
export interface HostHandle {
  focus(): void
  blur(): void
}

/** What a scrollable component's `ref` points to: the scroll view. */
export interface ScrollHandle {
  scrollTo(options: { x?: number; y?: number; animated?: boolean }): void
  scrollToEnd(options?: { animated?: boolean }): void
}

