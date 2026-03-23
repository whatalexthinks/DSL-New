export {}

declare global {
  interface Window {
    /** AlexBox iframe contentWindow — set by AboutCard for trusted cursor postMessages */
    __DSL_ALEXBOX_SOURCE?: Window | null
  }
}
