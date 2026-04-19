import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import {
  RiAddLine, RiBookOpenLine, RiSearchLine, RiCloseLine,
  RiEditLine, RiDeleteBinLine,
} from 'react-icons/ri'
import SubjectCard from '../../components/SubjectCard/SubjectCard'
import { useSubjects } from '../../hooks/useSubjects'
import {
  SUBJECT_COLORS, DIFFICULTY_OPTIONS, STATUS_OPTIONS, getBadgeClass,
} from '../../utils/helpers'
import './Subjects.css'

const subjectSchema = yup.object({
  name: yup.string().required('Subject name is required').min(2, 'Too short'),
  description: yup.string().optional(),
})

const topicSchema = yup.object({
  name: yup.string().required('Topic name is required').min(2, 'Too short'),
  difficulty: yup.string().required('Select difficulty'),
  status: yup.string().required('Select status'),
  notes: yup.string(),
})

export default function Subjects() {
  const {
    subjects, topics, filteredTopics,
    search, setSearch,
    selectedSubject, setSelectedSubject,
    addSubject, updateSubject, deleteSubject,
    addTopic, updateTopic, deleteTopic,
    getTopicsForSubject, getSubjectProgress,
  } = useSubjects()

  const [showSubjectModal, setShowSubjectModal] = useState(false)
  const [showTopicModal, setShowTopicModal] = useState(false)
  const [editingSubject, setEditingSubject] = useState(null)
  const [editingTopic, setEditingTopic] = useState(null)
  const [selectedColor, setSelectedColor] = useState(SUBJECT_COLORS[0])

  const subjectForm = useForm({
    resolver: yupResolver(subjectSchema),
    defaultValues: { name: '', description: '' },
  })

  const topicForm = useForm({
    resolver: yupResolver(topicSchema),
    defaultValues: { name: '', difficulty: 'Medium', status: 'Not Started', notes: '' },
  })

  const openSubjectModal = (subject = null) => {
    setEditingSubject(subject)
    if (subject) {
      subjectForm.reset({ name: subject.name, description: subject.description || '' })
      setSelectedColor(subject.color)
    } else {
      subjectForm.reset({ name: '', description: '' })
      setSelectedColor(SUBJECT_COLORS[0])
    }
    setShowSubjectModal(true)
  }

  const openTopicModal = (topic = null) => {
    setEditingTopic(topic)
    if (topic) {
      topicForm.reset({ name: topic.name, difficulty: topic.difficulty, status: topic.status, notes: topic.notes || '' })
    } else {
      topicForm.reset({ name: '', difficulty: 'Medium', status: 'Not Started', notes: '' })
    }
    setShowTopicModal(true)
  }

  const handleSubjectSubmit = (data) => {
    const payload = { ...data, color: selectedColor }
    if (editingSubject) {
      updateSubject(editingSubject.id, payload)
    } else {
      addSubject(payload)
    }
    setShowSubjectModal(false)
  }

  const handleTopicSubmit = (data) => {
    if (!selectedSubject) return
    if (editingTopic) {
      updateTopic(editingTopic.id, data)
    } else {
      addTopic({ ...data, subjectId: selectedSubject })
    }
    setShowTopicModal(false)
  }

  const handleDeleteSubject = (id) => {
    if (window.confirm('Delete this subject and all its topics?')) {
      deleteSubject(id)
      if (selectedSubject === id) setSelectedSubject(null)
    }
  }

  const handleDeleteTopic = (id) => {
    if (window.confirm('Delete this topic?')) deleteTopic(id)
  }

  const currentSubject = subjects.find(s => s.id === selectedSubject)
  const displayTopics = selectedSubject ? filteredTopics : []

  return (
    <div className="subjects-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Subjects & Topics</h1>
          <p className="page-subtitle">{subjects.length} subjects · {topics.length} topics total</p>
        </div>
        <button className="btn btn-primary" onClick={() => openSubjectModal()}>
          <RiAddLine size={16} /> Add Subject
        </button>
      </div>

      {/* Search */}
      <div style={{ marginBottom: '1.25rem' }}>
        <div className="searchbar-input-row" style={{ maxWidth: 400 }}>
          <RiSearchLine size={16} style={{ color: 'var(--text-muted)' }} />
          <input
            className="searchbar-input"
            placeholder="Search subjects and topics…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button className="searchbar-clear" onClick={() => setSearch('')}>
              <RiCloseLine size={15} />
            </button>
          )}
        </div>
      </div>

      <div className="subjects-layout">
        {/* Subjects Panel */}
        <div className="subjects-panel">
          <div className="subjects-panel-header">
            <span className="subjects-panel-title">Subjects ({subjects.length})</span>
          </div>
          <div className="subjects-grid">
            {subjects.length === 0 ? (
              <div className="empty-state">
                <RiBookOpenLine size={32} />
                <h3>No subjects yet</h3>
                <p>Add your first subject to get started</p>
                <button className="btn btn-primary btn-sm" onClick={() => openSubjectModal()}>
                  <RiAddLine size={14} /> Add Subject
                </button>
              </div>
            ) : (
              subjects.map(s => (
                <motion.div key={s.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                  <SubjectCard
                    subject={s}
                    topicCount={getTopicsForSubject(s.id).length}
                    progress={getSubjectProgress(s.id)}
                    selected={selectedSubject === s.id}
                    onClick={() => setSelectedSubject(selectedSubject === s.id ? null : s.id)}
                    onEdit={() => openSubjectModal(s)}
                    onDelete={() => handleDeleteSubject(s.id)}
                  />
                </motion.div>
              ))
            )}
          </div>
        </div>

        {/* Topics Panel */}
        <div className="topics-panel">
          <div className="topics-panel-header">
            <div>
              <span className="topics-panel-title">
                {currentSubject ? `${currentSubject.name} — Topics` : 'Topics'}
              </span>
              {currentSubject && (
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
                  {displayTopics.length} topic{displayTopics.length !== 1 ? 's' : ''}
                </div>
              )}
            </div>
            {selectedSubject && (
              <button className="btn btn-primary btn-sm" onClick={() => openTopicModal()}>
                <RiAddLine size={14} /> Add Topic
              </button>
            )}
          </div>

          <div className="topics-list">
            {!selectedSubject ? (
              <div className="empty-state">
                <RiBookOpenLine size={32} />
                <h3>Select a subject</h3>
                <p>Click a subject to view and manage its topics</p>
              </div>
            ) : displayTopics.length === 0 ? (
              <div className="empty-state">
                <RiBookOpenLine size={28} />
                <h3>No topics yet</h3>
                <p>Add topics to this subject</p>
                <button className="btn btn-primary btn-sm" onClick={() => openTopicModal()}>
                  <RiAddLine size={14} /> Add Topic
                </button>
              </div>
            ) : (
              <AnimatePresence>
                {displayTopics.map(t => (
                  <motion.div
                    key={t.id}
                    className="topic-item"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 8 }}
                    layout
                  >
                    <div className="topic-item-body">
                      <div className="topic-item-name">{t.name}</div>
                      <div className="topic-item-meta">
                        <span className={`badge ${getBadgeClass(t.difficulty)}`}>{t.difficulty}</span>
                        <span className={`badge ${getBadgeClass(t.status)}`}>{t.status}</span>
                      </div>
                      {t.notes && <div className="topic-item-notes">{t.notes}</div>}
                    </div>
                    <div className="topic-item-actions">
                      <button className="btn btn-icon btn-secondary btn-sm" onClick={() => openTopicModal(t)}>
                        <RiEditLine size={13} />
                      </button>
                      <button className="btn btn-icon btn-danger btn-sm" onClick={() => handleDeleteTopic(t.id)}>
                        <RiDeleteBinLine size={13} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>

      {/* Subject Modal */}
      <AnimatePresence>
        {showSubjectModal && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="modal" initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}>
              <div className="modal-header">
                <h2 className="modal-title">{editingSubject ? 'Edit Subject' : 'Add Subject'}</h2>
                <button className="btn btn-icon btn-secondary" onClick={() => setShowSubjectModal(false)} type="button">
                  <RiCloseLine size={18} />
                </button>
              </div>

              <form onSubmit={subjectForm.handleSubmit(handleSubjectSubmit)}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Subject Name *</label>
                    <input className="form-input" placeholder="e.g. Data Structures" {...subjectForm.register('name')} />
                    {subjectForm.formState.errors.name && (
                      <span className="form-error">{subjectForm.formState.errors.name.message}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Description</label>
                    <input className="form-input" placeholder="Brief description…" {...subjectForm.register('description')} />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Color Label</label>
                    <div className="color-picker">
                      {SUBJECT_COLORS.map(c => (
                        <div
                          key={c}
                          className={`color-swatch ${selectedColor === c ? 'selected' : ''}`}
                          style={{ background: c }}
                          onClick={() => setSelectedColor(c)}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowSubjectModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">
                    {editingSubject ? 'Update' : 'Create'} Subject
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Topic Modal */}
      <AnimatePresence>
        {showTopicModal && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="modal" initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}>
              <div className="modal-header">
                <h2 className="modal-title">{editingTopic ? 'Edit Topic' : 'Add Topic'}</h2>
                <button className="btn btn-icon btn-secondary" onClick={() => setShowTopicModal(false)} type="button">
                  <RiCloseLine size={18} />
                </button>
              </div>

              <form onSubmit={topicForm.handleSubmit(handleTopicSubmit)}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Topic Name *</label>
                    <input className="form-input" placeholder="e.g. Binary Trees" {...topicForm.register('name')} />
                    {topicForm.formState.errors.name && (
                      <span className="form-error">{topicForm.formState.errors.name.message}</span>
                    )}
                  </div>

                  <div className="grid-2">
                    <div className="form-group">
                      <label className="form-label">Difficulty *</label>
                      <select className="form-select" {...topicForm.register('difficulty')}>
                        {DIFFICULTY_OPTIONS.map(d => <option key={d}>{d}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Status *</label>
                      <select className="form-select" {...topicForm.register('status')}>
                        {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Notes</label>
                    <textarea className="form-textarea" placeholder="Add notes about this topic…" {...topicForm.register('notes')} />
                  </div>
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowTopicModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">
                    {editingTopic ? 'Update' : 'Add'} Topic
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
