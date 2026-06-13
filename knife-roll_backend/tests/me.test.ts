import { api, connectDb, disconnectDb, clearDb, createAdmin, getAuthToken } from './helpers/setup'
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest'

let token: string

beforeAll(connectDb)

afterAll(async () => {
    await clearDb()
    await disconnectDb()
})

describe('/api/me', () => {
    beforeEach(async () => {
        await clearDb()
        await createAdmin()
        token = await getAuthToken()
    })

    it('returns authenticated user profile /GET', async () => {
        const response = await api
            .get('/api/me')
            .set('Authorization', `Bearer ${token}`)
            .expect(200)

        expect(response.body).toHaveProperty('id')
        expect(response.body.email).toBe('admin@test.com')
        expect(response.body.password).toBeUndefined()
    })
})