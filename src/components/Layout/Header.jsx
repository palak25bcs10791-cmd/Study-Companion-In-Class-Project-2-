import React, { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { RiMenuLine, RiSearchLine, RiNotification3Line } from 'react-icons/ri'
import { useStudy } from '../../context/StudyContext'
import SearchBar from '../SearchBar/SearchBar'
import './Header.css'

const PAGE_TITLES = {
  '/dashboard': { title: 'Dashboard', sub: 'Your study overview' },
  '/subjects': { title: 'Subjects & Topics', sub: 'Manage your learning material' },
  '/tasks': { title: 'Study Tasks', sub: 'Track your daily tasks' },
  '/revision': { title: 'Revision Planner', sub: 'Schedule your revisions' },
  '/ai-tools': { title: 'AI Assistant', sub: 'AI-powered study help' },
}

export default function Header({ onMenuClick }) {
  const location = useLocation()
  const { stats } = useStudy()
  const [showSearch, setShowSearch] = useState(false)
  const [time, setTime] = useState(new Date())

  const pageInfo = PAGE_TITLES[location.pathname] || { title: 'StudyAI', sub: '' }

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 60000)
    return () => clearInterval(t)
  }, [])

  const greeting = () => {
    const h = time.getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <header className="header">
      <div className="header-left">
        <button className="btn btn-icon btn-secondary header-menu" onClick={onMenuClick}>
          <RiMenuLine size={20} />
        </button>
        <div className="header-title-group">
          <h1 className="header-title">{pageInfo.title}</h1>
          <p className="header-sub">{pageInfo.sub}</p>
        </div>
      </div>

      <div className="header-right">
        <div className="header-greeting">
          <span>{greeting()}, Student 👋</span>
        </div>
        <button
          className="btn btn-icon btn-secondary"
          onClick={() => setShowSearch(s => !s)}
          title="Search"
        >
          <RiSearchLine size={18} />
        </button>
        <div className="header-notif">
          <button className="btn btn-icon btn-secondary" title="Notifications">
            <RiNotification3Line size={18} />
          </button>
          {stats.overdueTasks > 0 && (
            <span className="notif-dot">{stats.overdueTasks}</span>
          )}
        </div>
        <div className="header-avatar">
          <span>S</span>
        </div>
      </div>

      {showSearch && (
        <div className="header-search-overlay">
          <SearchBar onClose={() => setShowSearch(false)} />
        </div>
      )}
    </header>
  )
}
