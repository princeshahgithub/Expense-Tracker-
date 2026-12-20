import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/options'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'

const SettingsSchema = z.object({
  currency: z.enum(['INR', 'USD', 'EUR', 'GBP']),
  dateFormat: z.enum(['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD']),
  language: z.enum(['en', 'es'])
}).strict()

const defaultSettings = {
  currency: 'INR',
  dateFormat: 'MM/DD/YYYY',
  language: 'en'
}

let memoryStorage: Record<string, any> = {}

const getUserSettings = async (userId: string) => {
  try {

    const settings = await prisma.userSettings.findUnique({
      where: { userId }
    })

    if (settings) {

      const { theme, notificationsEnabled, emailNotifications, budgetAlerts, ...cleanSettings } = settings;

      memoryStorage[userId] = cleanSettings
      return cleanSettings
    }

    if (memoryStorage[userId]) {
      return memoryStorage[userId]
    }

    return defaultSettings
  } catch (error) {

    if (memoryStorage[userId]) {
      return memoryStorage[userId]
    }

    return defaultSettings
  }
}

const saveUserSettings = async (userId: string, settings: any) => {
  try {

    await prisma.userSettings.upsert({
      where: { userId },
      update: settings,
      create: {
        userId,
        ...settings
      }
    })

    memoryStorage[userId] = settings
    return true
  } catch (error) {

    try {
      memoryStorage[userId] = settings
      return true
    } catch (memoryError) {

      return false
    }
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id

    if (!userId) {

      return NextResponse.json({ error: 'User ID not found' }, { status: 400 })
    }

    const settings = await getUserSettings(userId)
    return NextResponse.json(settings)
  } catch (error) {

    return NextResponse.json({
      error: 'Internal Server Error'
    }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id

    if (!userId) {

      return NextResponse.json({ error: 'User ID not found' }, { status: 400 })
    }

    const json = await request.json()

    try {
      const settings = SettingsSchema.parse(json)

      const success = await saveUserSettings(userId, settings)
      if (success) {
        return NextResponse.json(settings)
      } else {
        throw new Error('Failed to save settings')
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorDetails = error.errors.map(e => ({
          path: e.path.join('.'),
          message: e.message
        }))
        return NextResponse.json({
          error: 'Validation Error',
          details: errorDetails
        }, { status: 400 })
      }
      throw error
    }
  } catch (error) {

    return NextResponse.json({
      error: 'Internal Server Error'
    }, { status: 500 })
  }
} 