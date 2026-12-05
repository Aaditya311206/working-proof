import { useEffect } from 'react'

export function useMotion() {
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    let stop: (() => void) | undefined
    let loading = false
    let disposed = false

    // GSAP can wrap the prerendered elements once React has committed them.
    function syncMotion() {
      if (preference.matches) {
        stop?.()
        stop = undefined
        return
      }
      if (stop || loading) return
      loading = true
      void import('./motion').then(({ startMotion }) => {
        if (!disposed && !preference.matches) stop = startMotion()
      }).catch(error => {
        if (!disposed) console.error('Could not start portfolio motion', error)
      }).finally(() => { loading = false })
    }

    preference.addEventListener('change', syncMotion)
    syncMotion()
    return () => {
      disposed = true
      preference.removeEventListener('change', syncMotion)
      stop?.()
    }
  }, [])
}
