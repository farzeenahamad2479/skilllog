import { useState } from 'react'
import { starterTasks } from './libraryData.js'

function TaskForm({ task, onSave, onCancel }) {
  function submit(event) {
    event.preventDefault()
    const name = new FormData(event.currentTarget).get('name').trim()
    if (name) onSave({ name }, task.id)
  }

  return (
    <form className="skill-form" onSubmit={submit}>
      <label>Task name
        <input name="name" required maxLength={120} pattern=".*\S.*" defaultValue={task.name} />
      </label>
      <button type="submit" className="primary">Save task</button>
      <button type="button" className="secondary" onClick={onCancel}>Cancel</button>
    </form>
  )
}

export default function DailyTasksPanel({ tasks, completed, onToggle, onSave, onDelete }) {
  const [draft, setDraft] = useState(null)
  const managing = Boolean(onSave)

  function save(fields, id) {
    onSave(fields, id)
    setDraft(null)
  }

  function remove(task) {
    if (!window.confirm(`Delete “${task.name}” from your daily tasks?`)) return
    onDelete(task.id)
    if (draft?.id === task.id) setDraft(null)
  }

  return (
    <section className="panel dashboard-panel" aria-labelledby="tasks-heading">
      <header className="panel-header">
        <h2 id="tasks-heading">{managing ? 'Today’s checklist' : 'Daily Tasks'}</h2>
        <p aria-live="polite">{completed.length} of {tasks.length} done</p>
      </header>
      {managing && (
        <div className="task-editor">
          <button type="button" className="primary" onClick={() => setDraft({})}>+ Add task</button>
          {draft && !draft.id && (
            <TaskForm key={draft.id ?? 'new'} task={draft} onSave={save} onCancel={() => setDraft(null)} />
          )}
        </div>
      )}
      {tasks.length === 0 && <p className="library-empty">No daily tasks yet.</p>}
      <ul className="task-list">
        {tasks.map(task => {
          const starter = starterTasks.find(item => item.id === task.id)
          return (
            <li key={task.id} className={managing ? 'managed-task' : undefined}>
              <label>
                <span className={`tile ${starter?.tone ?? 'mint'}`} aria-hidden="true">{starter?.icon ?? '✓'}</span>
                <span className="task-name">{task.name}</span>
                <input type="checkbox" checked={completed.includes(task.id)} onChange={() => onToggle(task.id)} />
              </label>
              {draft?.id === task.id && (
                <TaskForm key={task.id} task={draft} onSave={save} onCancel={() => setDraft(null)} />
              )}
              {managing && draft?.id !== task.id && (
                <div className="record-actions">
                  <button type="button" className="secondary" onClick={() => setDraft(task)}
                    aria-label={`Edit ${task.name}`}>Edit</button>
                  <button type="button" className="secondary danger" onClick={() => remove(task)}
                    aria-label={`Delete ${task.name}`}>Delete</button>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}