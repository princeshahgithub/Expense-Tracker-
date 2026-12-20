import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/options'
import { TransactionSchema } from '@/lib/transactions'
import { getTransactions, saveTransaction, deleteTransaction } from '@/lib/transactions'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { Prisma } from '@prisma/client'

const QuerySchema = z.object({
  startDate: z.string().optional().transform(date => date ? new Date(date) : undefined),
  endDate: z.string().optional().transform(date => date ? new Date(date) : undefined),
  categoryId: z.string().optional(),
})

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {

      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user) {

      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const { searchParams } = new URL(request.url)
    const queryResult = QuerySchema.safeParse(Object.fromEntries(searchParams))

    if (!queryResult.success) {

      return NextResponse.json(
        { error: 'Invalid query parameters', details: queryResult.error.errors.map(e => ({ path: e.path.join('.'), message: e.message })) },
        { status: 400 }
      )
    }

    const transactions = await getTransactions({
      userId: user.id,
      ...queryResult.data
    })

    return NextResponse.json(transactions)
  } catch (error) {

    return NextResponse.json(
      { error: 'Failed to fetch transactions' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {

    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {

      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user) {

      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const body = await request.json()

    const data = TransactionSchema.parse({ ...body, userId: user.id })
    const category = await prisma.category.findFirst({
      where: { id: data.categoryId, userId: user.id }
    })
    if (!category) {
      return NextResponse.json(
        { error: 'Invalid category. Please select a valid category.' },
        { status: 400 }
      )
    }
    if (category.type !== data.type) {
      return NextResponse.json(
        { error: 'Category type does not match transaction type.' },
        { status: 400 }
      )
    }
    const transaction = await prisma.transaction.create({
      data: {
        title: data.title,
        amount: data.amount,
        type: data.type,
        date: data.date,
        categoryId: data.categoryId,
        notes: data.notes || null,
        currency: data.currency,
        isRecurring: data.isRecurring,
        frequency: data.isRecurring ? data.frequency || null : null,
        nextDueDate: data.nextDueDate || null,
        userId: user.id
      },
      include: { category: true }
    })
    return NextResponse.json(transaction, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors.map(e => ({ path: e.path.join('.'), message: e.message })) },
        { status: 400 }
      )
    }
    return NextResponse.json(
      {
        error: 'Server error'
      },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user) {

      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Transaction ID is required' },
        { status: 400 }
      )
    }

    const result = await deleteTransaction(id, user.id)
    if (!result) {
      return NextResponse.json(
        { error: 'Transaction not found or unauthorized' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {

    return NextResponse.json(
      { error: 'Failed to delete transaction' },
      { status: 500 }
    )
  }
} 