import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  RiRobot2Line, RiFileTextLine, RiQuestionLine, RiFlashlightLine,
  RiCalendarLine, RiFileCopyLine, RiCheckLine, RiKeyLine, RiEyeLine,
  RiEyeOffLine, RiHistoryLine,
} from 'react-icons/ri'
import { toast } from 'react-toastify'
import { useStudy } from '../../context/StudyContext'
import {
  generateSummary, generateQuestions, generateFlashcards, generateStudyPlan,
} from '../../services/aiService'
import './AITools.css'

const TOOLS = [
  {
    key: 'summary',
    label: 'Topic Summary',
    sub: 'Generate study summaries',
    icon: RiFileTextLine,
    color: '#6366f1',
    bg: 'rgba(99,102,241,0.15)',
  },
  {
    key: 'questions',
    label: 'Practice Questions',
    sub: 'Generate exam questions',
    icon: RiQuestionLine,
    color: '#8b5cf6',
    bg: 'rgba(139,92,246,0.15)',
  },
  {
    key: 'flashcards',
    label: 'Flashcards',
    sub: 'Create study flashcards',
    icon: RiFlashlightLine,
    color: '#06b6d4',
    bg: 'rgba(6,182,212,0.15)',
  },
  {
    key: 'studyplan',
    label: 'Study Plan',
    sub: 'Generate a study plan',
    icon: RiCalendarLine,
    color: '#10b981',
    bg: 'rgba(16,185,129,0.15)',
  },
]

function parseFlashcards(text) {
  const cards = []
  // Try structured CARD format first
  const regex = /CARD\s*\d+[:.]\s*\nFront:\s*(.+?)\nBack:\s*([\s\S]+?)(?=\nCARD\s*\d+|$)/gi
  let match
  while ((match = regex.exec(text)) !== null) {
    cards.push({ front: match[1].trim(), back: match[2].trim() })
  }
  if (cards.length) return cards

  // Fallback: split by numbered items or double newlines
  const blocks = text.split(/\n{2,}/)
  blocks.forEach(block => {
    const lines = block.trim().split('\n').filter(Boolean)
    if (lines.length >= 2) {
      const front = lines[0].replace(/^(CARD\s*\d+[:.]\s*|Front:\s*|Q:\s*)/i, '').trim()
      const back = lines.slice(1).join(' ').replace(/^(Back:\s*|A:\s*)/i, '').trim()
      if (front && back) cards.push({ front, back })
    }
  })
  return cards
}

export default function AITools() {
  const { subjects, topics } = useStudy()
  const [activeTool, setActiveTool] = useState('summary')

  // Load API key: prefer .env first, then localStorage override
  const [apiKey, setApiKey] = useState(() => {
    const envKey = import.meta.env.VITE_OPENAI_API_KEY
    const stored = localStorage.getItem('sc_openai_key')
    // Use stored only if it's non-empty and different from env
    if (stored && stored.trim() && stored.trim() !== envKey) return stored.trim()
    if (envKey && envKey.trim()) return envKey.trim()
    return stored?.trim() || ''
  })

  const [showKey, setShowKey] = useState(false)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState('')
  const [flashcards, setFlashcards] = useState([])
  const [copied, setCopied] = useState(false)
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sc_ai_history') || '[]') } catch { return [] }
  })

  // Form state
  const [topic, setTopic] = useState('')
  const [questionCount, setQuestionCount] = useState(5)
  const [flashcardCount, setFlashcardCount] = useState(6)
  const [selectedSubject, setSelectedSubject] = useState('')
  const [planDays, setPlanDays] = useState(7)

  // Always sync env key — it takes priority over empty/missing stored key
  useEffect(() => {
    const envKey = import.meta.env.VITE_OPENAI_API_KEY
    if (envKey && envKey.trim() && !apiKey) {
      setApiKey(envKey.trim())
    }
  }, [apiKey])

  const saveKey = (key) => {
    setApiKey(key)
    if (key.trim()) {
      localStorage.setItem('sc_openai_key', key.trim())
    } else {
      localStorage.removeItem('sc_openai_key')
    }
  }

  const addToHistory = (entry) => {
    setHistory(prev => {
      const updated = [entry, ...prev].slice(0, 10)
      localStorage.setItem('sc_ai_history', JSON.stringify(updated))
      return updated
    })
  }

  const handleGenerate = async () => {
    const key = apiKey.trim()
    if (!key) {
      toast.error('Please enter your OpenAI API key first')
      return
    }
    if (!topic.trim() && activeTool !== 'studyplan') {
      toast.error('Please enter a topic')
      return
    }

    setLoading(true)
    setResult('')
    setFlashcards([])

    try {
      let output = ''
      if (activeTool === 'summary') {
        output = await generateSummary(topic, key)
        setResult(output)
        addToHistory({ type: 'Summary', topic, time: new Date().toLocaleTimeString() })
      } else if (activeTool === 'questions') {
        output = await generateQuestions(topic, questionCount, key)
        setResult(output)
        addToHistory({ type: 'Questions', topic, time: new Date().toLocaleTimeString() })
      } else if (activeTool === 'flashcards') {
        output = await generateFlashcards(topic, flashcardCount, key)
        const cards = parseFlashcards(output)
        setFlashcards(cards)
        setResult(output)
        addToHistory({ type: 'Flashcards', topic, time: new Date().toLocaleTimeString() })
      } else if (activeTool === 'studyplan') {
        const sub = subjects.find(s => s.id === selectedSubject)
        const subTopics = topics.filter(t => t.subjectId === selectedSubject).map(t => t.name)
        if (!sub) {
          toast.error('Please select a subject')
          setLoading(false)
          return
        }
        if (!subTopics.length) {
          toast.error('Selected subject has no topics. Add topics first.')
          setLoading(false)
          return
        }
        output = await generateStudyPlan(sub.name, subTopics, planDays, key)
        setResult(output)
        addToHistory({ type: 'Study Plan', topic: sub.name, time: new Date().toLocaleTimeString() })
      }
      toast.success('Generated successfully!')
    } catch (err) {
      const msg = err?.response?.data?.error?.message || err.message || 'API error occurred'
      toast.error(`Error: ${msg}`)
      setResult(`⚠ Error: ${msg}\n\nPlease check your API key and try again.`)
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(result).then(() => {
      setCopied(true)
      toast.success('Copied to clipboard!')
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const activeTool_ = TOOLS.find(t => t.key === activeTool)
  const envKey = import.meta.env.VITE_OPENAI_API_KEY || ''
  const isKeyFromEnv = !!envKey && apiKey.trim() === envKey.trim()

  return (
    <div className="ai-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">AI Study Assistant</h1>
          <p className="page-subtitle">Powered by OpenAI — generate summaries, questions, flashcards & study plans</p>
        </div>
      </div>

      <div className="ai-layout">
        {/* Sidebar */}
        <div className="ai-sidebar">
          {/* API Key */}
          <div className="ai-api-card">
            <div className="ai-api-title">
              <RiKeyLine size={15} /> OpenAI API Key
            </div>
            <div style={{ position: 'relative' }}>
              <input
                type={showKey ? 'text' : 'password'}
                className="form-input"
                placeholder="sk-..."
                value={apiKey}
                onChange={e => saveKey(e.target.value)}
                style={{ paddingRight: '2.5rem', fontSize: '0.8rem' }}
              />
              <button
                style={{
                  position: 'absolute', right: '0.5rem', top: '50%',
                  transform: 'translateY(-50%)', background: 'none',
                  border: 'none', cursor: 'pointer', color: 'var(--text-muted)',
                  display: 'flex', alignItems: 'center',
                }}
                onClick={() => setShowKey(s => !s)}
                type="button"
              >
                {showKey ? <RiEyeOffLine size={15} /> : <RiEyeLine size={15} />}
              </button>
            </div>
            <div className="ai-api-status">
              <div className="ai-api-dot" style={{ background: apiKey ? 'var(--success)' : 'var(--danger)' }} />
              <span style={{ color: apiKey ? 'var(--success)' : 'var(--danger)', fontSize: '0.75rem' }}>
                {apiKey
                  ? isKeyFromEnv ? 'Key loaded from .env' : 'Key configured'
                  : 'No key set'}
              </span>
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: '0.4rem', lineHeight: 1.5 }}>
              {isKeyFromEnv
                ? 'Using key from VITE_OPENAI_API_KEY in .env'
                : 'Key stored locally in your browser.'}
            </div>
          </div>

          {/* Tool Nav */}
          <div className="ai-tools-nav">
            {TOOLS.map(t => (
              <button
                key={t.key}
                className={`ai-tool-nav-item ${activeTool === t.key ? 'active' : ''}`}
                onClick={() => { setActiveTool(t.key); setResult(''); setFlashcards([]) }}
              >
                <div className="ai-tool-nav-icon" style={{ background: t.bg }}>
                  <t.icon size={16} style={{ color: t.color }} />
                </div>
                <div>
                  <div className="ai-tool-nav-label">{t.label}</div>
                  <div className="ai-tool-nav-sub">{t.sub}</div>
                </div>
              </button>
            ))}
          </div>

          {/* History */}
          {history.length > 0 && (
            <div className="ai-history">
              <div className="ai-history-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <RiHistoryLine size={13} /> Recent
                </span>
                <button
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-dim)', fontSize: '0.72rem' }}
                  onClick={() => { setHistory([]); localStorage.removeItem('sc_ai_history') }}
                >
                  Clear
                </button>
              </div>
              {history.slice(0, 5).map((h, i) => (
                <div key={i} className="ai-history-item">
                  <span style={{ color: 'var(--primary)', fontSize: '0.7rem', fontWeight: 600, flexShrink: 0 }}>{h.type}</span>
                  <span className="truncate" style={{ flex: 1, margin: '0 0.4rem' }}>{h.topic}</span>
                  <span style={{ flexShrink: 0, fontSize: '0.7rem' }}>{h.time}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Main Panel */}
        <div className="ai-main">
          <div className="ai-main-header">
            <div className="ai-main-icon" style={{ background: activeTool_?.bg }}>
              {activeTool_ && <activeTool_.icon size={20} style={{ color: activeTool_?.color }} />}
            </div>
            <div>
              <div className="ai-main-title">{activeTool_?.label}</div>
              <div className="ai-main-sub">{activeTool_?.sub}</div>
            </div>
          </div>

          <div className="ai-main-body">
            {!apiKey && (
              <div className="ai-no-key">
                ⚠ No API key found. Enter your OpenAI API key in the sidebar, or add{' '}
                <code style={{ background: 'rgba(0,0,0,0.3)', padding: '0.1rem 0.3rem', borderRadius: '3px' }}>
                  VITE_OPENAI_API_KEY=sk-...
                </code>{' '}
                to your <code style={{ background: 'rgba(0,0,0,0.3)', padding: '0.1rem 0.3rem', borderRadius: '3px' }}>.env</code> file and restart the dev server.
              </div>
            )}

            <div className="ai-form">
              {activeTool !== 'studyplan' && (
                <div className="form-group">
                  <label className="form-label">Topic *</label>
                  <input
                    className="form-input"
                    placeholder="e.g. Binary Search Trees, Dynamic Programming, Recursion…"
                    value={topic}
                    onChange={e => setTopic(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) handleGenerate() }}
                  />
                </div>
              )}

              {activeTool === 'questions' && (
                <div className="form-group">
                  <label className="form-label">Number of Questions</label>
                  <select className="form-select" value={questionCount} onChange={e => setQuestionCount(+e.target.value)}>
                    {[3, 5, 8, 10].map(n => <option key={n} value={n}>{n} questions</option>)}
                  </select>
                </div>
              )}

              {activeTool === 'flashcards' && (
                <div className="form-group">
                  <label className="form-label">Number of Flashcards</label>
                  <select className="form-select" value={flashcardCount} onChange={e => setFlashcardCount(+e.target.value)}>
                    {[4, 6, 8, 10].map(n => <option key={n} value={n}>{n} cards</option>)}
                  </select>
                </div>
              )}

              {activeTool === 'studyplan' && (
                <>
                  <div className="form-group">
                    <label className="form-label">Subject *</label>
                    <select className="form-select" value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
                      <option value="">Select a subject</option>
                      {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Study Duration</label>
                    <select className="form-select" value={planDays} onChange={e => setPlanDays(+e.target.value)}>
                      {[3, 5, 7, 14, 21, 30].map(n => <option key={n} value={n}>{n} days</option>)}
                    </select>
                  </div>
                  {selectedSubject && (
                    <div style={{
                      fontSize: '0.8rem', color: 'var(--text-muted)',
                      background: 'var(--bg-input)', padding: '0.6rem 0.875rem',
                      borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)',
                    }}>
                      <strong style={{ color: 'var(--text)' }}>Topics to cover:</strong>{' '}
                      {topics.filter(t => t.subjectId === selectedSubject).map(t => t.name).join(', ') || 'No topics added yet — go to Subjects page to add topics first.'}
                    </div>
                  )}
                </>
              )}

              <button
                className="btn btn-primary"
                onClick={handleGenerate}
                disabled={loading}
                style={{ alignSelf: 'flex-start', minWidth: 140 }}
              >
                {loading ? (
                  <><div className="spinner" style={{ width: 14, height: 14 }} /> Generating…</>
                ) : (
                  <><RiRobot2Line size={15} /> Generate</>
                )}
              </button>
            </div>

            {/* Result area */}
            <div className="ai-result">
              <div className="ai-result-header">
                <span className="ai-result-title">
                  {loading ? 'Generating…' : result ? 'Result' : 'Output'}
                </span>
                {result && !loading && (
                  <button className="btn btn-sm btn-secondary" onClick={handleCopy}>
                    {copied ? <><RiCheckLine size={13} /> Copied!</> : <><RiFileCopyLine size={13} /> Copy</>}
                  </button>
                )}
              </div>

              {loading ? (
                <div className="loading-overlay" style={{ minHeight: 120 }}>
                  <div className="spinner" />
                  <span>AI is thinking…</span>
                </div>
              ) : result ? (
                activeTool === 'flashcards' && flashcards.length > 0 ? (
                  <>
                    <div style={{ marginBottom: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {flashcards.length} flashcard{flashcards.length !== 1 ? 's' : ''} generated
                    </div>
                    <div className="flashcard-grid">
                      {flashcards.map((card, i) => (
                        <motion.div
                          key={i}
                          className="flashcard"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.06 }}
                        >
                          <div className="flashcard-label" style={{ color: 'var(--primary)' }}>Front</div>
                          <div className="flashcard-front">{card.front}</div>
                          <div className="flashcard-label" style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Back</div>
                          <div className="flashcard-back">{card.back}</div>
                        </motion.div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="ai-result-content">{result}</div>
                )
              ) : (
                <div className="ai-result-placeholder">
                  {activeTool === 'summary' && '📝 Enter a topic above and click Generate to get a comprehensive study summary.'}
                  {activeTool === 'questions' && '❓ Enter a topic to generate practice questions for exam preparation.'}
                  {activeTool === 'flashcards' && '⚡ Enter a topic to create interactive flashcards for quick revision.'}
                  {activeTool === 'studyplan' && '📅 Select a subject above to generate a personalized study plan.'}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
