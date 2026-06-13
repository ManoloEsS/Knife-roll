import swaggerJsdoc from 'swagger-jsdoc'
import { serve, setup } from 'swagger-ui-express'
import { Express } from 'express'

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Knife Roll API',
            version: '1.0.0',
            description: 'Restaurant shift scheduling API',
        },
        servers: [
            { url: 'http://localhost:3001', description: 'Development' },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
        },
        security: [{ bearerAuth: [] }],
    },
    apis: ['./src/controllers/*.ts', './src/utils/schemas.ts'],
}

export function setupSwagger(app: Express) {
    const specs = swaggerJsdoc(options)
    app.use('/api-docs', serve, setup(specs, { explorer: true }))
    console.log('Swagger docs available at /api-docs')
}
