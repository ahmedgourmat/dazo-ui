import { useContext, type JSX, type Ref } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { splitCommonProps, useCommonStyles } from '../../hooks/common.hooks'
import { isFocusVisible, useFocusVisibleTracking } from '../../hooks/focusVisible'
import { useReducedMotion } from '../../hooks/motion'
import { Collapse } from '../../primitives/collapse'
import { useTheme } from '../../providers'
import { DISABLED_OPACITY, focusRing, type InteractionState } from '../../styles/interaction'
import { AccordionContext, useAccordionState } from './accordion.logic'
import type { AccordionItemProps, AccordionProps } from './accordion.type'

const AccordionRoot = (props: AccordionProps): JSX.Element => {
  const { ref, testID, children, style } = props
  const commonStyles = useCommonStyles(splitCommonProps(props)[0])
  const context = useAccordionState(props)

  return (
    <AccordionContext.Provider value={context}>
      <View ref={ref as Ref<View>} testID={testID} style={[commonStyles, style]}>
        {children}
      </View>
    </AccordionContext.Provider>
  )
}

/** One section: a header that opens and closes its content. */
export const AccordionItem = ({ testID, value, title, description, icon, disabled = false, children, style }: AccordionItemProps): JSX.Element => {
  const theme = useTheme()
  const { colors, space } = theme
  const accordion = useContext(AccordionContext)
  if (!accordion) throw new Error('dazo-ui: <Accordion.Item> must be inside an <Accordion>.')
  const reduceMotion = useReducedMotion()
  useFocusVisibleTracking()

  const open = accordion.isOpen(value)
  const locked = accordion.isLocked(value)
  const headerId = accordion.idOf(value, 'header')
  const regionId = accordion.idOf(value, 'region')
  const duration = reduceMotion ? 0 : theme.motion.duration.slow
  const toggle = () => {
    if (!disabled) accordion.toggle(value)
  }

  return (
    <View testID={testID} style={[{ borderBottomWidth: theme.borderWidth.thin, borderBottomColor: colors.border }, style]}>
      {/* React Native's types don't list aria-level; react-native-web passes it on. */}
      <View role='heading' {...({ 'aria-level': accordion.headingLevel } as object)}>
        <Pressable
          role='button'
          nativeID={headerId}
          aria-expanded={open}
          aria-disabled={disabled}
          disabled={disabled}
          {...({ 'aria-controls': regionId } as object)}
          onPress={toggle}
          style={({ hovered, focused }: InteractionState) => [
            styles.header,
            { minHeight: theme.controlHeight.lg, paddingVertical: space[3], gap: space[3] },
            disabled && { opacity: DISABLED_OPACITY },
            hovered && !disabled && !locked && { opacity: 0.8 },
            isFocusVisible(focused) && focusRing(theme),
          ]}
        >
          {icon ? <View aria-hidden>{icon}</View> : null}
          <View style={styles.titles}>
            <Text
              style={{
                color: colors.foreground,
                fontFamily: theme.fontFamily.medium,
                fontWeight: theme.fontWeight.medium,
                fontSize: theme.fontSize.base,
                lineHeight: theme.leading.base,
              }}
            >
              {title}
            </Text>
            {description ? (
              <Text style={{ color: colors.foregroundMuted, fontSize: theme.fontSize.sm, lineHeight: theme.leading.sm }}>
                {description}
              </Text>
            ) : null}
          </View>
          {/* Decoration: aria-expanded already says whether it is open. */}
          <View
            aria-hidden
            style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }}
          >
            <Text style={{ color: colors.foregroundMuted, fontSize: theme.fontSize.sm }}>{'▾'}</Text>
          </View>
        </Pressable>
      </View>
      <Collapse
        open={open}
        duration={duration}
        easing={theme.motion.easing.standard}
        nativeID={regionId}
        accessibility={{ role: 'region', 'aria-labelledby': headerId }}
      >
        <View style={{ paddingBottom: space[4] }}>{children}</View>
      </Collapse>
    </View>
  )
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  titles: {
    flex: 1,
  },
})

/**
 * Sections that open and close under their headers. `type="single"` (default)
 * keeps one open at a time; `type="multiple"` lets any number open. The height
 * animates (CSS on the web, Animated on iOS and Android) unless the user asks
 * for reduced motion; closed content is hidden from screen readers and Tab.
 *
 * ```tsx
 * <Accordion defaultValue='shipping' collapsible>
 *   <Accordion.Item value='shipping' title='Shipping'>…</Accordion.Item>
 *   <Accordion.Item value='returns' title='Returns'>…</Accordion.Item>
 * </Accordion>
 * ```
 */
export const Accordion: ((props: AccordionProps) => JSX.Element) & {
  Item: (props: AccordionItemProps) => JSX.Element
} = Object.assign(AccordionRoot, { Item: AccordionItem })
