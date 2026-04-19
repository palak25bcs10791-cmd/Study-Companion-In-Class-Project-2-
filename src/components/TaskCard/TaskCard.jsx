import React from 'react'
import { RiEditLine, RiDeleteBinLine, RiCheckLine, RiTimeLine, RiFlag2Line } from 'react-icons/ri'
import { formatRelative, getDeadlineColor } from '../../utils/helpers'
import { useStudy } from '../../context/StudyContext'
import './TaskCard.css'

const PRIORITY_BADGE = { High: 'badge-high', Medium: 'badge-medium', Low: 'badge-low' }
const STATUS_BADGE = {
  Completed: 'badge-completed',
  Pending: 'badge-pending',
  Overdue: 'badge-overdue',
  Revision: 'badge-needs-revision',
}

export default function TaskCard({ task, onEdit, onDelete, onToggle }) {
  const { subjects, topics } = useStudy()
  const subject = subjects.find(s => s.id === task.subject)
  const topic = topics.find(t => t.id === task.topic)

  const displayStatus = task.computedStatus || task.status
  const statusClass = STATUS_BADGE[displayStatus] || 'badge-pending'
  const priorityClass = PRIORITY_BADGE[task.priority] || 'badge-medium'
  const isCompleted = task.status === 'Completed'
  const isOverdue = displayStatus === 'Overdue'

  return (
    <div className={`task-card ${isCompleted ? 'task-card-done' : ''} ${isOverdue ? 'task-card-overdue' : ''}`}>
      {/* Checkbox */}
      <button
        className={`task-check ${isCompleted ? 'task-check-done' : ''}`}
        onClick={() => onToggle?.(task.id)}
        title={isCompleted ? 'Mark as pending' : 'Mark as complete'}
        type="button"
      >
        {isCompleted && <RiCheckLine size={11} />}
      </button>

      {/* Body */}
      <div className="task-card-body">
        <div className="task-card-title">{task.title}</div>

        <div className="task-card-meta">
          {subject && (
            <span className="task-meta-chip" style={{ borderColor: subject.color, color: subject.color }}>
              {subject.name}
            </span>
          )}
          {topic && (
            <span className="task-meta-chip">{topic.name}</span>
          )}
        </div>

        <div className="task-card-footer">
          <div className="task-card-badges">
            <span className={`badge ${priorityClass}`}>
              <RiFlag2Line size={10} />
              {task.priority}
            </span>
            <span className={`badge ${statusClass}`}>{displayStatus}</span>
          </div>
          {task.deadline && (
            <div className="task-deadline" style={{ color: getDeadlineColor(task.deadline, task.status) }}>
              <RiTimeLine size={12} />
              <span>{formatRelative(task.deadline)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="task-card-actions">
        <button
          className="btn btn-icon btn-secondary btn-sm"
          onClick={() => onEdit?.(task)}
          title="Edit task"
          type="button"
        >
          <RiEditLine size={14} />
        </button>
        <button
          className="btn btn-icon btn-danger btn-sm"
          onClick={() => onDelete?.(task.id)}
          title="Delete task"
          type="button"
        >
          <RiDeleteBinLine size={14} />
        </button>
      </div>
    </div>
  )
}
