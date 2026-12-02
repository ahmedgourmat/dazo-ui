import type { RefObject } from 'react'
import type { TooltipTriggerHandlers } from './tooltip-trigger.web'

export type { TooltipTriggerHandlers }

/**
 * iOS and Android have no hover and no keyboard focus to show a tooltip on:
 * a long press shows it (see Tooltip), and screen readers read its text as
 * the trigger's hint.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- same signature as the web version
export const useTooltipTrigger = (trigger: RefObject<unknown>, handlers: TooltipTriggerHandlers, enabled: boolean): void => {}
