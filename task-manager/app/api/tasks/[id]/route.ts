import { NextRequest } from 'next/server';
import { query } from '@/lib/db';
import { authenticateToken, createErrorResponse, createSuccessResponse } from '@/lib/middleware';
import { updateTaskSchema } from '@/lib/validations';
import { Task } from '@/types';
import { ResultSetHeader } from 'mysql2';

// PUT /api/tasks/[id] - Update a task
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Authenticate user
    const user = authenticateToken(request);
    if (!user) {
      return createErrorResponse('Unauthorized', 401);
    }

    const { id } = await params;
    const taskId = parseInt(id);

    if (isNaN(taskId)) {
      return createErrorResponse('Invalid task ID', 400);
    }

    // Parse request body
    const body = await request.json();

    // Validate input
    const validation = updateTaskSchema.safeParse(body);
    if (!validation.success) {
      return createErrorResponse(
        validation.error.errors[0].message,
        400
      );
    }

    // Check if task exists and belongs to user
    const existingTasks = await query<Task[]>(
      'SELECT * FROM tasks WHERE id = ? AND user_id = ?',
      [taskId, user.userId]
    );

    if (existingTasks.length === 0) {
      return createErrorResponse('Task not found', 404);
    }

    // Build update query dynamically
    const updates: string[] = [];
    const values: any[] = [];
    const data = validation.data;

    if (data.title !== undefined) {
      updates.push('title = ?');
      values.push(data.title);
    }
    if (data.description !== undefined) {
      updates.push('description = ?');
      values.push(data.description);
    }
    if (data.status !== undefined) {
      updates.push('status = ?');
      values.push(data.status);
    }

    if (updates.length === 0) {
      return createErrorResponse('No fields to update', 400);
    }

    values.push(taskId, user.userId);

    // Update task
    await query<ResultSetHeader>(
      `UPDATE tasks SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`,
      values
    );

    // Fetch updated task
    const updatedTasks = await query<Task[]>(
      'SELECT * FROM tasks WHERE id = ?',
      [taskId]
    );

    return createSuccessResponse({ task: updatedTasks[0] });
  } catch (error) {
    console.error('Update task error:', error);
    return createErrorResponse('Internal server error', 500);
  }
}

// DELETE /api/tasks/[id] - Delete a task
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Authenticate user
    const user = authenticateToken(request);
    if (!user) {
      return createErrorResponse('Unauthorized', 401);
    }

    const { id } = await params;
    const taskId = parseInt(id);

    if (isNaN(taskId)) {
      return createErrorResponse('Invalid task ID', 400);
    }

    // Check if task exists and belongs to user
    const existingTasks = await query<Task[]>(
      'SELECT * FROM tasks WHERE id = ? AND user_id = ?',
      [taskId, user.userId]
    );

    if (existingTasks.length === 0) {
      return createErrorResponse('Task not found', 404);
    }

    // Delete task
    await query<ResultSetHeader>(
      'DELETE FROM tasks WHERE id = ? AND user_id = ?',
      [taskId, user.userId]
    );

    return createSuccessResponse({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    return createErrorResponse('Internal server error', 500);
  }
}
