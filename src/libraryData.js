export const starterTasks = [
  { id: 'youtube', name: 'Watch a technology video', icon: '▶', tone: 'rose' },
  { id: 'gate', name: 'GATE preparation', icon: '▤', tone: 'blue' },
  { id: 'leetcode', name: 'LeetCode', icon: '⌘', tone: 'amber' },
  { id: 'project', name: 'Project development', icon: '⌘', tone: 'mint' },
  { id: 'ai', name: 'Explore agentic AI', icon: '✧', tone: 'violet' },
]

export const starterReferences = [
  { id: 'terminal-shortcut', title: 'Toggle the VS Code panel', command: 'Ctrl+J', category: 'VS Code', description: 'Show or hide the panel that contains the integrated terminal.' },
  { id: 'git-status', title: 'Check repository status', command: 'git status', category: 'Git', description: 'See what changed and which files are staged.' },
  { id: 'git-log', title: 'Read recent commits', command: 'git log --oneline', category: 'Git', description: 'Show each commit on a single line.' },
  { id: 'npm-dev', title: 'Start the dev server', command: 'npm run dev', category: 'npm', description: 'Run the project’s development script.' },
]

export const learningStatuses = ['To Learn', 'Learning', 'Learned']

export function isWebUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}