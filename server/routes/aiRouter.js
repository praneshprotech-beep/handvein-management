import { Router } from 'express'
import { chat, summarizeTask } from '../controllers/aiController.js'
import aiRateLimiter from '../middleware/aiRateLimiter.js'

const router = Router()

router.use(aiRateLimiter)
router.post('/chat', chat)
router.post('/tasks/:id/summarize', summarizeTask)

export default router
