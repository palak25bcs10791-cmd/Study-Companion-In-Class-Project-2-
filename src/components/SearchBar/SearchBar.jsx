import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { RiSearchLine, RiCloseLine, RiTaskLine, RiBookOpenLine, RiFileTextLine } from 'react-icons/ri'
import { useStudy } from '../../context/StudyContext'
import { useDebounce } from '../../hooks/useDebounce'
import './SearchBar.css'

export default function SearchBar({ onClose }) {
  const { subjects, topics, tasks } = useStudy()
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounce(query, 250)
  const inputRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => { inputRef.current?.focus() }, [])

  const results = React.useMemo(() => {
    if (!debouncedQuery.trim()) return []
    const q = debouncedQuery.toLowerCase()
    const res = []

    tasks.filter(t => t.title.toLowerCase().includes(q)).slice(0, 3).forEach(t => {
      res.push({ type: 'task', label: t.title, sub: `Task · ${t.priority}`, icon: RiTaskLine, route: '/tasks' })
    })

    topics.filter(t => t.name.toLowerCase().includes(q) || (t.notes && t.notes.toLowerCase().includes(q))).slice(0, 3).forEach(t => {
      const sub = subjects.find(s => s.id === t.subjectId)
      res.push({ type: 'topic', label: t.name, sub: `Topic · ${sub?.name || ''}`, icon: RiBookOpenLine, route: '/subjects' })
    })

    subjects.filter(s => s.name.toLowerCase().includes(q)).slice(0, 2).forEach(s => {
      res.push({ type: 'subject', label: s.name, sub: 'Subject', icon: RiFileTextLine, route: '/subjects' })
    })

    return res
  }, [debouncedQuery, tasks, topics, subjects])

  const handleSelect = (route) => {
    navigate(route)
    onClose?.()
  }

  return (
    <div className="searchbar-wrapper">
      <div className="searchbar-input-row">
        <RiSearchLine size={18} className="searchbar-icon" />
        <input
          ref={inputRef}
          className="searchbar-input"
          placeholder="Search tasks, topics, subjects…"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Escape' && onClose?.()}
        />
        {query && (
          <button className="searchbar-clear" onClick={() => setQuery('')}>
            <RiCloseLine size={16} />
          </button>
        )}
        {onClose && (
          <button className="btn btn-sm btn-secondary" onClick={onClose}>Close</button>
        )}
      </div>

      {debouncedQuery && (
        <div className="searchbar-results">
          {results.length === 0 ? (
            <div className="searchbar-empty">No results for "{debouncedQuery}"</div>
          ) : (
            results.map((r, i) => (
              <button key={i} className="searchbar-result-item" onClick={() => handleSelect(r.route)}>
                <r.icon size={16} className="searchbar-result-icon" />
                <div>
                  <div className="searchbar-result-label">{r.label}</div>
                  <div className="searchbar-result-sub">{r.sub}</div>
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}
