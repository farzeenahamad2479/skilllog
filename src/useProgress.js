import { useEffect, useState } from 'react'
import { loadProgress, localDateKey, saveProgress } from './progressStorage.js'

export default function useProgress(taskIds) {
  const [progress, setProgress] = useState(() => loadProgress(taskIds))

  useEffect(() => {
    saveProgress(progress)
  }, [progress])

  useEffect(() => {
    let timer

    function checkDay() {
      const now = new Date()
      const day = localDateKey(now)
      setProgress(previous => previous.day === day
        ? previous
        : { ...previous, day, completed: [] })

      // Build the next midnight in local time, including daylight-saving changes.
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      window.clearTimeout(timer)
      timer = window.setTimeout(checkDay, midnight.getTime() - now.getTime())
    }

    checkDay()
    window.addEventListener('focus', checkDay)
    document.addEventListener('visibilitychange', checkDay)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('focus', checkDay)
      document.removeEventListener('visibilitychange', checkDay)
    }
  }, [])

  return [progress, setProgress]
}