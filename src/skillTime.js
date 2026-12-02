const hourFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 })

export function formatHours(minutes) {
  return hourFormat.format(minutes / 60)
}

export function getSkillMinutes(skill) {
  return skill.sessions.reduce((total, session) => total + session.minutes, 0)
}
