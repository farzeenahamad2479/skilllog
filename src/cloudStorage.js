import { localDateKey } from './progressStorage.js'
import { supabase } from './supabase.js'

export function newId() {
  return crypto.getRandomValues(new Uint32Array(4)).join('-')
}

export function toRows(progress) {
  return {
    skills: progress.skills.map(skill => ({ id: skill.id, name: skill.name, target_hours: skill.targetHours })),
    practice_sessions: progress.skills.flatMap(skill => skill.sessions.map(session => ({
      id: session.id, skill_id: skill.id, minutes: session.minutes, practice_date: session.date, notes: session.notes,
    }))),
    daily_tasks: progress.tasks.map(({ id, name }) => ({ id, name })),
    daily_task_completions: progress.completed.map(taskId => ({ task_id: taskId, completed_on: progress.day })),
    knowledge_entries: progress.knowledge.map(({ id, title, category, description, url, notes, status }) => ({
      id, title, category, description, url: url ? new URL(url).href : '', notes, status,
    })),
    quick_references: progress.references.map(({ id, title, command, category, description }) => ({
      id, title, command, category, description,
    })),
  }
}

function rowKey(row) {
  if (row.skill_id) return JSON.stringify([row.skill_id, row.id])
  return row.id ?? JSON.stringify([row.task_id, row.completed_on])
}

export function makeOperation(before, after, revision, importing = false) {
  const oldRows = before ? toRows(before) : {}
  const changes = {}

  for (const [table, rows] of Object.entries(toRows(after))) {
    const previous = oldRows[table] ?? []
    const previousById = new Map(previous.map(row => [rowKey(row), row]))
    const nextIds = new Set(rows.map(rowKey))
    const save = rows.filter(row => JSON.stringify(row) !== JSON.stringify(previousById.get(rowKey(row))))
    const remove = previous.filter(row => !nextIds.has(rowKey(row)))
    if (save.length || remove.length) changes[table] = { save, remove }
  }

  return { id: newId(), revision, changes, importing }
}

export async function fetchWorkspace(accountId, signal) {
  const day = localDateKey()
  const { data, error } = await supabase.rpc('skilllog_read', { account_id: accountId, local_day: day }).abortSignal(signal)
  if (error || !data) throw new Error('Could not load your cloud workspace. Check the connection and database setup.')
  const sessions = new Map()
  for (const row of data.practice_sessions) {
    const rows = sessions.get(row.skill_id) ?? []
    rows.push({ id: row.id, minutes: Number(row.minutes), date: row.practice_date, notes: row.notes })
    sessions.set(row.skill_id, rows)
  }
  return {
    revision: data.revision,
    progress: {
      day,
      skills: data.skills.map(row => ({
        id: row.id, name: row.name, targetHours: row.target_hours, sessions: sessions.get(row.id) ?? [],
      })),
      tasks: data.daily_tasks,
      completed: data.daily_task_completions.map(row => row.task_id),
      knowledge: data.knowledge_entries,
      references: data.quick_references,
    },
  }
}

export async function sendOperation(accountId, operation) {
  const { data, error } = await supabase.rpc('skilllog_write', {
    account_id: accountId,
    expected_revision: operation.revision,
    request_id: operation.id,
    changes: operation.changes,
    importing: operation.importing,
  })
  if (error || !['saved', 'conflict', 'import_unavailable'].includes(data)) {
    throw new Error('Cloud save could not be confirmed. Your change is still pending.')
  }
  return data
}

function pendingPrefix(accountId) {
  return `skilllog.pending.${accountId}.`
}

export function readPending(accountId) {
  const prefix = pendingPrefix(accountId)
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(prefix)) continue
      const operation = JSON.parse(localStorage.getItem(key))
      if (operation?.id === key.slice(prefix.length) && operation.changes && Number.isInteger(operation.revision)) {
        return operation
      }
    }
  } catch {
    // An unavailable browser store should not prevent reading cloud data.
  }
  return null
}

export function savePending(accountId, operation) {
  try {
    localStorage.setItem(pendingPrefix(accountId) + operation.id, JSON.stringify(operation))
    return true
  } catch {
    return false
  }
}

export function clearPending(accountId, operation) {
  try {
    localStorage.removeItem(pendingPrefix(accountId) + operation.id)
  } catch {
    // If the operation is replayed later, its server receipt prevents a duplicate.
  }
}