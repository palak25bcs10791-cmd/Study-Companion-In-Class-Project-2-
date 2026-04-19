import { useState, useMemo } from 'react'
import { useStudy } from '../context/StudyContext'
import { useDebounce } from './useDebounce'

export function useTasks() {
  const { tasks, topics, subjects, addTask, updateTask, deleteTask, toggleTaskStatus, getTaskStatus } = useStudy()
  const [search, setSearch] = useState('')
  const [filterSubject, setFilterSubject] = useState('all')
  const [filterPriority, setFilterPriority] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [sortBy, setSortBy] = useState('deadline')
  const [activeTab, setActiveTab] = useState('all')

  const debouncedSearch = useDebounce(search, 300)

  // Enrich tasks with computed status and resolved names
  const enrichedTasks = useMemo(() => tasks.map(t => {
    const topicObj = topics.find(tp => tp.id === t.topic)
    const subjectObj = subjects.find(s => s.id === t.subject)
    return {
      ...t,
      computedStatus: getTaskStatus(t),
      topicName: topicObj?.name || '',
      subjectName: subjectObj?.name || '',
    }
  }), [tasks, topics, subjects, getTaskStatus])

  const filtered = useMemo(() => {
    let result = enrichedTasks

    // Tab filter
    if (activeTab === 'pending') result = result.filter(t => t.computedStatus === 'Pending')
    else if (activeTab === 'completed') result = result.filter(t => t.computedStatus === 'Completed')
    else if (activeTab === 'overdue') result = result.filter(t => t.computedStatus === 'Overdue')
    else if (activeTab === 'revision') result = result.filter(t => t.status === 'Revision')

    // Search — match title, topic name, subject name
    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase()
      result = result.filter(t =>
        t.title.toLowerCase().includes(q) ||
        t.topicName.toLowerCase().includes(q) ||
        t.subjectName.toLowerCase().includes(q)
      )
    }

    // Filters
    if (filterSubject !== 'all') result = result.filter(t => t.subject === filterSubject)
    if (filterPriority !== 'all') result = result.filter(t => t.priority === filterPriority)
    if (filterStatus !== 'all') result = result.filter(t => t.computedStatus === filterStatus)

    // Sort
    result = [...result].sort((a, b) => {
      if (sortBy === 'deadline') {
        if (!a.deadline && !b.deadline) return 0
        if (!a.deadline) return 1
        if (!b.deadline) return -1
        return new Date(a.deadline) - new Date(b.deadline)
      }
      if (sortBy === 'priority') {
        const order = { High: 0, Medium: 1, Low: 2 }
        return (order[a.priority] ?? 3) - (order[b.priority] ?? 3)
      }
      if (sortBy === 'subject') return a.subjectName.localeCompare(b.subjectName)
      return 0
    })

    return result
  }, [enrichedTasks, debouncedSearch, filterSubject, filterPriority, filterStatus, sortBy, activeTab])

  const tabCounts = useMemo(() => ({
    all: enrichedTasks.length,
    pending: enrichedTasks.filter(t => t.computedStatus === 'Pending').length,
    completed: enrichedTasks.filter(t => t.computedStatus === 'Completed').length,
    overdue: enrichedTasks.filter(t => t.computedStatus === 'Overdue').length,
    revision: enrichedTasks.filter(t => t.status === 'Revision').length,
  }), [enrichedTasks])

  return {
    tasks: filtered,
    allTasks: enrichedTasks,
    tabCounts,
    search, setSearch,
    filterSubject, setFilterSubject,
    filterPriority, setFilterPriority,
    filterStatus, setFilterStatus,
    sortBy, setSortBy,
    activeTab, setActiveTab,
    addTask, updateTask, deleteTask, toggleTaskStatus,
  }
}
