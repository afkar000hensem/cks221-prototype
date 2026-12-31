import { useEffect, useState } from 'react'
import { useLanguage } from './child/lang.jsx'

// Counts down until the server accepts logins again. This is only the display:
// the server enforces the limit itself
export function useLockout() {
  const [until, setUntil] = useState(() => Number(sessionStorage.getItem('lockedUntil')) || 0)
  const [now, setNow] = useState(() => Date.now())
  const { t } = useLanguage()
  const seconds = Math.max(0, Math.ceil((until - now) / 1000))

  useEffect(() => {
    if (until <= Date.now()) return
    const timer = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(timer)
  }, [until])

  // Call with a response that has status 429
  function lock(res) {
    const wait = Number(res.headers.get('Retry-After')) || 15 * 60
    const end = Date.now() + wait * 1000
    sessionStorage.setItem('lockedUntil', end)
    setNow(Date.now())
    setUntil(end)
  }

  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
  const text = t.speech === 'ms-MY'
    ? `Terlalu banyak cubaan. Cuba lagi dalam ${time} minit.`
    : `Too many attempts. Try again in ${time} minutes.`

  return { locked: seconds > 0, text, lock }
}