import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Button, Skeleton } from '../../index'
import { lightTheme } from '../../styles/theme'
import { accessibilityProblems, hexToRgb, renderWithTheme } from '../../test/utils'
import { Alert } from './index'

const { colors } = lightTheme

describe('Alert', () => {
  it('shows its title and description on the muted surface', () => {
    renderWithTheme(<Alert testID='alert' title='Your trial ends in 3 days' description='Add a payment method.' />)

    expect(screen.getByText('Your trial ends in 3 days')).toBeTruthy()
    expect(screen.getByText('Add a payment method.')).toBeTruthy()
    expect(getComputedStyle(screen.getByTestId('alert')).backgroundColor).toBe(hexToRgb(colors.surfaceMuted))
  })

  it('is a status message, and an alert (interrupting) for danger', () => {
    renderWithTheme(
      <>
        <Alert title='Saved as draft' tone='info' />
        <Alert title='Payment failed' tone='danger' />
      </>,
    )

    expect(screen.getByRole('status').textContent).toContain('Saved as draft')
    expect(screen.getByRole('alert').textContent).toContain('Payment failed')
  })

  it('shows the tone as an accent bar and an icon; the text stays in the foreground colors', () => {
    renderWithTheme(<Alert testID='alert' title='Payment failed' description='Card declined' tone='danger' />)
    const [accent, icon] = Array.from(screen.getByTestId('alert').children) as HTMLElement[]

    expect(getComputedStyle(accent).backgroundColor).toBe(hexToRgb(colors.danger))
    expect(icon.getAttribute('aria-hidden')).toBe('true')
    expect(getComputedStyle(screen.getByText('Payment failed')).color).toBe(hexToRgb(colors.foreground))
    expect(getComputedStyle(screen.getByText('Card declined')).color).toBe(hexToRgb(colors.foregroundMuted))
  })

  it('every tone has a different glyph', () => {
    const tones = ['success', 'warning', 'danger', 'info'] as const
    renderWithTheme(
      <>
        {tones.map((tone) => (
          <Alert key={tone} testID={tone} title={tone} tone={tone} />
        ))}
      </>,
    )
    const glyph = (tone: string) => (screen.getByTestId(tone).children[1] as HTMLElement).textContent
    // Warning and danger share "!" but warning is drawn as a diamond, danger as a circle.
    expect(tones.map(glyph)).toEqual(['✓', '!', '!', 'i'])
  })

  it('shows an action and a labelled dismiss button', () => {
    const onDismiss = vi.fn()
    renderWithTheme(<Alert title='Trial ending' action={<Button label='Add card' size='sm' />} onDismiss={onDismiss} />)

    expect(screen.getByRole('button', { name: 'Add card' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }))
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('takes a custom icon, or none', () => {
    renderWithTheme(
      <>
        <Alert testID='custom' title='Custom' icon={<span>★</span>} />
        <Alert testID='none' title='None' icon={null} />
      </>,
    )

    expect(screen.getByText('★')).toBeTruthy()
    // Accent bar and text only.
    expect(screen.getByTestId('none').children).toHaveLength(2)
  })

  it('draws a placeholder inside a Skeleton', () => {
    renderWithTheme(
      <Skeleton>
        <Alert title='Loading message' tone='danger' />
      </Skeleton>,
    )

    expect(screen.queryByRole('alert')).toBeNull()
    expect(getComputedStyle(screen.getByText('Loading message')).color).toBe('rgba(0, 0, 0, 0)')
  })

  it('passes the accessibility checks in every tone', async () => {
    renderWithTheme(
      <>
        {(['neutral', 'info', 'success', 'warning', 'danger'] as const).map((tone) => (
          <Alert key={tone} title={`${tone} title`} description='Details' tone={tone} onDismiss={() => {}} />
        ))}
      </>,
    )

    expect(await accessibilityProblems()).toEqual([])
  })
})
