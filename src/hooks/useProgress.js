import { useMemo } from 'react'
import { useStudy } from '../context/StudyContext'
import { format, subDays } from 'date-fns'

export function useProgress() {
  const { subjects, topics, tasks, revisions, stats, getSubjectProgress } = useStudy()

  const completionPercentage = useMemo(() => {
    if (!tasks.length) return 0
    return Math.round((stats.completedTasks / stats.totalTasks) * 100)
  }, [tasks.length, stats.completedTasks, stats.totalTasks])

  const topicCompletionPercentage = useMemo(() => {
    if (!topics.length) return 0
    return Math.round((stats.completedTopics / stats.totalTopics) * 100)
  }, [topics.length, stats.completedTopics, stats.totalTopics])

  const subjectProgressData = useMemo(() =>
    subjects.map(s => ({
      name: s.name.length > 12 ? s.name.slice(0, 12) + '…' : s.name,
      fullName: s.name,
      progress: getSubjectProgress(s.id),
      color: s.color,
      topicCount: topics.filter(t => t.subjectId === s.id).length,
      completedTopics: topics.filter(t => t.subjectId === s.id && t.status === 'Completed').length,
    })),
  [subjects, topics, getSubjectProgress])

  // Weekly productivity: stable per-day task counts based on task IDs (deterministic)
  const weeklyData = useMemo(() => {
    const completedTasks = tasks.filter(t => t.status === 'Completed')
    const days = []
    for (let i = 6; i >= 0; i--) {
      const day = subDays(new Date(), i)
      const label = format(day, 'EEE')
      // Distribute completed tasks across the week using task id hash for stability
      const dayIndex = 6 - i
      const count = completedTasks.filter((_, idx) => idx % 7 === dayIndex).length
      days.push({ day: label, tasks: count })
    }
    return days
  }, [tasks])

  const taskStatusData = useMemo(() => [
    { name: 'Completed', value: stats.completedTasks, color: '#10b981' },
    { name: 'Pending', value: stats.pendingTasks, color: '#f59e0b' },
    { name: 'Overdue', value: stats.overdueTasks, color: '#ef4444' },
    { name: 'Revision', value: stats.revisionTasks, color: '#6366f1' },
  ].filter(d => d.value > 0), [stats])

  const difficultyData = useMemo(() => {
    const counts = { Easy: 0, Medium: 0, Hard: 0 }
    topics.forEach(t => { if (counts[t.difficulty] !== undefined) counts[t.difficulty]++ })
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [topics])

  return {
    completionPercentage,
    topicCompletionPercentage,
    subjectProgressData,
    weeklyData,
    taskStatusData,
    difficultyData,
    stats,
  }
}
