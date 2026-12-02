import { isWebUrl, learningStatuses, starterReferences, starterTasks } from './libraryData.js'

export const STORAGE_KEY = 'skilllog.progress.v1'

export function localDateKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function validSession(session) {
  return typeof session?.id === 'string' && session.id.length > 0
    && Number.isSafeInteger(session.minutes) && session.minutes > 0
    && validDate(session.date) && typeof session.notes === 'string'
}

function validSkill(skill) {
  return typeof skill?.id === 'string' && skill.id.length > 0
    && typeof skill.name === 'string' && skill.name.trim().length > 0
    && typeof skill.targetHours === 'number' && skill.targetHours >= 0.01
    && Number.isFinite(skill.targetHours * 60)
}

function validUniqueRecords(records, isValid) {
  if (!Array.isArray(records)) return []
  const seen = new Set()
  return records.filter(record => {
    if (!isValid(record) || seen.has(record.id)) return false
    seen.add(record.id)
    return true
  })
}

function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0
}

function validTask(task) {
  return hasText(task?.id) && hasText(task.name)
}

function validReference(entry) {
  return hasText(entry?.id) && hasText(entry.title) && hasText(entry.command)
    && hasText(entry.category) && typeof entry.description === 'string'
}

function validKnowledge(entry) {
  return hasText(entry?.id) && hasText(entry.title) && hasText(entry.category)
    && hasText(entry.description) && typeof entry.notes === 'string'
    && typeof entry.url === 'string' && (entry.url === '' || isWebUrl(entry.url))
    && learningStatuses.includes(entry.status)
}

export function loadProgress(day = localDateKey(), savedOnly = false) {
  let saved
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
  } catch {
    // Storage can be blocked, or the saved text may not be valid JSON.
    saved = null
  }

  if (savedOnly && (!saved || !Array.isArray(saved.skills))) return null

  const skills = validUniqueRecords(saved?.skills, validSkill).map(skill => ({
    ...skill,
    sessions: validUniqueRecords(skill.sessions, validSession),
  }))
  // A missing field comes from a fresh install or an older snapshot.
  // An empty array means the user removed all entries.
  const tasks = validUniqueRecords(saved?.tasks === undefined ? starterTasks : saved.tasks, validTask)
  const references = validUniqueRecords(saved?.references === undefined ? starterReferences : saved.references, validReference)
  const knowledge = validUniqueRecords(saved?.knowledge, validKnowledge)
  const taskIds = tasks.map(task => task.id)
  const completed = saved?.day === day && Array.isArray(saved.completed)
    ? [...new Set(saved.completed.filter(id => taskIds.includes(id)))]
    : []

  return { skills, tasks, references, knowledge, day, completed }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    // Keep the current session usable if storage is blocked or full.
  }
}