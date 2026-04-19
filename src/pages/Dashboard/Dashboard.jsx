import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  RiTaskLine, RiCheckboxCircleLine, RiTimeLine, RiCalendarCheckLine,
  RiBookOpenLine, RiArrowRightLine, RiRefreshLine,
} from 'react-icons/ri'
import { useNavigate } from 'react-router-dom'
import { useStudy } from '../../context/StudyContext'
import { useProgress } from '../../hooks/useProgress'
import {
  SubjectProgressChart, TaskStatusPieChart,
  WeeklyProductivityChart, DifficultyChart,
} from '../../components/ProgressChart/ProgressChart'
import RevisionList from '../../components/RevisionList/RevisionList'
import { fetchMotivationalQuote } from '../../services/aiService'
import { formatRelative, getDeadlineColor } from '../../utils/helpers'
import './Dashboard.css'

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.35 } }),
}

export default function Dashboard() {
  const { stats, tasks, revisions } = useStudy()
  const progress = useProgress()
  const navigate = useNavigate()
  const [quote, setQuote] = useState(null)
  const [quoteLoading, setQuoteLoading] = useState(false)

  const loadQuote = async () => {
    setQuoteLoading(true)
    try {
      const q = await fetchMotivationalQuote()
      setQuote(q)
    } finally {
      setQuoteLoading(false)
    }
  }

  useEffect(() => { loadQuote() }, [])

  const upcomingTasks = tasks
    .filter(t => t.status !== 'Completed')
    .filter(t => t.deadline)
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 5)

  const upcomingRevisions = revisions
    .filter(r => !r.completed)
    .sort((a, b) => new Date(a.revisionDate) - new Date(b.revisionDate))
    .slice(0, 4)

  const statCards = [
    {
      label: 'Total Tasks',
      value: stats.totalTasks,
      icon: RiTaskLine,
      color: '#6366f1',
      bg: 'rgba(99,102,241,0.15)',
      sub: `${stats.completedTasks} completed`,
    },
    {
      label: 'Completed',
      value: stats.completedTasks,
      icon: RiCheckboxCircleLine,
      color: '#10b981',
      bg: 'rgba(16,185,129,0.15)',
      sub: `${progress.completionPercentage}% done`,
    },
    {
      label: 'Overdue',
      value: stats.overdueTasks,
      icon: RiTimeLine,
      color: '#ef4444',
      bg: 'rgba(239,68,68,0.15)',
      sub: 'Need attention',
    },
    {
      label: 'Revisions Due',
      value: stats.revisionTasks,
      icon: RiCalendarCheckLine,
      color: '#f59e0b',
      bg: 'rgba(245,158,11,0.15)',
      sub: 'Scheduled',
    },
  ]

  return (
    <div className="dashboard">
      {/* Welcome Banner */}
      <motion.div
        className="dashboard-welcome"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="dashboard-welcome-text">
          <h2>Welcome back, Student! 🎓</h2>
          <p>
            You have <strong style={{ color: 'var(--warning)' }}>{stats.pendingTasks} pending tasks</strong>
            {stats.overdueTasks > 0 && (
              <> and <strong style={{ color: 'var(--danger)' }}>{stats.overdueTasks} overdue</strong></>
            )}. Keep going!
          </p>
        </div>
        <div className="dashboard-quote">
          {quoteLoading ? (
            <div className="spinner" />
          ) : quote ? (
            <>
              <div className="dashboard-quote-text">"{quote.content}"</div>
              <div className="dashboard-quote-author">— {quote.author}</div>
            </>
          ) : null}
          <button
            className="btn btn-sm btn-secondary"
            style={{ marginTop: '0.5rem' }}
            onClick={loadQuote}
            disabled={quoteLoading}
          >
            <RiRefreshLine size={13} /> New Quote
          </button>
        </div>
      </motion.div>

      {/* Stat Cards */}
      <div className="stat-cards">
        {statCards.map((s, i) => (
          <motion.div
            key={s.label}
            className="stat-card"
            custom={i}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
          >
            <div className="stat-card-icon" style={{ background: s.bg }}>
              <s.icon size={24} style={{ color: s.color }} />
            </div>
            <div className="stat-card-body">
              <div className="stat-card-value" style={{ color: s.color }}>{s.value}</div>
              <div className="stat-card-label">{s.label}</div>
              <div className="stat-card-sub">{s.sub}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="dashboard-grid" style={{ marginBottom: '1rem' }}>
        <motion.div className="chart-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <div className="chart-card-header">
            <div>
              <div className="chart-card-title">Subject Progress</div>
              <div className="chart-card-sub">Completion by subject</div>
            </div>
            <button className="btn btn-sm btn-secondary" onClick={() => navigate('/subjects')}>
              View All <RiArrowRightLine size={13} />
            </button>
          </div>
          <SubjectProgressChart data={progress.subjectProgressData} />
        </motion.div>

        <motion.div className="chart-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}>
          <div className="chart-card-header">
            <div>
              <div className="chart-card-title">Task Distribution</div>
              <div className="chart-card-sub">Status breakdown</div>
            </div>
          </div>
          <TaskStatusPieChart data={progress.taskStatusData} />
        </motion.div>
      </div>

      {/* Charts Row 2 */}
      <div className="dashboard-grid-3" style={{ marginBottom: '1rem' }}>
        <motion.div className="chart-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          <div className="chart-card-header">
            <div>
              <div className="chart-card-title">Weekly Activity</div>
              <div className="chart-card-sub">Tasks this week</div>
            </div>
          </div>
          <WeeklyProductivityChart data={progress.weeklyData} />
        </motion.div>

        <motion.div className="chart-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }}>
          <div className="chart-card-header">
            <div>
              <div className="chart-card-title">Topic Difficulty</div>
              <div className="chart-card-sub">Distribution</div>
            </div>
          </div>
          <DifficultyChart data={progress.difficultyData} />
        </motion.div>

        <motion.div className="chart-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
          <div className="chart-card-header">
            <div>
              <div className="chart-card-title">Overall Progress</div>
              <div className="chart-card-sub">Completion rates</div>
            </div>
          </div>
          <div className="overall-progress">
            <div className="overall-progress-row">
              <div className="overall-progress-label">
                <span>Tasks</span>
                <span className="overall-progress-pct" style={{ color: 'var(--success)' }}>
                  {progress.completionPercentage}%
                </span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progress.completionPercentage}%`, background: 'var(--success)' }} />
              </div>
            </div>
            <div className="overall-progress-row">
              <div className="overall-progress-label">
                <span>Topics</span>
                <span className="overall-progress-pct" style={{ color: 'var(--primary)' }}>
                  {progress.topicCompletionPercentage}%
                </span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progress.topicCompletionPercentage}%`, background: 'var(--primary)' }} />
              </div>
            </div>
            <div style={{ marginTop: '0.5rem' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Subjects</div>
              {progress.subjectProgressData.slice(0, 3).map(s => (
                <div key={s.name} className="overall-progress-row" style={{ marginBottom: '0.4rem' }}>
                  <div className="overall-progress-label">
                    <span style={{ fontSize: '0.75rem' }}>{s.name}</span>
                    <span style={{ fontSize: '0.75rem', color: s.color, fontWeight: 600 }}>{s.progress}%</span>
                  </div>
                  <div className="progress-bar" style={{ height: '4px' }}>
                    <div className="progress-fill" style={{ width: `${s.progress}%`, background: s.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom Row */}
      <div className="dashboard-grid">
        <motion.div className="chart-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }}>
          <div className="chart-card-header">
            <div>
              <div className="chart-card-title">Upcoming Tasks</div>
              <div className="chart-card-sub">Next deadlines</div>
            </div>
            <button className="btn btn-sm btn-secondary" onClick={() => navigate('/tasks')}>
              All Tasks <RiArrowRightLine size={13} />
            </button>
          </div>
          {upcomingTasks.length === 0 ? (
            <div className="empty-state" style={{ padding: '1.5rem' }}>
              <RiTaskLine size={28} />
              <p>No upcoming tasks</p>
            </div>
          ) : (
            <div className="upcoming-list">
              {upcomingTasks.map(t => (
                <div key={t.id} className="upcoming-item">
                  <div
                    className="upcoming-dot"
                    style={{ background: t.priority === 'High' ? 'var(--danger)' : t.priority === 'Medium' ? 'var(--warning)' : 'var(--success)' }}
                  />
                  <span className="upcoming-title">{t.title}</span>
                  <span className="upcoming-deadline" style={{ color: getDeadlineColor(t.deadline, t.status) }}>
                    {formatRelative(t.deadline)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        <motion.div className="chart-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
          <div className="chart-card-header">
            <div>
              <div className="chart-card-title">Revision Reminders</div>
              <div className="chart-card-sub">Scheduled sessions</div>
            </div>
            <button className="btn btn-sm btn-secondary" onClick={() => navigate('/revision')}>
              Planner <RiArrowRightLine size={13} />
            </button>
          </div>
          <RevisionList revisions={upcomingRevisions} showDelete={false} />
        </motion.div>
      </div>
    </div>
  )
}
