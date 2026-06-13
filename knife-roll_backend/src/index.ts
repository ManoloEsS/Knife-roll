import { app } from './app'
import { config, validateConfig } from './utils/config'
import { initDb } from './utils/db'
import { logger } from './utils/logger'
import { initWebSocket } from './utils/ws'

async function main() {
    validateConfig()
    await initDb(config.DATABASE_URL!, config.DB_SSL)

    const server = app.listen(config.PORT, () => {
        logger.info(`Server running on port ${config.PORT}`)
    })

    initWebSocket(server)
}

main().catch((err) => {
    logger.fatal(err, 'startup failed')
    setTimeout(() => process.exit(1), 100)
})
