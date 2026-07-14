import { useRef, useEffect, useCallback, type RefObject } from 'react'

const SCROLL_THRESHOLD = 100

export function useAutoScroll(
  containerRef: RefObject<HTMLDivElement | null>,
  deps: unknown[],
) {
  const isNearBottomRef = useRef(true)

  const checkNearBottom = useCallback(() => {
    const el = containerRef.current
    if (!el) return
    isNearBottomRef.current =
      el.scrollHeight - el.scrollTop - el.clientHeight < SCROLL_THRESHOLD
  }, [containerRef])

  useEffect(() => {
    checkNearBottom()
    window.addEventListener('resize', checkNearBottom)
    return () => window.removeEventListener('resize', checkNearBottom)
  }, [checkNearBottom])

  useEffect(() => {
    if (isNearBottomRef.current) {
      const el = containerRef.current
      if (el) {
        el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { checkNearBottom, isNearBottomRef }
}
