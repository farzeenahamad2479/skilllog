import { useRef, useState } from 'react'
import SkillsPanel from './SkillsPanel.jsx'
import { formatHours, getSkillMinutes } from './skillTime.js'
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
  const [skills, setSkills] = useState([])
  const [completed, setCompleted] = useState([])
  const nextId = useRef(1)
  const totalMinutes = skills.reduce((total, skill) => total + getSkillMinutes(skill), 0)
  const pageTitle = pages.find(([id]) => id === page)[1]

  function toggleTask(id) {
    setCompleted(previous => previous.includes(id)
      ? previous.filter(taskId => taskId !== id)
      : [...previous, id])
  }

  function addSkill(name, targetHours) {
    const skill = { id: nextId.current++, name, targetHours, sessions: [] }
    setSkills(previous => [...previous, skill])
  }

  function logSession(skillId, details) {
    const session = { id: nextId.current++, ...details }
    setSkills(previous => previous.map(skill => skill.id === skillId
      ? { ...skill, sessions: [...skill.sessions, session] }
      : skill))
  }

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
              <SkillsPanel skills={skills} onAdd={addSkill} onLogSession={logSession} />
              <DailyTasksPanel completed={completed} onToggle={toggleTask} />
            </div>
          </>
        ) : page === 'skills' ? (
          <SkillsPanel skills={skills} onAdd={addSkill} onLogSession={logSession} />
        ) : (
          <section className="panel placeholder"><p>This section is coming later.</p></section>
        )}
      </main>
    </div>
  )
}

export default App