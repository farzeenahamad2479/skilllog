import { useState } from 'react'
import { loadProgress, localDateKey } from './progressStorage.js'
import { supabase } from './supabase.js'
import useCloudWorkspace from './useCloudWorkspace.js'

export default function CloudWorkspace({ user, renderWorkspace }) {
  const cloud = useCloudWorkspace(user.id)
  const [signingOut, setSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState('')
  const locked = cloud.busy || Boolean(cloud.pending)
  const legacy = cloud.canImport ? loadProgress(localDateKey(), true) : null

  async function signOut() {
    setSigningOut(true)
    setSignOutError('')
    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' })
      if (error) throw error
    } catch {
      setSignOutError('Could not sign out. Please try again.')
    } finally {
      setSigningOut(false)
    }
  }

  function importData() {
    const prompt = legacy
      ? `Import this browser’s SkillLog data into ${user.email}? This account can be initialized only once.`
      : 'Add the default task and reference lists to this empty account?'
    if (window.confirm(prompt)) {
      cloud.importProgress(legacy ?? loadProgress())
    }
  }

  return (
    <>
      <header className="account-bar">
        <span>{user.email}</span>
        <button className="secondary" type="button"
          disabled={signingOut || cloud.busy || !cloud.stored} onClick={signOut}>
          {signingOut ? 'Signing out…' : 'Sign out'}
        </button>
      </header>
      <div className="sync-status">
        {signOutError && <p role="alert">{signOutError}</p>}
        {cloud.error && <p role="alert">{cloud.error}</p>}
        {cloud.busy && <p role="status">Saving to Supabase…</p>}
        {!cloud.progress && !cloud.error && !cloud.busy && <p role="status">Loading your cloud workspace…</p>}
        {cloud.error && !cloud.pending && (
          <button className="secondary" type="button" onClick={cloud.refresh}>Retry loading</button>
        )}
        {cloud.pending && !cloud.busy && (
          <>
            <p role="status">{cloud.stored
              ? 'A cloud change is pending on this browser.'
              : 'Browser storage is unavailable. Keep this tab open until you save or recover the pending change.'}</p>
            <div className="record-actions">
              <button className="primary" type="button" onClick={cloud.retry}>Retry saving</button>
              <button className="secondary danger" type="button" onClick={cloud.discardPending}>Discard pending change</button>
            </div>
            <details>
              <summary>View pending data</summary>
              <pre>{JSON.stringify(cloud.pending.changes, null, 2)}</pre>
            </details>
          </>
        )}
        {cloud.canImport && !locked && (
          <button className="secondary" type="button" onClick={importData}>
            {legacy ? 'Import this browser’s data' : 'Add starter tasks and references'}
          </button>
        )}
      </div>
      {cloud.progress && (
        <fieldset className="cloud-workspace" disabled={locked || signingOut}>
          {renderWorkspace(cloud.progress, cloud.update)}
        </fieldset>
      )}
    </>
  )
}