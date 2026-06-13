import { api, connectDb, disconnectDb, clearDb, createAdmin, getAuthToken } from './helpers/setup'
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest'

let token: string

beforeAll(connectDb)

afterAll(async () => {
    await clearDb()
    await disconnectDb()
})

describe('/api/users', () => {
    beforeEach(async () => {
        await clearDb()
        await createAdmin()
        token = await getAuthToken()
    })

    it('creates a valid user /POST', async () => {
        const response = await api
            .post('/api/users')
            .set('Authorization', `Bearer ${token}`)
            .send({
                email: 'test@test.com',
                name: 'Test User',
                admin: false,
            })
            .expect(201)

        expect(response.body).toHaveProperty('id')
        expect(response.body.email).toBe('test@test.com')
        expect(response.body.name).toBe('Test User')
        expect(response.body.admin).toBe(false)
        expect(response.body.password).toBeUndefined()
    })

    it('gets a single user /GET', async () => {
        const response = await api
            .post('/api/users')
            .set('Authorization', `Bearer ${token}`)
            .send({
                email: 'test@test.com',
                name: 'Test User',
                admin: false,
            })
            .expect(201)

        const id = response.body.id
        const userResponse = await api
            .get(`/api/users/${id}`)
            .set('Authorization', `Bearer ${token}`)
            .expect(200)

        const { id: userId, email, name, admin, basePayRate } = response.body
        expect(userResponse.body).toEqual({ id: userId, email, name, admin, basePayRate })
        expect(userResponse.body.password).toBeUndefined()
    })

    it('gets an array of users /GET', async () => {
        const firstResponse = await api
            .post('/api/users')
            .set('Authorization', `Bearer ${token}`)
            .send({
                email: 'test1@test.com',
                name: 'Test User',
                admin: false,
            })
            .expect(201)

        const secondResponse = await api
            .post('/api/users')
            .set('Authorization', `Bearer ${token}`)
            .send({
                email: 'test2@test.com',
                name: 'Test User',
                admin: false,
            })
            .expect(201)

        const users = await api
            .get('/api/users')
            .set('Authorization', `Bearer ${token}`)
            .expect(200)

        expect(users.body).toHaveLength(3)
        expect(users.body[0].password).toBeUndefined()

        const { id: idFirst, name: nameFirst, email: emailFirst, admin: adminFirst, basePayRate: basePayRateFirst } = firstResponse.body
        expect(users.body).toContainEqual({ id: idFirst, name: nameFirst, email: emailFirst, admin: adminFirst, basePayRate: basePayRateFirst })
        const { id: idSecond, name: nameSecond, email: emailSecond, admin: adminSecond, basePayRate: basePayRateSecond } = secondResponse.body
        expect(users.body).toContainEqual({ id: idSecond, name: nameSecond, email: emailSecond, admin: adminSecond, basePayRate: basePayRateSecond })

    })

    it('changes password /POST', async () => {
        const userRes = await api
            .post('/api/users')
            .set('Authorization', `Bearer ${token}`)
            .send({
                email: 'cook@test.com',
                name: 'Cook',
                admin: false,
            })
            .expect(201)

        const loginRes = await api
            .post('/api/auth/login')
            .send({
                email: 'cook@test.com',
                password: process.env.DEFAULT_PASSWORD!,
            })
            .expect(200)

        const userToken = loginRes.body.token

        await api
            .post(`/api/users/${userRes.body.id}/password`)
            .set('Authorization', `Bearer ${userToken}`)
            .send({
                currentPassword: process.env.DEFAULT_PASSWORD!,
                newPassword: 'newpassword123',
            })
            .expect(204)
    })

    it('updates employee info /PATCH', async () => {
        const userRes = await api
            .post('/api/users')
            .set('Authorization', `Bearer ${token}`)
            .send({
                email: 'cook@test.com',
                name: 'Cook',
                admin: false,
            })
            .expect(201)

        const patchRes = await api
            .patch(`/api/users/${userRes.body.id}`)
            .set('Authorization', `Bearer ${token}`)
            .send({ name: 'New Name' })
            .expect(200)

        expect(patchRes.body.name).toBe('New Name')
        expect(patchRes.body.password).toBeUndefined()
    })

})