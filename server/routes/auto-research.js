import { Router } from 'express'
import { runAutoResearchCycle, getAutoResearchStatus, getAutoResearchHistory, rollbackPromptVersion } from '../services/auto-research.js'

const router = Router()

router.get('/status', (req, res) => {
  try {
    res.json(getAutoResearchStatus())
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.get('/history', (req, res) => {
  try {
    res.json(getAutoResearchHistory())
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.post('/run', async (req, res) => {
  try {
    const { prompt_type } = req.body
    if (!prompt_type) return res.status(400).json({ error: 'Missing prompt_type' })

    const result = await runAutoResearchCycle(prompt_type)
    res.json(result)
  } catch (error) {
    console.error('Auto-research error:', error)
    res.status(500).json({ error: error.message })
  }
})

router.post('/rollback/:versionId', (req, res) => {
  try {
    const result = rollbackPromptVersion(req.params.versionId)
    res.json(result)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

export default router
