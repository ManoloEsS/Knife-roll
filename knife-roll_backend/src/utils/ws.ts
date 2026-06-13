import { Server as HttpServer } from 'http'
import { Server } from 'socket.io'
import jwt from 'jsonwebtoken'
import { config } from './config'
import { UserPayload } from '../types/express'

let io: Server | null = null

export function initWebSocket(server: HttpServer) {
    io = new Server(server, {
        cors: {
            origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
            methods: ['GET', 'POST'],
        },
    })

    io.use((socket, next) => {
        const token = socket.handshake.auth.token || socket.handshake.query.token
        if (!token) {
            return next(new Error('Authentication required'))
        }
        try {
            const decoded = jwt.verify(token as string, config.JWT_SECRET!) as UserPayload
            ;(socket as any).user = decoded
            next()
        } catch {
            next(new Error('Invalid token'))
        }
    })

    io.on('connection', (socket) => {
        const user = (socket as any).user as UserPayload
        console.log(`WebSocket connected: user=${user.id} (${user.email})`)

        socket.join(`user:${user.id}`)

        socket.on('disconnect', () => {
            console.log(`WebSocket disconnected: user=${user.id}`)
        })
    })

    console.log('WebSocket server initialized')
    return io
}

export function getIO(): Server {
    if (!io) throw new Error('WebSocket server not initialized')
    return io
}

export function emitShiftUpdate(event: string, data: Record<string, unknown>) {
    if (!io) return
    io.emit(event, data)
    if (data.userId) {
        io.to(`user:${data.userId}`).emit(event, data)
    }
}
