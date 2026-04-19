import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { RiAddLine, RiCloseLine, RiSearchLine, RiFilterLine, RiSortAsc } from 'react-icons/ri'
import TaskCard from '../../components/TaskCard/TaskCard'
import { useTasks } from '../../hooks/useTasks'
import { useStudy } from '../../context/StudyContext'
import { PRIORITY_OPTIONS, TASK_STATUS_OPTIONS } from '../../utils/helpers'
import './Tasks.css'

const taskSchema = yup.object({
  title: yup.string().required('Task title is required').min(3, 'Too short'),
  subject: yup.string(),
  topic: yup.string(),
  deadline: yup.string(),
  priority: yup.string().required(),
  status: yup.string().required(),
})

export default function Tasks() {
  const {
    tasks, tabCounts,
    search, setSearch,
    filterSubject, setFilterSubject,
    filterPriority, setFilterPriority,
    filterStatus, setFilterStatus,
    sortBy, setSortBy,
    activeTab, setActiveTab,
    addTask, updateTask, deleteTask, toggleTaskStatus,
  } = useTasks()

  const { subjects, topics } = useStudy()
  const [showModal, setShowModal] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [showFilters, setShowFilters] = useState(false)

  const form = useForm({
    resolver: yupResolver(taskSchema),
    defaultValues: { title: '', subject: '', topic: '', deadline: '', priority: 'Medium', status: 'Pending' },
  })

  const watchSubject = form.watch('subject')
  const subjectTopics = topics.filter(t => t.subjectId === watchSubject)

  const openModal = (task = null) => {
    setEditingTask(task)
    if (task) {
      form.reset({
        title: task.title,
        subject: task.subject || '',
        topic: task.topic || '',
        deadline: task.deadline ? task.deadline.slice(0, 10) : '',
        priority: task.priority,
        status: task.status,
      })
    } else {
      form.reset({ title: '', subject: '', topic: '', deadline: '', priority: 'Medium', status: 'Pending' })
    }
    setShowModal(true)
  }

  const handleSubmit = (data) => {
    // Parse date as local date to avoid timezone shift
    let deadline = null
    if (data.deadline) {
      const [y, m, d] = data.deadline.split('-').map(Number)
      deadline = new Date(y, m - 1, d, 23, 59, 59).toISOString()
    }
    const payload = { ...data, deadline }
    if (editingTask) {
      updateTask(editingTask.id, payload)
    } else {
      addTask(payload)
    }
    setShowModal(false)
  }

  const handleDelete = (id) => {
    if (window.confirm('Delete this task?')) deleteTask(id)
  }

  const TABS = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: 'Pending' },
    { key: 'completed', label: 'Completed' },
    { key: 'overdue', label: 'Overdue' },
    { key: 'revision', label: 'Revision' },
  ]

  return (
    <div className="tasks-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Study Tasks</h1>
          <p className="page-subtitle">{tabCounts.all} tasks · {tabCounts.completed} completed</p>
        </div>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <RiAddLine size={16} /> Add Task
        </button>
      </div>

      {/* Tabs */}
      <div className="tabs" style={{ marginBottom: '1rem' }}>
        {TABS.map(t => (
          <button
            key={t.key}
            className={`tab ${activeTab === t.key ? 'active' : ''}`}
            onClick={() => setActiveTab(t.key)}
          >
            {t.label}
            <span className="tab-count">{tabCounts[t.key]}</span>
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="tasks-toolbar">
        <div className="searchbar-input-row" style={{ flex: 1, minWidth: 200 }}>
          <RiSearchLine size={16} style={{ color: 'var(--text-muted)' }} />
          <input
            className="searchbar-input"
            placeholder="Search tasks…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button className="searchbar-clear" onClick={() => setSearch('')}>
              <RiCloseLine size={15} />
            </button>
          )}
        </div>

        <button
          className={`btn btn-secondary ${showFilters ? 'btn-primary' : ''}`}
          onClick={() => setShowFilters(f => !f)}
        >
          <RiFilterLine size={15} /> Filters
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <RiSortAsc size={15} style={{ color: 'var(--text-muted)' }} />
          <select className="filter-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="deadline">Sort: Deadline</option>
            <option value="priority">Sort: Priority</option>
            <option value="subject">Sort: Subject</option>
          </select>
        </div>
      </div>

      {/* Filters */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            className="tasks-filters"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <span className="tasks-filters-label">Filter:</span>

            <select className="filter-select" value={filterSubject} onChange={e => setFilterSubject(e.target.value)}>
              <option value="all">All Subjects</option>
              {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>

            <select className="filter-select" value={filterPriority} onChange={e => setFilterPriority(e.target.value)}>
              <option value="all">All Priorities</option>
              {PRIORITY_OPTIONS.map(p => <option key={p}>{p}</option>)}
            </select>

            <select className="filter-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="all">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
              <option value="Overdue">Overdue</option>
            </select>

            <button className="btn btn-sm btn-secondary" onClick={() => {
              setFilterSubject('all'); setFilterPriority('all'); setFilterStatus('all')
            }}>
              Clear
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Task List */}
      <div className="tasks-count">{tasks.length} task{tasks.length !== 1 ? 's' : ''} shown</div>

      <div className="tasks-list">
        {tasks.length === 0 ? (
          <div className="empty-state card">
            <RiAddLine size={32} />
            <h3>No tasks found</h3>
            <p>Add a task or adjust your filters</p>
            <button className="btn btn-primary btn-sm" onClick={() => openModal()}>
              <RiAddLine size={14} /> Add Task
            </button>
          </div>
        ) : (
          <AnimatePresence>
            {tasks.map(task => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -10 }}
                layout
              >
                <TaskCard
                  task={task}
                  onEdit={openModal}
                  onDelete={handleDelete}
                  onToggle={toggleTaskStatus}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Task Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="modal" initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}>
              <div className="modal-header">
                <h2 className="modal-title">{editingTask ? 'Edit Task' : 'Add Task'}</h2>
                <button className="btn btn-icon btn-secondary" onClick={() => setShowModal(false)} type="button">
                  <RiCloseLine size={18} />
                </button>
              </div>

              <form onSubmit={form.handleSubmit(handleSubmit)}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Task Title *</label>
                    <input className="form-input" placeholder="e.g. Solve 10 binary tree problems" {...form.register('title')} />
                    {form.formState.errors.title && (
                      <span className="form-error">{form.formState.errors.title.message}</span>
                    )}
                  </div>

                  <div className="grid-2">
                    <div className="form-group">
                      <label className="form-label">Subject</label>
                      <select className="form-select" {...form.register('subject')}>
                        <option value="">Select subject</option>
                        {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Topic</label>
                      <select className="form-select" {...form.register('topic')}>
                        <option value="">Select topic</option>
                        {subjectTopics.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="grid-2">
                    <div className="form-group">
                      <label className="form-label">Deadline</label>
                      <input type="date" className="form-input" {...form.register('deadline')} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Priority *</label>
                      <select className="form-select" {...form.register('priority')}>
                        {PRIORITY_OPTIONS.map(p => <option key={p}>{p}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Status *</label>
                    <select className="form-select" {...form.register('status')}>
                      {TASK_STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">
                    {editingTask ? 'Update' : 'Create'} Task
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
