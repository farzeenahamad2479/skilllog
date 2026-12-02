import { useState } from 'react'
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

function SkillsPanel({ skills, onAdd }) {
  const [adding, setAdding] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()
    const name = new FormData(event.currentTarget).get('skill').trim()
    if (!name) return
    onAdd(name)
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
          <label htmlFor="skill-name">Skill name</label>
          <input id="skill-name" name="skill" placeholder="e.g. React" required maxLength={80} pattern=".*\S.*" />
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
          {skills.map((name, index) => <li key={index}>{name}</li>)}
        </ul>
      )}
    </section>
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
  const pageTitle = pages.find(([id]) => id === page)[1]

  function toggleTask(id) {
    setCompleted(previous => previous.includes(id)
      ? previous.filter(taskId => taskId !== id)
      : [...previous, id])
  }

  function addSkill(name) {
    setSkills(previous => [...previous, name])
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
              <StatCard label="Total learning hours" value="0 h" detail="Time logging coming later"
                icon="◷" tone="mint" />
              <StatCard label="Active skills" value={skills.length} detail="Skills you’re tracking"
                icon="◇" tone="violet" />
              <StatCard label="Daily task completion" value={`${completed.length / tasks.length * 100}%`}
                detail={`${completed.length} of ${tasks.length} tasks completed`}
                icon="✓" tone="blue" progress={completed.length} />
            </section>
            <div className="dashboard-grid">
              <SkillsPanel skills={skills} onAdd={addSkill} />
              <DailyTasksPanel completed={completed} onToggle={toggleTask} />
            </div>
          </>
        ) : (
          <section className="panel placeholder"><p>This section is coming later.</p></section>
        )}
      </main>
    </div>
  )
}

export default App