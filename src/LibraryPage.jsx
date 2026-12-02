import { useState } from 'react'
import { isWebUrl, learningStatuses } from './libraryData.js'

function EntryForm({ entry, isReference, onSave, onCancel }) {
  const [error, setError] = useState('')

  function submit(event) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    for (const field of Object.keys(fields)) fields[field] = fields[field].trim()

    if (!fields.title || !fields.category || !(isReference ? fields.command : fields.description)) {
      setError('Fill in all required fields with text.')
      return
    }
    if (fields.url && !isWebUrl(fields.url)) {
      setError('Enter a website URL that starts with https:// or http://.')
      return
    }
    onSave(fields, entry?.id)
  }

  return (
    <form className="library-form" onSubmit={submit}>
      <label>Title
        <input name="title" defaultValue={entry?.title} required maxLength={120} />
      </label>
      <label>Category
        <input name="category" defaultValue={entry?.category} required maxLength={80}
          placeholder={isReference ? 'e.g. Git' : 'e.g. Frameworks'} />
      </label>
      {isReference ? (
        <label className="full-field">Command or shortcut
          <textarea name="command" rows="2" defaultValue={entry?.command} required />
        </label>
      ) : (
        <>
          <label>Learning status
            <select name="status" defaultValue={entry?.status ?? learningStatuses[0]}>
              {learningStatuses.map(status => <option key={status}>{status}</option>)}
            </select>
          </label>
          <label>URL (optional)
            <input name="url" type="url" placeholder="https://example.com" defaultValue={entry?.url} />
          </label>
        </>
      )}
      <label className="full-field">{isReference ? 'Description (optional)' : 'Description'}
        <textarea name="description" rows="3" defaultValue={entry?.description} required={!isReference} />
      </label>
      {!isReference && (
        <label className="full-field">Notes
          <textarea name="notes" rows="3" defaultValue={entry?.notes} />
        </label>
      )}
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="record-actions full-field">
        <button className="primary" type="submit">Save entry</button>
        <button className="secondary" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}

function CopyCommand({ command }) {
  const [message, setMessage] = useState('')

  async function copy() {
    try {
      await navigator.clipboard.writeText(command)
      setMessage('Copied to clipboard.')
    } catch {
      setMessage('Couldn’t copy. Select the command and copy it manually.')
    }
  }

  return (
    <div className="copy-command">
      <pre><code>{command}</code></pre>
      <button type="button" className="secondary" onClick={copy}>Copy</button>
      <p className="copy-feedback" role="status">{message}</p>
    </div>
  )
}

export default function LibraryPage({ kind, entries, onSave, onDelete }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const [draft, setDraft] = useState(null)
  const isReference = kind === 'references'
  const categories = [...new Set(entries.map(entry => entry.category))].sort((a, b) => a.localeCompare(b))
  const activeCategory = categories.includes(category) ? category : ''
  const search = query.trim().toLowerCase()
  const visibleEntries = entries.filter(entry => (
    (!activeCategory || entry.category === activeCategory)
    && (!status || entry.status === status)
    && (isReference ? [entry.title, entry.category, entry.command, entry.description]
      : [entry.title, entry.category, entry.description, entry.url, entry.notes, entry.status])
      .some(value => value.toLowerCase().includes(search))
  ))

  function save(fields, id) {
    onSave(fields, id)
    setDraft(null)
  }

  function remove(entry) {
    if (window.confirm(`Delete “${entry.title}”?`)) onDelete(entry.id)
  }

  return (
    <section className="panel dashboard-panel" aria-label={isReference ? 'Reference entries' : 'Knowledge entries'}>
      <div className="library-toolbar">
        <label>Search
          <input type="search" value={query} onChange={event => setQuery(event.target.value)}
            placeholder={isReference ? 'Search commands and shortcuts' : 'Search the vault'} />
        </label>
        <label>Category
          <select value={activeCategory} onChange={event => setCategory(event.target.value)}>
            <option value="">All categories</option>
            {categories.map(item => <option key={item}>{item}</option>)}
          </select>
        </label>
        {!isReference && (
          <label>Status
            <select value={status} onChange={event => setStatus(event.target.value)}>
              <option value="">All statuses</option>
              {learningStatuses.map(item => <option key={item}>{item}</option>)}
            </select>
          </label>
        )}
        <button type="button" className="primary" aria-expanded={Boolean(draft && !draft.id)}
          onClick={() => setDraft({})}>+ Add entry</button>
      </div>

      {draft && !draft.id && (
        <div className="entry-editor">
          <h2>Add entry</h2>
          <EntryForm key={draft.id ?? 'new'} entry={draft} isReference={isReference}
            onSave={save} onCancel={() => setDraft(null)} />
        </div>
      )}

      {visibleEntries.length === 0 ? (
        <p className="library-empty">{entries.length ? 'No entries match your filters.' : 'No entries yet.'}</p>
      ) : (
        <ul className="entry-list">
          {visibleEntries.map(entry => (
            <li key={entry.id} className="entry-card">
              <h2>{entry.title}</h2>
              <p className="entry-meta">{entry.category}{!isReference && entry.status && ` · ${entry.status}`}</p>
              {isReference && <CopyCommand key={entry.command} command={entry.command} />}
              {entry.description && <p className="entry-text">{entry.description}</p>}
              {!isReference && entry.url && <a className="entry-link" href={entry.url} target="_blank" rel="noreferrer">{entry.url}</a>}
              {!isReference && entry.notes && <p className="entry-text"><strong>Notes</strong><br />{entry.notes}</p>}
              {draft?.id === entry.id ? (
                <div className="entry-editor">
                  <h2>Edit entry</h2>
                  <EntryForm entry={entry} isReference={isReference} onSave={save} onCancel={() => setDraft(null)} />
                </div>
              ) : (
                <div className="record-actions">
                  <button type="button" className="secondary" onClick={() => setDraft(entry)}>Edit entry</button>
                  <button type="button" className="secondary danger" onClick={() => remove(entry)}>Delete entry</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}