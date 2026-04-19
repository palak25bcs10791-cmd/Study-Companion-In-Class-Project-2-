import React from 'react'
import { RiCheckLine, RiCalendarLine, RiDeleteBinLine, RiBookOpenLine } from 'react-icons/ri'
import { formatDate, formatRelative } from '../../utils/helpers'
import { useStudy } from '../../context/StudyContext'
import './RevisionList.css'

export default function RevisionList({ revisions, showDelete = true }) {
  const { toggleRevisionDone, deleteRevision, subjects } = useStudy()

  if (!revisions?.length) {
    return (
      <div className="empty-state">
        <RiCalendarLine size={32} />
        <h3>No revisions scheduled</h3>
        <p>Complete topics to auto-schedule revisions</p>
      </div>
    )
  }

  return (
    <div className="revision-list">
      {revisions.map(rev => {
        const subject = subjects.find(s => s.id === rev.subjectId)
        return (
          <div key={rev.id} className={`revision-item ${rev.completed ? 'revision-item-done' : ''}`}>
            <button
              className={`revision-check ${rev.completed ? 'revision-check-done' : ''}`}
              onClick={() => toggleRevisionDone(rev.id)}
            >
              {rev.completed && <RiCheckLine size={12} />}
            </button>

            <div className="revision-item-body">
              <div className="revision-topic">{rev.topicName}</div>
              <div className="revision-meta">
                {subject && (
                  <span style={{ color: subject.color, display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                    <RiBookOpenLine size={11} />
                    {subject.name}
                  </span>
                )}
                <span className="revision-date-chip">
                  <RiCalendarLine size={11} />
                  {formatDate(rev.revisionDate)} · {formatRelative(rev.revisionDate)}
                </span>
              </div>
            </div>

            {showDelete && (
              <button
                className="btn btn-icon btn-danger btn-sm revision-delete"
                onClick={() => deleteRevision(rev.id)}
              >
                <RiDeleteBinLine size={13} />
              </button>
            )}
          </div>
        )
      })}
    </div>
  )
}
