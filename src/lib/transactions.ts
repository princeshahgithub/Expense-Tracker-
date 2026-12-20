import { prisma } from './prisma';
import { Transaction, Prisma } from '@prisma/client';
import { z } from 'zod';
import { DEFAULT_CURRENCY, SUPPORTED_CURRENCIES, parseAmount } from './money';

export const TransactionSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120),
  amount: z.union([z.number(), z.string()]).transform((value, ctx) => {
    const parsed = parseAmount(value)
    if (parsed === null) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Amount must be a positive value with at most two decimal places" })
      return z.NEVER
    }
    return parsed
  }),
  type: z.enum(['INCOME', 'EXPENSE'], {
    errorMap: () => ({ message: "Type must be either INCOME or EXPENSE" })
  }),
  date: z.string().transform((str, ctx) => {
    const date = new Date(str)
    if (Number.isNaN(date.getTime())) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Date is invalid" })
      return z.NEVER
    }
    return date
  }),
  categoryId: z.string().min(1, "Category is required"),
  notes: z.string().max(500).nullable().optional(),
  currency: z.enum(SUPPORTED_CURRENCIES).default(DEFAULT_CURRENCY),
  isRecurring: z.boolean().default(false),
  frequency: z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY']).nullable().optional(),
  nextDueDate: z.string().nullable().optional().transform((str, ctx) => {
    if (!str) return undefined
    const date = new Date(str)
    if (Number.isNaN(date.getTime())) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Next due date is invalid" })
      return z.NEVER
    }
    return date
  }),
  userId: z.string()
}).strict();

export type TransactionInput = z.infer<typeof TransactionSchema>;

interface GetTransactionsOptions {
  userId: string;
  startDate?: Date;
  endDate?: Date;
  categoryId?: string;
}

export async function deleteTransaction(id: string, userId: string): Promise<Transaction | null> {
  try {

    const transaction = await prisma.transaction.findFirst({
      where: {
        id,
        userId
      }
    });

    if (!transaction) {

      return null;
    }

    const deletedTransaction = await prisma.transaction.delete({
      where: { id }
    });

    return deletedTransaction;
  } catch (error) {

    return null;
  }
}

export async function getTransactions(options: GetTransactionsOptions): Promise<Transaction[]> {
  try {

    const { userId, startDate, endDate, categoryId } = options;

    const where: any = { userId };

    if (startDate && endDate) {
      where.date = {
        gte: startDate,
        lte: endDate
      };
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    const transactions = await prisma.transaction.findMany({
      where,
      orderBy: { date: 'desc' },
      include: {
        category: true
      }
    });

    return transactions;
  } catch (error) {

    throw error;
  }
}

export async function saveTransaction(data: TransactionInput): Promise<Transaction | null> {
  try {

    if (!data.userId) {
      throw new Error('User ID is required');
    }

    const validatedData = TransactionSchema.parse(data);

    const category = await prisma.category.findFirst({
      where: {
        id: validatedData.categoryId,
        userId: validatedData.userId
      }
    });

    if (!category) {
      throw new Error(`Category ${validatedData.categoryId} not found for user ${validatedData.userId}`);
    }

    const transactionData: Prisma.TransactionCreateInput = {
      title: validatedData.title,
      amount: validatedData.amount,
      type: validatedData.type,
      date: validatedData.date,
      notes: validatedData.notes,
      currency: validatedData.currency,
      isRecurring: validatedData.isRecurring,
      frequency: validatedData.frequency,
      nextDueDate: validatedData.nextDueDate,
      category: {
        connect: { id: validatedData.categoryId }
      },
      user: {
        connect: { id: validatedData.userId }
      }
    };

    const transaction = await prisma.transaction.create({
      data: transactionData,
      include: {
        category: true
      }
    });

    return transaction;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {

      throw new Error(`Database error: ${error.message}`);
    }
    if (error instanceof z.ZodError) {

      throw error;
    }

    throw error;
  }
}

export async function getTransactionById(id: string, userId: string): Promise<Transaction | null> {
  try {
    const transaction = await prisma.transaction.findFirst({
      where: {
        id,
        userId
      },
      include: {
        category: true
      }
    });

    if (!transaction) {

      return null;
    }

    return transaction;
  } catch (error) {

    return null;
  }
} 