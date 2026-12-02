import { useCallback, useEffect, useRef, useState } from 'react'
import { clearPending, fetchWorkspace, makeOperation, readPending, savePending, sendOperation } from './cloudStorage.js'
import { localDateKey } from './progressStorage.js'

export default function useCloudWorkspace(accountId) {
  const [workspace, setWorkspace] = useState(null)
  const [pending, setPending] = useState(() => readPending(accountId))
  const [busy, setBusy] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [day, setDay] = useState(localDateKey)
  const [stored, setStored] = useState(true)
  const request = useRef(null)
  const writing = useRef(false)
  const active = useRef(false)

  const refresh = useCallback(async () => {
    if (!active.current || writing.current) return
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    try {
      const next = await fetchWorkspace(accountId, controller.signal)
      if (!controller.signal.aborted) {
        setWorkspace(next)
        setLoadError('')
      }
    } catch (failure) {
      if (!controller.signal.aborted) setLoadError(failure.message)
    }
  }, [accountId])

  useEffect(() => {
    active.current = true
    let timer
    function onReturn() {
      const now = new Date()
      setDay(localDateKey(now))
      void refresh()
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      window.clearTimeout(timer)
      timer = window.setTimeout(onReturn, midnight.getTime() - now.getTime())
    }

    function onVisible() {
      if (!document.hidden) onReturn()
    }

    onReturn()
    window.addEventListener('focus', onReturn)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      active.current = false
      request.current?.abort()
      window.clearTimeout(timer)
      window.removeEventListener('focus', onReturn)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [refresh])

  useEffect(() => {
    if (!pending || stored) return
    function warn(event) {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [pending, stored])

  async function submit(operation) {
    if (!operation || writing.current) return
    writing.current = true
    request.current?.abort()
    setPending(operation)
    setStored(savePending(accountId, operation))
    setBusy(true)
    setSaveError('')
    let saved = false
    try {
      const result = await sendOperation(accountId, operation)
      if (result === 'saved') {
        saved = true
        clearPending(accountId, operation)
        if (active.current) {
          setPending(readPending(accountId))
          setStored(true)
          setWorkspace(null)
        }
      } else if (active.current) {
        setSaveError(result === 'conflict'
          ? 'Another device saved changes first. Your pending change was kept. Review it before discarding, then re-enter it with the latest data.'
          : 'Import is available only before the account has cloud data or save history. Your browser data is still intact.')
      }
    } catch (failure) {
      if (active.current) setSaveError(failure.message)
    } finally {
      writing.current = false
      if (active.current) {
        setBusy(false)
        if (saved) void refresh()
      }
    }
  }

  function update(updateProgress) {
    if (!workspace || pending || writing.current) return
    const today = localDateKey()
    const before = workspace.progress
    // Compare only the current day's checkmarks, even if midnight just passed.
    const current = before.day === today ? before : { ...before, day: today, completed: [] }
    const next = updateProgress(current)
    if (current !== next) void submit(makeOperation(current, next, workspace.revision))
  }

  function importProgress(progress) {
    if (!workspace || pending || writing.current) return
    void submit(makeOperation(null, progress, workspace.revision, true))
  }

  function discardPending() {
    if (!pending || writing.current || !window.confirm('Discard this pending cloud change?')) return
    clearPending(accountId, pending)
    const nextPending = readPending(accountId)
    setPending(nextPending?.id === pending.id ? null : nextPending)
    setStored(true)
    setSaveError('')
    void refresh()
  }

  const progress = workspace?.progress
  return {
    progress: progress?.day === day || !progress ? progress : { ...progress, day, completed: [] },
    canImport: workspace?.revision === 0 && progress
      && [progress.skills, progress.tasks, progress.knowledge, progress.references].every(list => !list.length),
    pending, stored, busy, error: saveError || loadError, refresh, update, importProgress, discardPending,
    retry: () => submit(pending),
  }
}