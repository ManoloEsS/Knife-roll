import { PrismaClient } from '../src/generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'
import bcrypt from 'bcrypt'

async function main() {
    const pool = new pg.Pool({
        connectionString: process.env.DATABASE_URL,
    })
    const adapter = new PrismaPg(pool)
    const prisma = new PrismaClient({ adapter })

    const defaultPassword = process.env.DEFAULT_PASSWORD || 'SharpKnife45!'
    const passwordHash = await bcrypt.hash(defaultPassword, 12)

    const admin = await prisma.user.upsert({
        where: { email: 'admin@kniferoll.com' },
        update: {},
        create: {
            email: 'admin@kniferoll.com',
            name: 'Chef Admin',
            password: passwordHash,
            admin: true,
            mustChangePassword: false,
        },
    })
    console.log(`Admin user: ${admin.email} (id=${admin.id})`)

    const stations = ['Grill', 'Sautee', 'Pantry', 'Fry', 'Pastry']
    for (const name of stations) {
        await prisma.station.upsert({
            where: { name },
            update: {},
            create: { name },
        })
        console.log(`Station: ${name}`)
    }

    const weekStart = new Date()
    weekStart.setDate(weekStart.getDate() + ((1 + 7 - weekStart.getDay()) % 7 || 7))
    weekStart.setHours(0, 0, 0, 0)
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekEnd.getDate() + 6)

    const schedule = await prisma.schedule.upsert({
        where: { startDate: weekStart },
        update: {},
        create: {
            startDate: weekStart,
            endDate: weekEnd,
            createdBy: admin.id,
        },
    })
    console.log(`Schedule: ${weekStart.toISOString().slice(0, 10)} — ${weekEnd.toISOString().slice(0, 10)}`)

    const _days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    const times: Array<'breakfast' | 'lunch' | 'dinner'> = ['breakfast', 'lunch', 'dinner']

    for (let i = 0; i < 7; i++) {
        const date = new Date(weekStart)
        date.setDate(date.getDate() + i)
        for (const shiftTime of times) {
            const stationName = stations[Math.floor(Math.random() * stations.length)]
            await prisma.shift.create({
                data: {
                    shiftTime,
                    date,
                    stationName,
                    scheduleId: schedule.id,
                    status: 'available',
                },
            })
        }
    }
    console.log('Shifts created: 7 days × 3 shifts = 21 shifts')

    console.log('\n--- Login credentials ---')
    console.log('  Email: admin@kniferoll.com')
    console.log(`  Password: ${defaultPassword}`)
    console.log('-------------------------\n')

    await prisma.$disconnect()
}

main().catch((e) => {
    console.error(e)
    process.exit(1)
})
