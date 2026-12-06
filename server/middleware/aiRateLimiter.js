import { rateLimit } from 'express-rate-limit'

const aiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 5,
  keyGenerator: (request) => request.auth.accountId,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'AI request limit reached. Try again in a minute.',
  },
})

export default aiRateLimiter
