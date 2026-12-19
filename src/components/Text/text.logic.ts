import { useMemo, type ReactNode } from 'react'
import type { TextProps } from './text.type'

type UseTextContentParams = Pick<TextProps, 'children' | 'lines' | 'letters'>

export type TextContent = {
    displayText: ReactNode
    numberOfLines: number | undefined
}

export const useTextContent = ({
    children,
    lines,
    letters,
}: UseTextContentParams): TextContent => {
    return useMemo(() => {
        const safeLines =
            typeof lines === 'number' && lines > 0
                ? Math.floor(lines)
                : undefined

        if (typeof children !== 'string') {
            return {
                displayText: children,
                numberOfLines: safeLines,
            }
        }

        const safeLetters =
            typeof letters === 'number' && letters > 0
                ? Math.floor(letters)
                : undefined

        const displayText =
            safeLetters !== undefined && children.length > safeLetters
                ? `${children.slice(0, safeLetters)}...`
                : children

        // `lines` is a maximum: the text wraps where the width needs it, and
        // anything past the last allowed line is cut with an ellipsis.
        return {
            displayText,
            numberOfLines: safeLines,
        }
    }, [children, lines, letters])
}
