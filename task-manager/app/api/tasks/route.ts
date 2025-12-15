import { NextRequest } from 'next/server';
import { query } from '@/lib/db';
import { authenticateToken, createErrorResponse, createSuccessResponse } from '@/lib/middleware';
import { createTaskSchema } from '@/lib/validations';
import { Task } from '@/types';
import { ResultSetHeader } from 'mysql2';

// GET /api/tasks - List all tasks for authenticated user
export async function GET(request: NextRequest) {
  try {
    // Authenticate user
    const user = authenticateToken(request);
    if (!user) {
      return createErrorResponse('Unauthorized', 401);
    }

    // Get query parameters for filtering
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    // Build query
    let sql = 'SELECT * FROM tasks WHERE user_id = ?';
    const params: any[] = [user.userId];

    if (status && ['pending', 'in_progress', 'completed'].includes(status)) {
      sql += ' AND status = ?';
      params.push(status);
    }

    sql += ' ORDER BY created_at DESC';

    // Fetch tasks
    const tasks = await query<Task[]>(sql, params);

    return createSuccessResponse({ tasks });
  } catch (error) {
    console.error('Get tasks error:', error);
    return createErrorResponse('Internal server error', 500);
  }
}

// POST /api/tasks - Create a new task
export async function POST(request: NextRequest) {
  try {
    // Authenticate user
    const user = authenticateToken(request);
    if (!user) {
      return createErrorResponse('Unauthorized', 401);
    }

    // Parse request body
    const body = await request.json();

    // Validate input
    const validation = createTaskSchema.safeParse(body);
    if (!validation.success) {
      return createErrorResponse(
        validation.error.errors[0].message,
        400
      );
    }

    const { title, description, status } = validation.data;

    // Insert task into database
    const result = await query<ResultSetHeader>(
      'INSERT INTO tasks (user_id, title, description, status) VALUES (?, ?, ?, ?)',
      [user.userId, title, description || null, status || 'pending']
    );

    // Fetch the created task
    const tasks = await query<Task[]>(
      'SELECT * FROM tasks WHERE id = ?',
      [result.insertId]
    );

    return createSuccessResponse({ task: tasks[0] }, 201);
  } catch (error) {
    console.error('Create task error:', error);
    return createErrorResponse('Internal server error', 500);
  }
}
