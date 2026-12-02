import { useState } from 'react'
import { localDateKey } from './progressStorage.js'
import { formatHours, getSkillMinutes } from './skillTime.js'

const DEFAULT_TARGET_HOURS = 20
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })

function SkillForm({ skill, onSave, onCancel }) {
  function handleSubmit(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const name = fields.get('skill').trim()
    if (!name) return
    onSave({ name, targetHours: Number(fields.get('targetHours')) })
  }

  return (
    <form className="skill-form" onSubmit={handleSubmit}>
      <label>
        Skill name
        <input name="skill" placeholder="e.g. React" defaultValue={skill?.name}
          required maxLength={80} pattern=".*\S.*" />
      </label>
      <label>
        Target (hours)
        <input name="targetHours" type="number" min="0.01" max="1e306" step="any"
          defaultValue={skill?.targetHours ?? DEFAULT_TARGET_HOURS} required />
      </label>
      <button className="primary" type="submit">Save skill</button>
      {onCancel && <button className="secondary" type="button" onClick={onCancel}>Cancel</button>}
    </form>
  )
}

function SessionForm({ skill, session, onSave, onCancel }) {
  function handleSubmit(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    onSave({
      minutes: Number(fields.get('minutes')),
      date: fields.get('date'),
      notes: fields.get('notes').trim(),
    })
  }

  return (
    <form className="skill-form session-form"
      aria-label={`${session ? 'Edit practice' : 'Log practice'} for ${skill.name}`}
      onSubmit={handleSubmit}>
      <label>
        Duration (minutes)
        <input name="minutes" type="number" min="1" max={Number.MAX_SAFE_INTEGER} step="1"
          defaultValue={session?.minutes} required />
      </label>
      <label>
        Date
        <input name="date" type="date" min="0001-01-01" max="9999-12-31"
          defaultValue={session?.date ?? localDateKey()} required />
      </label>
      <label className="full-field">
        Learning notes (optional)
        <textarea name="notes" rows="3" defaultValue={session?.notes} />
      </label>
      <button className="primary" type="submit">Save session</button>
      {onCancel && <button className="secondary" type="button" onClick={onCancel}>Cancel</button>}
    </form>
  )
}

function SessionItem({ skill, session, onSave, onDelete }) {
  const [editing, setEditing] = useState(false)
  const displayDate = dateFormat.format(new Date(`${session.date}T00:00:00`))

  function saveSession(details) {
    onSave(skill.id, details, session.id)
    setEditing(false)
  }

  function deleteSession() {
    if (window.confirm(`Delete the ${session.minutes}-minute session for ${skill.name} on ${displayDate}?`)) {
      onDelete(skill.id, session.id)
    }
  }

  return (
    <li>
      <time dateTime={session.date}>{displayDate}</time>
      {' · '}{session.minutes} min
      {session.notes && <p className="session-notes">{session.notes}</p>}
      {editing ? (
        <SessionForm skill={skill} session={session} onSave={saveSession} onCancel={() => setEditing(false)} />
      ) : (
        <div className="record-actions">
          <button className="secondary" type="button" onClick={() => setEditing(true)}>Edit session</button>
          <button className="secondary danger" type="button" onClick={deleteSession}>Delete session</button>
        </div>
      )}
    </li>
  )
}

function SessionHistory({ skill, onSaveSession, onDeleteSession }) {
  const newestFirst = [...skill.sessions].reverse().sort((a, b) => b.date.localeCompare(a.date))

  return (
    <details className="session-history">
      <summary>Practice history ({skill.sessions.length})</summary>
      {newestFirst.length === 0 ? (
        <p>No practice sessions yet.</p>
      ) : (
        <ul>
          {newestFirst.map(session => (
            <SessionItem key={session.id} skill={skill} session={session}
              onSave={onSaveSession} onDelete={onDeleteSession} />
          ))}
        </ul>
      )}
    </details>
  )
}

function SkillItem({ skill, onSaveSkill, onDeleteSkill, onSaveSession, onDeleteSession }) {
  const [logging, setLogging] = useState(false)
  const [editing, setEditing] = useState(false)
  const minutes = getSkillMinutes(skill)
  const targetMinutes = skill.targetHours * 60

  function saveSkill(details) {
    onSaveSkill(details, skill.id)
    setEditing(false)
  }

  function deleteSkill() {
    if (window.confirm(`Delete ${skill.name} and all of its practice sessions?`)) {
      onDeleteSkill(skill.id)
    }
  }

  function saveSession(details) {
    onSaveSession(skill.id, details)
    setLogging(false)
  }

  return (
    <li>
      <div className="skill-item-header">
        <h3>{skill.name}</h3>
        <button className="secondary" type="button" aria-expanded={logging}
          onClick={() => setLogging(!logging)}>
          {logging ? 'Cancel' : 'Log practice'}
        </button>
      </div>
      <p className="skill-time">{formatHours(minutes)} h practiced / {skill.targetHours} h target</p>
      <progress aria-label={`Progress toward ${skill.name} target`}
        value={Math.min(minutes, targetMinutes)} max={targetMinutes} />
      {editing ? (
        <SkillForm skill={skill} onSave={saveSkill} onCancel={() => setEditing(false)} />
      ) : (
        <div className="record-actions">
          <button className="secondary" type="button" onClick={() => setEditing(true)}>Edit skill</button>
          <button className="secondary danger" type="button" onClick={deleteSkill}>Delete skill</button>
        </div>
      )}
      {logging && <SessionForm skill={skill} onSave={saveSession} />}
      <SessionHistory skill={skill} onSaveSession={onSaveSession} onDeleteSession={onDeleteSession} />
    </li>
  )
}

export default function SkillsPanel({ skills, onSaveSkill, onDeleteSkill, onSaveSession, onDeleteSession }) {
  const [adding, setAdding] = useState(false)

  function addSkill(details) {
    onSaveSkill(details)
    setAdding(false)
  }

  return (
    <section className="panel dashboard-panel" aria-labelledby="skills-heading">
      <header className="panel-header">
        <h2 id="skills-heading">My Skills</h2>
        <button className="primary" type="button" aria-expanded={adding}
          onClick={() => setAdding(!adding)}>
          {adding ? 'Cancel' : '+ Add Skill'}
        </button>
      </header>
      {adding && <SkillForm onSave={addSkill} />}
      {skills.length === 0 ? (
        <div className="empty">
          <span className="tile mint" aria-hidden="true">◇</span>
          <h3>No skills yet</h3>
          <p>Add a skill you’re learning to start tracking it here.</p>
        </div>
      ) : (
        <ul className="skill-list">
          {skills.map(skill => (
            <SkillItem key={skill.id} skill={skill} onSaveSkill={onSaveSkill} onDeleteSkill={onDeleteSkill}
              onSaveSession={onSaveSession} onDeleteSession={onDeleteSession} />
          ))}
        </ul>
      )}
    </section>
  )
}