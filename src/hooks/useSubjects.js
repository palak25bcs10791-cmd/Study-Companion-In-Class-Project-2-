import { useState, useMemo } from 'react'
import { useStudy } from '../context/StudyContext'
import { useDebounce } from './useDebounce'

export function useSubjects() {
  const {
    subjects, topics,
    addSubject, updateSubject, deleteSubject,
    addTopic, updateTopic, deleteTopic,
    getSubjectProgress,
  } = useStudy()

  const [search, setSearch] = useState('')
  const [selectedSubject, setSelectedSubject] = useState(null)

  const debouncedSearch = useDebounce(search, 300)

  const filteredSubjects = useMemo(() => {
    if (!debouncedSearch) return subjects
    const q = debouncedSearch.toLowerCase()
    return subjects.filter(s =>
      s.name.toLowerCase().includes(q) ||
      (s.description && s.description.toLowerCase().includes(q))
    )
  }, [subjects, debouncedSearch])

  const getTopicsForSubject = (subjectId) =>
    topics.filter(t => t.subjectId === subjectId)

  const filteredTopics = useMemo(() => {
    if (!selectedSubject) return []
    let result = topics.filter(t => t.subjectId === selectedSubject)
    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase()
      result = result.filter(t =>
        t.name.toLowerCase().includes(q) ||
        (t.notes && t.notes.toLowerCase().includes(q))
      )
    }
    return result
  }, [topics, selectedSubject, debouncedSearch])

  return {
    subjects: filteredSubjects,
    allSubjects: subjects,
    topics,
    filteredTopics,
    search, setSearch,
    selectedSubject, setSelectedSubject,
    addSubject, updateSubject, deleteSubject,
    addTopic, updateTopic, deleteTopic,
    getTopicsForSubject,
    getSubjectProgress,
  }
}
