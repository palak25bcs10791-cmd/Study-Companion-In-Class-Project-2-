import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import Calendar from 'react-calendar'
import 'react-calendar/dist/Calendar.css'
import { RiAddLine, RiCloseLine, RiCalendarCheckLine } from 'react-icons/ri'
import { format, parseISO, isSameDay } from 'date-fns'
import { useStudy } from '../../context/StudyContext'
import RevisionList from '../../components/RevisionList/RevisionList'
import './Revision.css'

const revisionSchema = yup.object({
  topicName: yup.string().required('Topic name is required'),
  subjectId: yup.string(),
  revisionDate: yup.string().required('Select a revision date'),
})

export default function Revision() {
  const { revisions, addRevision, subjects } = useStudy()
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [showModal, setShowModal] = useState(false)

  const form = useForm({
    resolver: yupResolver(revisionSchema),
    defaultValues: { topicName: '', subjectId: '', revisionDate: '' },
  })

  const handleSubmit = (data) => {
    // Parse as local date to avoid timezone shift
    const [y, m, d] = data.revisionDate.split('-').map(Number)
    const revisionDate = new Date(y, m - 1, d, 9, 0, 0).toISOString()
    addRevision({ ...data, revisionDate })
    setShowModal(false)
    form.reset()
  }

  // Dates that have revisions
  const revisionDates = revisions.map(r => parseISO(r.revisionDate))

  const tileContent = ({ date, view }) => {
    if (view !== 'month') return null
    const hasRevision = revisionDates.some(d => isSameDay(d, date))
    if (!hasRevision) return null
    return (
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2px' }}>
        <div style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--primary)' }} />
      </div>
    )
  }

  const selectedDateRevisions = revisions.filter(r =>
    isSameDay(parseISO(r.revisionDate), selectedDate)
  )

  const pendingRevisions = revisions.filter(r => !r.completed)
  const completedRevisions = revisions.filter(r => r.completed)
  const overdueRevisions = revisions.filter(r => {
    if (r.completed) return false
    return parseISO(r.revisionDate) < new Date()
  })

  return (
    <div className="revision-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Revision Planner</h1>
          <p className="page-subtitle">Schedule and track your revision sessions</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <RiAddLine size={16} /> Schedule Revision
        </button>
      </div>

      <div className="revision-layout">
        {/* Calendar */}
        <div className="revision-calendar-card">
          <div className="revision-calendar-title">
            <RiCalendarCheckLine size={16} style={{ marginRight: '0.4rem', verticalAlign: 'middle' }} />
            Revision Calendar
          </div>
          <Calendar
            onChange={setSelectedDate}
            value={selectedDate}
            tileContent={tileContent}
          />
          <div className="calendar-dot-legend">
            <div className="calendar-dot-legend-item">
              <div className="calendar-dot" style={{ background: 'var(--primary)' }} />
              <span>Has revision</span>
            </div>
          </div>

          {/* Selected date revisions */}
          {selectedDateRevisions.length > 0 && (
            <div style={{ marginTop: '1rem' }}>
              <div className="revision-section-title">
                {format(selectedDate, 'MMM d, yyyy')}
              </div>
              <RevisionList revisions={selectedDateRevisions} />
            </div>
          )}
          {selectedDateRevisions.length === 0 && (
            <div style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>
              No revisions on {format(selectedDate, 'MMM d')}
            </div>
          )}
        </div>

        {/* Revision List */}
        <div className="revision-list-card">
          <div className="revision-list-header">
            <div className="revision-list-title">All Revisions</div>
          </div>
          <div className="revision-list-body">
            {/* Stats */}
            <div className="revision-stats-row">
              <div className="revision-stat">
                <div className="revision-stat-val" style={{ color: 'var(--primary)' }}>{revisions.length}</div>
                <div className="revision-stat-label">Total</div>
              </div>
              <div className="revision-stat">
                <div className="revision-stat-val" style={{ color: 'var(--warning)' }}>{pendingRevisions.length}</div>
                <div className="revision-stat-label">Pending</div>
              </div>
              <div className="revision-stat">
                <div className="revision-stat-val" style={{ color: 'var(--success)' }}>{completedRevisions.length}</div>
                <div className="revision-stat-label">Done</div>
              </div>
            </div>

            {overdueRevisions.length > 0 && (
              <>
                <div className="revision-section-title" style={{ color: 'var(--danger)' }}>
                  ⚠ Overdue ({overdueRevisions.length})
                </div>
                <RevisionList revisions={overdueRevisions} />
              </>
            )}

            {pendingRevisions.filter(r => parseISO(r.revisionDate) >= new Date()).length > 0 && (
              <>
                <div className="revision-section-title">Upcoming</div>
                <RevisionList
                  revisions={pendingRevisions
                    .filter(r => parseISO(r.revisionDate) >= new Date())
                    .sort((a, b) => new Date(a.revisionDate) - new Date(b.revisionDate))}
                />
              </>
            )}

            {completedRevisions.length > 0 && (
              <>
                <div className="revision-section-title">Completed</div>
                <RevisionList revisions={completedRevisions} />
              </>
            )}

            {revisions.length === 0 && (
              <div className="empty-state">
                <RiCalendarCheckLine size={32} />
                <h3>No revisions scheduled</h3>
                <p>Complete topics or manually schedule revision sessions</p>
                <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
                  <RiAddLine size={14} /> Schedule Revision
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Revision Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="modal" initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}>
              <div className="modal-header">
                <h2 className="modal-title">Schedule Revision</h2>
                <button className="btn btn-icon btn-secondary" onClick={() => setShowModal(false)} type="button">
                  <RiCloseLine size={18} />
                </button>
              </div>

              <form onSubmit={form.handleSubmit(handleSubmit)}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Topic Name *</label>
                    <input className="form-input" placeholder="e.g. Binary Trees" {...form.register('topicName')} />
                    {form.formState.errors.topicName && (
                      <span className="form-error">{form.formState.errors.topicName.message}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Subject</label>
                    <select className="form-select" {...form.register('subjectId')}>
                      <option value="">Select subject (optional)</option>
                      {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Revision Date *</label>
                    <input type="date" className="form-input" {...form.register('revisionDate')} />
                    {form.formState.errors.revisionDate && (
                      <span className="form-error">{form.formState.errors.revisionDate.message}</span>
                    )}
                  </div>
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Schedule</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
