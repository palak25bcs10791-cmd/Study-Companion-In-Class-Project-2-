import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { toast } from 'react-toastify'
import { addDays, isPast, isToday, parseISO } from 'date-fns'

const StudyContext = createContext(null)

const STORAGE_KEYS = {
  subjects: 'sc_subjects',
  topics: 'sc_topics',
  tasks: 'sc_tasks',
  revisions: 'sc_revisions',
}

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

export function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

// Seed data
const SEED_SUBJECTS = [
  { id: 's1', name: 'Data Structures', description: 'Core CS data structures', color: '#6366f1' },
  { id: 's2', name: 'Algorithms', description: 'Algorithm design and analysis', color: '#8b5cf6' },
  { id: 's3', name: 'Mathematics', description: 'Discrete math and calculus', color: '#06b6d4' },
]

const SEED_TOPICS = [
  { id: 't1', subjectId: 's1', name: 'Binary Trees', difficulty: 'Medium', status: 'Completed', notes: 'Covered traversals: inorder, preorder, postorder.' },
  { id: 't2', subjectId: 's1', name: 'Graph Algorithms', difficulty: 'Hard', status: 'In Progress', notes: 'BFS and DFS done. Dijkstra pending.' },
  { id: 't3', subjectId: 's2', name: 'Dynamic Programming', difficulty: 'Hard', status: 'Not Started', notes: '' },
  { id: 't4', subjectId: 's2', name: 'Sorting Algorithms', difficulty: 'Easy', status: 'Completed', notes: 'QuickSort, MergeSort, HeapSort covered.' },
  { id: 't5', subjectId: 's3', name: 'Probability', difficulty: 'Medium', status: 'Needs Revision', notes: 'Bayes theorem needs more practice.' },
]

const SEED_TASKS = [
  { id: 'tk1', title: 'Solve 10 binary tree problems', subject: 's1', topic: 't1', deadline: addDays(new Date(), 2).toISOString(), priority: 'High', status: 'Pending' },
  { id: 'tk2', title: 'Revise Graph algorithms', subject: 's1', topic: 't2', deadline: addDays(new Date(), 1).toISOString(), priority: 'High', status: 'Pending' },
  { id: 'tk3', title: 'Practice DP problems', subject: 's2', topic: 't3', deadline: addDays(new Date(), 5).toISOString(), priority: 'Medium', status: 'Pending' },
  { id: 'tk4', title: 'Review sorting complexity', subject: 's2', topic: 't4', deadline: addDays(new Date(), -1).toISOString(), priority: 'Low', status: 'Completed' },
]

const SEED_REVISIONS = [
  { id: 'r1', topicId: 't1', topicName: 'Binary Trees', subjectId: 's1', revisionDate: addDays(new Date(), 3).toISOString(), completed: false },
  { id: 'r2', topicId: 't5', topicName: 'Probability', subjectId: 's3', revisionDate: addDays(new Date(), 1).toISOString(), completed: false },
]

export function StudyProvider({ children }) {
  const [subjects, setSubjects] = useState(() => load(STORAGE_KEYS.subjects, SEED_SUBJECTS))
  const [topics, setTopics] = useState(() => load(STORAGE_KEYS.topics, SEED_TOPICS))
  const [tasks, setTasks] = useState(() => load(STORAGE_KEYS.tasks, SEED_TASKS))
  const [revisions, setRevisions] = useState(() => load(STORAGE_KEYS.revisions, SEED_REVISIONS))

  // Use refs to always have latest state in callbacks without stale closures
  const revisionsRef = useRef(revisions)
  useEffect(() => { revisionsRef.current = revisions }, [revisions])

  useEffect(() => { save(STORAGE_KEYS.subjects, subjects) }, [subjects])
  useEffect(() => { save(STORAGE_KEYS.topics, topics) }, [topics])
  useEffect(() => { save(STORAGE_KEYS.tasks, tasks) }, [tasks])
  useEffect(() => { save(STORAGE_KEYS.revisions, revisions) }, [revisions])

  // ── Revisions (defined first so addTopic/updateTopic can reference it) ──
  const scheduleRevision = useCallback((topic) => {
    // Use ref to avoid stale closure
    const existing = revisionsRef.current.find(r => r.topicId === topic.id)
    if (existing) return
    const rev = {
      id: genId(),
      topicId: topic.id,
      topicName: topic.name,
      subjectId: topic.subjectId,
      revisionDate: addDays(new Date(), 3).toISOString(),
      completed: false,
    }
    setRevisions(prev => [...prev, rev])
  }, [])

  const addRevision = useCallback((data) => {
    const rev = { id: genId(), completed: false, ...data }
    setRevisions(prev => [...prev, rev])
    toast.success('Revision scheduled!')
    return rev
  }, [])

  const updateRevision = useCallback((id, data) => {
    setRevisions(prev => prev.map(r => r.id === id ? { ...r, ...data } : r))
  }, [])

  const deleteRevision = useCallback((id) => {
    setRevisions(prev => prev.filter(r => r.id !== id))
    toast.success('Revision removed.')
  }, [])

  const toggleRevisionDone = useCallback((id) => {
    setRevisions(prev => prev.map(r => r.id === id ? { ...r, completed: !r.completed } : r))
  }, [])

  // ── Subjects ──────────────────────────────────────────────
  const addSubject = useCallback((data) => {
    const subject = { id: genId(), ...data }
    setSubjects(prev => [...prev, subject])
    toast.success(`Subject "${data.name}" created!`)
    return subject
  }, [])

  const updateSubject = useCallback((id, data) => {
    setSubjects(prev => prev.map(s => s.id === id ? { ...s, ...data } : s))
    toast.success('Subject updated!')
  }, [])

  const deleteSubject = useCallback((id) => {
    setSubjects(prev => prev.filter(s => s.id !== id))
    setTopics(prev => prev.filter(t => t.subjectId !== id))
    setTasks(prev => prev.filter(t => t.subject !== id))
    setRevisions(prev => prev.filter(r => r.subjectId !== id))
    toast.success('Subject deleted.')
  }, [])

  // ── Topics ────────────────────────────────────────────────
  const addTopic = useCallback((data) => {
    const topic = { id: genId(), ...data }
    setTopics(prev => [...prev, topic])
    if (data.status === 'Completed') {
      scheduleRevision(topic)
    }
    toast.success(`Topic "${data.name}" added!`)
    return topic
  }, [scheduleRevision])

  const updateTopic = useCallback((id, data) => {
    setTopics(prev => {
      return prev.map(t => {
        if (t.id !== id) return t
        const updated = { ...t, ...data }
        if (data.status === 'Completed' && t.status !== 'Completed') {
          scheduleRevision(updated)
        }
        return updated
      })
    })
    toast.success('Topic updated!')
  }, [scheduleRevision])

  const deleteTopic = useCallback((id) => {
    setTopics(prev => prev.filter(t => t.id !== id))
    setRevisions(prev => prev.filter(r => r.topicId !== id))
    toast.success('Topic deleted.')
  }, [])

  // ── Tasks ─────────────────────────────────────────────────
  const addTask = useCallback((data) => {
    const task = { id: genId(), ...data }
    setTasks(prev => [...prev, task])
    toast.success(`Task "${data.title}" created!`)
    return task
  }, [])

  const updateTask = useCallback((id, data) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...data } : t))
    toast.success('Task updated!')
  }, [])

  const deleteTask = useCallback((id) => {
    setTasks(prev => prev.filter(t => t.id !== id))
    toast.success('Task deleted.')
  }, [])

  const toggleTaskStatus = useCallback((id) => {
    setTasks(prev => prev.map(t => {
      if (t.id !== id) return t
      const newStatus = t.status === 'Completed' ? 'Pending' : 'Completed'
      return { ...t, status: newStatus }
    }))
  }, [])

  // ── Progress helpers ──────────────────────────────────────
  const getTaskStatus = useCallback((task) => {
    if (task.status === 'Completed') return 'Completed'
    if (task.status === 'Revision') return 'Revision'
    if (task.deadline && isPast(parseISO(task.deadline)) && !isToday(parseISO(task.deadline))) return 'Overdue'
    return 'Pending'
  }, [])

  const getSubjectProgress = useCallback((subjectId) => {
    const subTopics = topics.filter(t => t.subjectId === subjectId)
    if (!subTopics.length) return 0
    const done = subTopics.filter(t => t.status === 'Completed').length
    return Math.round((done / subTopics.length) * 100)
  }, [topics])

  const stats = {
    totalTasks: tasks.length,
    completedTasks: tasks.filter(t => t.status === 'Completed').length,
    pendingTasks: tasks.filter(t => t.status === 'Pending').length,
    overdueTasks: tasks.filter(t => {
      if (t.status === 'Completed') return false
      return t.deadline && isPast(parseISO(t.deadline)) && !isToday(parseISO(t.deadline))
    }).length,
    revisionTasks: revisions.filter(r => !r.completed).length,
    totalSubjects: subjects.length,
    totalTopics: topics.length,
    completedTopics: topics.filter(t => t.status === 'Completed').length,
  }

  const value = {
    subjects, topics, tasks, revisions,
    addSubject, updateSubject, deleteSubject,
    addTopic, updateTopic, deleteTopic,
    addTask, updateTask, deleteTask, toggleTaskStatus,
    addRevision, updateRevision, deleteRevision, toggleRevisionDone, scheduleRevision,
    getTaskStatus, getSubjectProgress,
    stats,
  }

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>
}

export function useStudy() {
  const ctx = useContext(StudyContext)
  if (!ctx) throw new Error('useStudy must be used within StudyProvider')
  return ctx
}
