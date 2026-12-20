export type SliderDragHandlers = {
  /** A press or drag started at `fraction` of the track (0: the start or bottom, 1: the end or top). */
  onStart: (fraction: number) => void
  onMove: (fraction: number) => void
  /** The finger or pointer was lifted. */
  onEnd: () => void
}
export type SliderDragOptions = {
  vertical: boolean
  /** Space at each end of the touch area before the track begins (the thumb's radius). */
  inset: number
  enabled: boolean
}
