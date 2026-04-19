import { format, formatDistanceToNow, isPast, isToday, isTomorrow, parseISO } from 'date-fns'

export function formatDate(dateStr) {
  if (!dateStr) return '—'
  try {
    return format(parseISO(dateStr), 'MMM d, yyyy')
  } catch {
    return '—'
  }
}

export function formatDateShort(dateStr) {
  if (!dateStr) return '—'
  try {
    return format(parseISO(dateStr), 'MMM d')
  } catch {
    return '—'
  }
}

export function formatRelative(dateStr) {
  if (!dateStr) return '—'
  try {
    const date = parseISO(dateStr)
    if (isToday(date)) return 'Today'
    if (isTomorrow(date)) return 'Tomorrow'
    if (isPast(date)) return `${formatDistanceToNow(date)} ago`
    return `in ${formatDistanceToNow(date)}`
  } catch {
    return '—'
  }
}

export function getDeadlineColor(dateStr, status) {
  if (status === 'Completed') return 'var(--success)'
  if (!dateStr) return 'var(--text-muted)'
  try {
    const date = parseISO(dateStr)
    if (isPast(date) && !isToday(date)) return 'var(--danger)'
    if (isToday(date)) return 'var(--warning)'
    return 'var(--text-muted)'
  } catch {
    return 'var(--text-muted)'
  }
}

export function getPriorityColor(priority) {
  const map = { High: 'var(--danger)', Medium: 'var(--warning)', Low: 'var(--success)' }
  return map[priority] || 'var(--text-muted)'
}

export function getStatusColor(status) {
  const map = {
    'Completed': 'var(--success)',
    'In Progress': 'var(--accent)',
    'Not Started': 'var(--text-muted)',
    'Needs Revision': 'var(--warning)',
    'Pending': 'var(--warning)',
    'Overdue': 'var(--danger)',
    'Revision': 'var(--primary)',
  }
  return map[status] || 'var(--text-muted)'
}

export function getDifficultyColor(difficulty) {
  const map = { Easy: 'var(--success)', Medium: 'var(--warning)', Hard: 'var(--danger)' }
  return map[difficulty] || 'var(--text-muted)'
}

export function truncate(str, len = 50) {
  if (!str) return ''
  return str.length > len ? str.slice(0, len) + '…' : str
}

export function getInitials(name) {
  if (!name) return '?'
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
}

export function groupBy(arr, key) {
  return arr.reduce((acc, item) => {
    const k = item[key]
    if (!acc[k]) acc[k] = []
    acc[k].push(item)
    return acc
  }, {})
}

export const SUBJECT_COLORS = [
  '#6366f1', '#8b5cf6', '#06b6d4', '#10b981',
  '#f59e0b', '#ef4444', '#ec4899', '#14b8a6',
  '#f97316', '#84cc16',
]

export const DIFFICULTY_OPTIONS = ['Easy', 'Medium', 'Hard']
export const STATUS_OPTIONS = ['Not Started', 'In Progress', 'Completed', 'Needs Revision']
export const PRIORITY_OPTIONS = ['Low', 'Medium', 'High']
export const TASK_STATUS_OPTIONS = ['Pending', 'Completed', 'Revision']

// Convert any status/difficulty string to a valid CSS badge class
export function getBadgeClass(value) {
  if (!value) return ''
  return 'badge-' + value.toLowerCase().replace(/\s+/g, '-')
}
