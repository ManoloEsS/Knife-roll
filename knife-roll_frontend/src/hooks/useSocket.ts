import { useEffect, useRef } from 'react'
import { io, Socket } from 'socket.io-client'
import { useAuth } from '../context/AuthContext'

export function useSocket(onEvent?: (event: string, data: unknown) => void) {
  const { token } = useAuth()
  const socketRef = useRef<Socket | null>(null)

  useEffect(() => {
    if (!token) return

    const socket = io(window.location.origin, {
      auth: { token },
      transports: ['websocket', 'polling'],
    })

    socket.on('connect', () => console.log('WS connected'))
    socket.on('disconnect', () => console.log('WS disconnected'))

    if (onEvent) {
      socket.on('shift:updated', (data) => onEvent('shift:updated', data))
      socket.on('shift:pickup', (data) => onEvent('shift:pickup', data))
      socket.on('shift:drop', (data) => onEvent('shift:drop', data))
      socket.on('shift:created', (data) => onEvent('shift:created', data))
    }

    socketRef.current = socket

    return () => {
      socket.disconnect()
      socketRef.current = null
    }
  }, [token, onEvent])

  return socketRef
}
