import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  RiDashboardLine, RiBookOpenLine, RiTaskLine,
  RiCalendarCheckLine, RiRobot2Line, RiCloseLine,
  RiBrainLine, RiFlashlightLine,
} from 'react-icons/ri'
import { useStudy } from '../../context/StudyContext'
import './Sidebar.css'

const NAV_ITEMS = [
  { to: '/dashboard', icon: RiDashboardLine, label: 'Dashboard' },
  { to: '/subjects', icon: RiBookOpenLine, label: 'Subjects' },
  { to: '/tasks', icon: RiTaskLine, label: 'Tasks' },
  { to: '/revision', icon: RiCalendarCheckLine, label: 'Revision Planner' },
  { to: '/ai-tools', icon: RiRobot2Line, label: 'AI Assistant' },
]

export default function Sidebar({ isOpen, onClose }) {
  const { stats } = useStudy()

  return (
    <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <RiBrainLine size={22} />
        </div>
        <div>
          <div className="sidebar-logo-title">StudyAI</div>
          <div className="sidebar-logo-sub">Companion</div>
        </div>
        <button className="sidebar-close btn btn-icon btn-secondary" onClick={onClose}>
          <RiCloseLine size={18} />
        </button>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-nav-label">Navigation</div>
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <Icon size={18} />
            <span>{label}</span>
            {to === '/tasks' && stats.overdueTasks > 0 && (
              <span className="sidebar-badge">{stats.overdueTasks}</span>
            )}
            {to === '/revision' && stats.revisionTasks > 0 && (
              <span className="sidebar-badge sidebar-badge-purple">{stats.revisionTasks}</span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-stats">
        <div className="sidebar-stats-title">Quick Stats</div>
        <div className="sidebar-stat-row">
          <span>Subjects</span>
          <span className="sidebar-stat-val">{stats.totalSubjects}</span>
        </div>
        <div className="sidebar-stat-row">
          <span>Topics</span>
          <span className="sidebar-stat-val">{stats.totalTopics}</span>
        </div>
        <div className="sidebar-stat-row">
          <span>Tasks Done</span>
          <span className="sidebar-stat-val" style={{ color: 'var(--success)' }}>
            {stats.completedTasks}/{stats.totalTasks}
          </span>
        </div>
      </div>

      <div className="sidebar-footer">
        <RiFlashlightLine size={14} />
        <span>AI Powered Study</span>
      </div>
    </aside>
  )
}
