import express from 'express'
import { unknownEndpoint, errorHandler, tokenExtractor, userExtractor, correlationId } from './utils/middleware'
import { router } from './controllers/index'
import { healthRouter } from './controllers/health'
import { usersRouter } from './controllers/users'
import { schedulesRouter } from './controllers/schedules'
import { stationsRouter } from './controllers/stations'
import { shiftsRouter } from './controllers/shifts'
import { authRouter } from './controllers/auth'
import { meRouter } from './controllers/me'
import { httpLogger } from './utils/logger'
import { globalRateLimit, authRateLimit, apiRateLimit } from './utils/rateLimit'
import { setupSwagger } from './utils/swagger'

export const app = express()

app.use(express.static('dist/public'))
app.use(express.json())
app.use(correlationId)
app.use(httpLogger)
app.use(globalRateLimit)

app.use('/', router)
app.use('/health', healthRouter)
app.use('/api/auth', authRateLimit, authRouter)
app.use('/api', apiRateLimit)
app.use('/api/users', tokenExtractor, userExtractor, usersRouter)
app.use('/api/schedules', tokenExtractor, userExtractor, schedulesRouter)
app.use('/api/stations', tokenExtractor, userExtractor, stationsRouter)
app.use('/api/shifts', tokenExtractor, userExtractor, shiftsRouter)
app.use('/api/me', tokenExtractor, userExtractor, meRouter)

setupSwagger(app)

app.use(unknownEndpoint)
app.use(errorHandler)
