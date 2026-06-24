'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority: string;
  createdAt: Date;
  updatedAt: Date;
}

export async function getTasks(): Promise<Task[]> {
  return prisma.task.findMany({
    orderBy: { createdAt: 'desc' },
  });
}

export async function createTask(title: string, priority: string = 'medium'): Promise<Task> {
  const task = await prisma.task.create({
    data: { title, priority },
  });
  revalidatePath('/');
  return task;
}

export async function toggleTask(id: string): Promise<Task> {
  const existing = await prisma.task.findUniqueOrThrow({ where: { id } });
  const task = await prisma.task.update({
    where: { id },
    data: { completed: !existing.completed },
  });
  revalidatePath('/');
  return task;
}

export async function updateTaskPriority(id: string, priority: string): Promise<Task> {
  const task = await prisma.task.update({
    where: { id },
    data: { priority },
  });
  revalidatePath('/');
  return task;
}

export async function deleteTask(id: string): Promise<void> {
  await prisma.task.delete({ where: { id } });
  revalidatePath('/');
}
