import React from 'react'
import { RiEditLine, RiDeleteBinLine, RiBookOpenLine } from 'react-icons/ri'
import { getInitials } from '../../utils/helpers'
import './SubjectCard.css'

export default function SubjectCard({ subject, topicCount, progress, selected, onClick, onEdit, onDelete }) {
  return (
    <div
      className={`subject-card ${selected ? 'selected' : ''}`}
      onClick={onClick}
    >
      <div className="subject-card-top" style={{ background: subject.color }} />
      <div className="subject-card-body">
        <div className="subject-card-header">
          <div
            className="subject-card-icon"
            style={{ background: subject.color }}
          >
            {getInitials(subject.name)}
          </div>
          <div className="subject-card-actions">
            <button
              className="btn btn-icon btn-secondary btn-sm"
              onClick={e => { e.stopPropagation(); onEdit?.() }}
              title="Edit"
            >
              <RiEditLine size={14} />
            </button>
            <button
              className="btn btn-icon btn-danger btn-sm"
              onClick={e => { e.stopPropagation(); onDelete?.() }}
              title="Delete"
            >
              <RiDeleteBinLine size={14} />
            </button>
          </div>
        </div>

        <div className="subject-card-name">{subject.name}</div>
        {subject.description && (
          <div className="subject-card-desc">{subject.description}</div>
        )}

        <div className="subject-card-progress">
          <div className="subject-card-progress-label">
            <span>Progress</span>
            <span style={{ color: subject.color, fontWeight: 600 }}>{progress}%</span>
          </div>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress}%`, background: subject.color }}
            />
          </div>
        </div>

        <div className="subject-card-footer">
          <div className="subject-card-topic-count">
            <RiBookOpenLine size={13} />
            <span>{topicCount} topic{topicCount !== 1 ? 's' : ''}</span>
          </div>
          <span style={{ color: subject.color, fontSize: '0.72rem', fontWeight: 600 }}>
            {progress === 100 ? '✓ Complete' : progress > 0 ? 'In Progress' : 'Not Started'}
          </span>
        </div>
      </div>
    </div>
  )
}
