import { useState } from 'react'
import DailyTasksPanel from './DailyTasksPanel.jsx'
import LibraryPage from './LibraryPage.jsx'
import SkillsPanel from './SkillsPanel.jsx'
import { formatHours, getSkillMinutes } from './skillTime.js'
import { localDateKey } from './progressStorage.js'
import useProgress from './useProgress.js'
import './App.css'

const pages = [
  ['dashboard', 'Dashboard', '▦'],
  ['skills', 'Skills', '◇'],
  ['notes', 'Knowledge Vault', '▤'],
  ['reference', 'Quick Reference', '↗'],
  ['tasks', 'Daily Tasks', '☑'],
]

function newId() {
  return crypto.getRandomValues(new Uint32Array(4)).join('-')
}

function Navigation({ page, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="brand"><span aria-hidden="true">↗</span>SkillLog</div>
      <nav aria-label="Main navigation">
        {pages.map(([id, label, icon]) => (
          <button key={id} type="button" aria-current={page === id ? 'page' : undefined}
            onClick={() => onNavigate(id)}>
            <span aria-hidden="true">{icon}</span>{label}
          </button>
        ))}
      </nav>
    </aside>
  )
}

function StatCard({ label, value, detail, icon, tone, progress, progressMax }) {
  return (
    <article className="panel stat">
      <span className={`tile ${tone}`} aria-hidden="true">{icon}</span>
      <h2>{label}</h2>
      <strong>{value}</strong>
      {progress !== undefined && <progress aria-label={label} value={progress} max={progressMax} />}
      <p>{detail}</p>
    </article>
  )
}

function App() {
  const [page, setPage] = useState('dashboard')
  const [{ skills, tasks, references, knowledge, completed }, setProgress] = useProgress()
  const totalMinutes = skills.reduce((total, skill) => total + getSkillMinutes(skill), 0)
  const completionPercent = tasks.length ? Math.round(completed.length / tasks.length * 100) : 0
  const pageTitle = pages.find(([id]) => id === page)[1]

  function toggleTask(id) {
    const day = localDateKey()
    setProgress(previous => {
      if (!previous.tasks.some(task => task.id === id)) return previous
      const today = previous.day === day ? previous.completed : []
      const completed = today.includes(id) ? today.filter(taskId => taskId !== id) : [...today, id]
      return { ...previous, day, completed }
    })
  }

  function saveEntry(collection, details, id) {
    const entry = { ...details, id: id ?? newId() }
    setProgress(previous => ({
      ...previous,
      [collection]: id
        ? previous[collection].map(item => item.id === id ? { ...item, ...entry } : item)
        : [...previous[collection], entry],
    }))
  }

  function deleteEntry(collection, id) {
    setProgress(previous => ({
      ...previous,
      [collection]: previous[collection].filter(item => item.id !== id),
      completed: collection === 'tasks' ? previous.completed.filter(taskId => taskId !== id) : previous.completed,
    }))
  }

  function updateSkills(update) {
    setProgress(previous => ({ ...previous, skills: update(previous.skills) }))
  }

  function updateSkill(id, update) {
    updateSkills(list => list.map(skill => skill.id === id ? update(skill) : skill))
  }

  function saveSkill(details, id) {
    if (id) {
      updateSkill(id, skill => ({ ...skill, ...details }))
    } else {
      const skill = { id: newId(), ...details, sessions: [] }
      updateSkills(list => [...list, skill])
    }
  }

  function deleteSkill(id) {
    updateSkills(list => list.filter(skill => skill.id !== id))
  }

  function saveSession(skillId, details, sessionId) {
    const session = { id: sessionId ?? newId(), ...details }
    updateSkill(skillId, skill => ({
      ...skill,
      sessions: sessionId
        ? skill.sessions.map(item => item.id === sessionId ? session : item)
        : [...skill.sessions, session],
    }))
  }

  function deleteSession(skillId, sessionId) {
    updateSkill(skillId, skill => ({
      ...skill,
      sessions: skill.sessions.filter(session => session.id !== sessionId),
    }))
  }

  const skillsPanel = <SkillsPanel skills={skills} onSaveSkill={saveSkill} onDeleteSkill={deleteSkill}
    onSaveSession={saveSession} onDeleteSession={deleteSession} />

  return (
    <div className="app-shell">
      <Navigation page={page} onNavigate={setPage} />
      <main>
        <header className="page-header">
          <h1>{pageTitle}</h1>
          {page === 'dashboard' && <p>Track your skills and keep up with your daily learning.</p>}
        </header>
        {page === 'dashboard' ? (
          <>
            <section className="stats-grid" aria-label="Learning overview">
              <StatCard label="Total learning hours" value={`${formatHours(totalMinutes)} h`} detail="Practice time across all skills"
                icon="◷" tone="mint" />
              <StatCard label="Active skills" value={skills.length} detail="Skills you’re tracking"
                icon="◇" tone="violet" />
              <StatCard label="Daily task completion" value={`${completionPercent}%`}
                detail={`${completed.length} of ${tasks.length} tasks completed`}
                icon="✓" tone="blue" progress={tasks.length ? completed.length : undefined} progressMax={tasks.length} />
            </section>
            <div className="dashboard-grid">
              {skillsPanel}
              <DailyTasksPanel tasks={tasks} completed={completed} onToggle={toggleTask} />
            </div>
          </>
        ) : page === 'skills' ? skillsPanel : page === 'tasks' ? (
          <DailyTasksPanel tasks={tasks} completed={completed} onToggle={toggleTask}
            onSave={(details, id) => saveEntry('tasks', details, id)}
            onDelete={id => deleteEntry('tasks', id)} />
        ) : (
          <LibraryPage key={page} kind={page === 'reference' ? 'references' : 'knowledge'}
            entries={page === 'reference' ? references : knowledge}
            onSave={(details, id) => saveEntry(page === 'reference' ? 'references' : 'knowledge', details, id)}
            onDelete={id => deleteEntry(page === 'reference' ? 'references' : 'knowledge', id)} />
        )}
      </main>
    </div>
  )
}

export default App