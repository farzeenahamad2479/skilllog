import { useState } from 'react'
import { formatHours, getSkillMinutes } from './skillTime.js'

const DEFAULT_TARGET_HOURS = 20

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })

function today() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

function SessionForm({ skill, onSave }) {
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
    <form className="skill-form session-form" aria-label={`Log practice for ${skill.name}`} onSubmit={handleSubmit}>
      <label>
        Duration (minutes)
        <input name="minutes" type="number" min="1" step="1" required />
      </label>
      <label>
        Date
        <input name="date" type="date" defaultValue={today()} required />
      </label>
      <label className="full-field">
        Learning notes (optional)
        <textarea name="notes" rows="3" />
      </label>
      <button className="primary" type="submit">Save session</button>
    </form>
  )
}

function SessionHistory({ sessions }) {
  const newestFirst = [...sessions].reverse().sort((a, b) => b.date.localeCompare(a.date))

  return (
    <details className="session-history">
      <summary>Practice history ({sessions.length})</summary>
      {sessions.length === 0 ? (
        <p>No practice sessions yet.</p>
      ) : (
        <ul>
          {newestFirst.map(session => (
            <li key={session.id}>
              <time dateTime={session.date}>{dateFormat.format(new Date(`${session.date}T00:00:00`))}</time>
              {' · '}{session.minutes} min
              {session.notes && <p className="session-notes">{session.notes}</p>}
            </li>
          ))}
        </ul>
      )}
    </details>
  )
}

function SkillItem({ skill, onLogSession }) {
  const [logging, setLogging] = useState(false)
  const minutes = getSkillMinutes(skill)
  const targetMinutes = skill.targetHours * 60

  function saveSession(session) {
    onLogSession(skill.id, session)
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
      {logging && <SessionForm skill={skill} onSave={saveSession} />}
      <SessionHistory sessions={skill.sessions} />
    </li>
  )
}

export default function SkillsPanel({ skills, onAdd, onLogSession }) {
  const [adding, setAdding] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const name = fields.get('skill').trim()
    if (!name) return
    onAdd(name, Number(fields.get('targetHours')))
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
      {adding && (
        <form className="skill-form" onSubmit={handleSubmit}>
          <label>
            Skill name
            <input name="skill" placeholder="e.g. React" required maxLength={80} pattern=".*\S.*" />
          </label>
          <label>
            Target (hours)
            <input name="targetHours" type="number" min="0.01" step="any" defaultValue={DEFAULT_TARGET_HOURS} required />
          </label>
          <button className="primary" type="submit">Save skill</button>
        </form>
      )}
      {skills.length === 0 ? (
        <div className="empty">
          <span className="tile mint" aria-hidden="true">◇</span>
          <h3>No skills yet</h3>
          <p>Add a skill you’re learning to start tracking it here.</p>
        </div>
      ) : (
        <ul className="skill-list">
          {skills.map(skill => <SkillItem key={skill.id} skill={skill} onLogSession={onLogSession} />)}
        </ul>
      )}
    </section>
  )
}