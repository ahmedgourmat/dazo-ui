/** Where the element starts (and ends when it leaves): its resting state is opacity 1, no offset, scale 1. */
export type MotionFrom = {
  opacity?: number
  scale?: number
  /** Pixels on iOS and Android; pixels or a percentage of the element ('100%') on the web. */
  translateX?: number | string
  translateY?: number | string
}
