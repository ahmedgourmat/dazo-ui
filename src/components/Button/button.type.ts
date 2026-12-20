import type { ReactNode, Ref } from "react";
import type { CommonProps } from '../../styles/commonStyling.type'
import type { DazoStyleProp, DazoTextStyle, DazoViewStyle, HostHandle } from '../../styles/style.types'

export interface ButtonProps extends Omit<CommonProps, 'children' | 'scrollable' | 'style'> {
    /** The Pressable (a <button> element on web). Use it to focus() the button. */
    ref?: Ref<HostHandle>
    /** Finds the component in end-to-end tests (Detox, Maestro, Playwright). Set on the same element as `ref`; on the web it becomes `data-testid`. */
    testID?: string
    label: string;
    leftIcon?: ReactNode;
    rightIcon?: ReactNode;
    icon?: ReactNode;
    onPress?: () => void;
    /** Called on a long press (iOS, Android); Tooltip uses it to show on touch screens. */
    onLongPress?: () => void;
    /** For buttons that open something (Menu, Popover): whether it is open. */
    'aria-expanded'?: boolean;
    /** For buttons that open something: what kind ('menu', 'dialog', 'listbox'). */
    'aria-haspopup'?: 'menu' | 'dialog' | 'listbox' | 'true' | boolean;
    /** For buttons that open something: the id of what they open. */
    'aria-controls'?: string;
    /** Web: the id of an element that describes the button (a Tooltip sets it). */
    'aria-describedby'?: string;
    /** iOS and Android: read after the label, like a tooltip (a Tooltip sets it). */
    accessibilityHint?: string;
    disabled?: boolean;
    loading?: boolean;
    /** solid: primary action. secondary: muted surface. outline: bordered. ghost: no surface until hovered. */
    variant?: 'solid' | 'secondary' | 'outline' | 'ghost';
    /** Height 32 / 40 / 48 / 56. Default md. */
    size?: 'sm' | 'md' | 'lg' | 'xl';
    fullWidth?: boolean;
    style?: DazoStyleProp<DazoViewStyle>;
    labelStyle?: DazoStyleProp<DazoTextStyle>;
}