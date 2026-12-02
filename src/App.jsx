import { useState } from 'react'
import SkillsPanel from './SkillsPanel.jsx'
import { formatHours, getSkillMinutes } from './skillTime.js'
import { localDateKey } from './progressStorage.js'
import useProgress from './useProgress.js'
import './App.css'

const pages = [
  ['dashboard', 'Dashboard', '▦'],
  ['skills', 'Skills', '◇'],
  ['notes', 'Knowledge Notes', '▤'],
  ['reference', 'Quick Reference', '↗'],
  ['tasks', 'Daily Tasks', '☑'],
]

const tasks = [
  { id: 'youtube', name: 'Tech YouTube videos', icon: '▶', tone: 'rose' },
  { id: 'gate', name: 'GATE preparation', icon: '▤', tone: 'blue' },
  { id: 'leetcode', name: 'LeetCode', icon: '⌘', tone: 'amber' },
  { id: 'project', name: 'Project development', icon: '⌘', tone: 'mint' },
  { id: 'ai', name: 'Agentic AI practice', icon: '✧', tone: 'violet' },
]

const taskIds = tasks.map(task => task.id)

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

function StatCard({ label, value, detail, icon, tone, progress }) {
  return (
    <article className="panel stat">
      <span className={`tile ${tone}`} aria-hidden="true">{icon}</span>
      <h2>{label}</h2>
      <strong>{value}</strong>
      {progress !== undefined && <progress aria-label={label} value={progress} max={tasks.length} />}
      <p>{detail}</p>
    </article>
  )
}

function DailyTasksPanel({ completed, onToggle }) {
  return (
    <section className="panel dashboard-panel" aria-labelledby="tasks-heading">
      <header className="panel-header">
        <h2 id="tasks-heading">Daily Tasks</h2>
        <p aria-live="polite">{completed.length} of {tasks.length} done</p>
      </header>
      <ul className="task-list">
        {tasks.map(({ id, name, icon, tone }) => (
          <li key={id}>
            <label>
              <span className={`tile ${tone}`} aria-hidden="true">{icon}</span>
              <span className="task-name">{name}</span>
              <input type="checkbox" checked={completed.includes(id)} onChange={() => onToggle(id)} />
            </label>
          </li>
        ))}
      </ul>
    </section>
  )
}

function App() {
  const [page, setPage] = useState('dashboard')
  const [{ skills, completed }, setProgress] = useProgress(taskIds)
  const totalMinutes = skills.reduce((total, skill) => total + getSkillMinutes(skill), 0)
  const pageTitle = pages.find(([id]) => id === page)[1]

  function toggleTask(id) {
    const day = localDateKey()
    setProgress(previous => {
      const today = previous.day === day ? previous.completed : []
      const completed = today.includes(id) ? today.filter(taskId => taskId !== id) : [...today, id]
      return { ...previous, day, completed }
    })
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
              <StatCard label="Daily task completion" value={`${completed.length / tasks.length * 100}%`}
                detail={`${completed.length} of ${tasks.length} tasks completed`}
                icon="✓" tone="blue" progress={completed.length} />
            </section>
            <div className="dashboard-grid">
              {skillsPanel}
              <DailyTasksPanel completed={completed} onToggle={toggleTask} />
            </div>
          </>
        ) : page === 'skills' ? skillsPanel : (
          <section className="panel placeholder"><p>This section is coming later.</p></section>
        )}
      </main>
    </div>
  )
}

export default App