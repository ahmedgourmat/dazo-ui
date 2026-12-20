'use client'

import { createContext, useId, useMemo, type Context } from 'react'
import { useControllableState } from '../../hooks/controllable'
import type { AccordionProps } from './accordion.type'

export type AccordionState = {
  isOpen: (value: string) => boolean
  /** An open item that can't close (single, not collapsible). */
  isLocked: (value: string) => boolean
  toggle: (value: string) => void
  headingLevel: number
  idOf: (value: string, part: 'header' | 'region') => string
}

export const AccordionContext: Context<AccordionState | null> = createContext<AccordionState | null>(null)

const idPart = (value: string) => value.replace(/[^\w-]/g, '_')
const NONE: string[] = []

/** The open items and how they change, shared by both platforms' Accordion. */
export const useAccordionState = (props: AccordionProps): AccordionState => {
  const { headingLevel = 3 } = props
  const baseId = useId()
  const multiple = props.type === 'multiple'

  // Both shapes keep their own state, so the hooks run in the same order whatever `type` is.
  const [single, setSingle] = useControllableState<string | null>(
    multiple ? undefined : props.value,
    multiple ? null : (props.defaultValue ?? null),
  )
  const [many, setMany] = useControllableState<string[]>(
    multiple ? props.value : undefined,
    multiple ? (props.defaultValue ?? NONE) : NONE,
  )
  const open = useMemo(() => (multiple ? many : single === null ? NONE : [single]), [multiple, many, single])
  const collapsible = multiple || Boolean((props as { collapsible?: boolean }).collapsible)
  const onChange = props.onChange as ((value: string | null | string[]) => void) | undefined

  const context = useMemo<AccordionState>(
    () => ({
      isOpen: (value) => open.includes(value),
      isLocked: (value) => !collapsible && open.includes(value),
      toggle: (value) => {
        if (multiple) {
          const next = open.includes(value) ? open.filter((item) => item !== value) : [...open, value]
          setMany(next)
          onChange?.(next)
          return
        }
        if (open.includes(value)) {
          if (!collapsible) return
          setSingle(null)
          onChange?.(null)
          return
        }
        setSingle(value)
        onChange?.(value)
      },
      headingLevel,
      idOf: (value, part) => `${baseId}-${part}-${idPart(value)}`,
    }),
    [open, collapsible, multiple, setMany, setSingle, onChange, headingLevel, baseId],
  )
  return context

}
