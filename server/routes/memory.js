import { Router } from 'express'
import {
  getSchoolContext,
  getStudentInsights,
  getTeachingStrategies,
  getPromptChangelog,
  listStudentInsightFiles,
} from '../services/memory-manager.js'

const router = Router()

router.get('/school-context', (req, res) => {
  res.json({ content: getSchoolContext() })
})

router.get('/student/:identifier', (req, res) => {
  const content = getStudentInsights(req.params.identifier)
  res.json({ content })
})

router.get('/student-files', (req, res) => {
  res.json({ files: listStudentInsightFiles() })
})

router.get('/teaching-strategies', (req, res) => {
  res.json({ content: getTeachingStrategies() })
})

router.get('/prompt-changelog', (req, res) => {
  res.json({ content: getPromptChangelog() })
})

export default router
