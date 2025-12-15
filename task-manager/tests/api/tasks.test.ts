import { GET as getTasksHandler, POST as createTaskHandler } from '@/app/api/tasks/route';
import { PUT as updateTaskHandler, DELETE as deleteTaskHandler } from '@/app/api/tasks/[id]/route';
import { query } from '@/lib/db';
import { generateToken } from '@/lib/auth';

// Mock database
jest.mock('@/lib/db');
const mockQuery = query as jest.MockedFunction<typeof query>;

describe('Tasks API', () => {
  const mockUserId = 1;
  const mockToken = generateToken({ userId: mockUserId, email: 'test@example.com' });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/tasks', () => {
    it('should return all tasks for authenticated user', async () => {
      const mockTasks = [
        {
          id: 1,
          user_id: mockUserId,
          title: 'Task 1',
          description: 'Description 1',
          status: 'pending',
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: 2,
          user_id: mockUserId,
          title: 'Task 2',
          description: 'Description 2',
          status: 'in_progress',
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      mockQuery.mockResolvedValueOnce(mockTasks);

      const request = new Request('http://localhost:3000/api/tasks', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${mockToken}`,
        },
      });

      const response = await getTasksHandler(request as any);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toHaveProperty('tasks');
      expect(data.tasks).toHaveLength(2);
    });

    it('should filter tasks by status', async () => {
      const mockTasks = [
        {
          id: 1,
          user_id: mockUserId,
          title: 'Task 1',
          description: 'Description 1',
          status: 'completed',
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      mockQuery.mockResolvedValueOnce(mockTasks);

      const request = new Request('http://localhost:3000/api/tasks?status=completed', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${mockToken}`,
        },
      });

      const response = await getTasksHandler(request as any);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.tasks).toHaveLength(1);
      expect(data.tasks[0].status).toBe('completed');
    });

    it('should return 401 without authentication token', async () => {
      const request = new Request('http://localhost:3000/api/tasks', {
        method: 'GET',
      });

      const response = await getTasksHandler(request as any);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data).toHaveProperty('error', 'Unauthorized');
    });
  });

  describe('POST /api/tasks', () => {
    it('should create a new task successfully', async () => {
      mockQuery
        .mockResolvedValueOnce({ insertId: 1 })
        .mockResolvedValueOnce([
          {
            id: 1,
            user_id: mockUserId,
            title: 'New Task',
            description: 'Task description',
            status: 'pending',
            created_at: new Date(),
            updated_at: new Date(),
          },
        ]);

      const request = new Request('http://localhost:3000/api/tasks', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${mockToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: 'New Task',
          description: 'Task description',
          status: 'pending',
        }),
      });

      const response = await createTaskHandler(request as any);
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(data).toHaveProperty('task');
      expect(data.task).toHaveProperty('title', 'New Task');
    });

    it('should reject task creation with missing title', async () => {
      const request = new Request('http://localhost:3000/api/tasks', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${mockToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          description: 'Task description',
        }),
      });

      const response = await createTaskHandler(request as any);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toHaveProperty('error');
    });

    it('should return 401 without authentication token', async () => {
      const request = new Request('http://localhost:3000/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: 'New Task',
        }),
      });

      const response = await createTaskHandler(request as any);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data).toHaveProperty('error', 'Unauthorized');
    });
  });

  describe('PUT /api/tasks/[id]', () => {
    it('should update a task successfully', async () => {
      mockQuery
        .mockResolvedValueOnce([
          {
            id: 1,
            user_id: mockUserId,
            title: 'Old Title',
            description: 'Old Description',
            status: 'pending',
            created_at: new Date(),
            updated_at: new Date(),
          },
        ])
        .mockResolvedValueOnce({ affectedRows: 1 })
        .mockResolvedValueOnce([
          {
            id: 1,
            user_id: mockUserId,
            title: 'Updated Title',
            description: 'Updated Description',
            status: 'completed',
            created_at: new Date(),
            updated_at: new Date(),
          },
        ]);

      const request = new Request('http://localhost:3000/api/tasks/1', {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${mockToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: 'Updated Title',
          description: 'Updated Description',
          status: 'completed',
        }),
      });

      const response = await updateTaskHandler(request as any, {
        params: Promise.resolve({ id: '1' }),
      });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toHaveProperty('task');
      expect(data.task).toHaveProperty('title', 'Updated Title');
    });

    it('should return 404 for non-existent task', async () => {
      mockQuery.mockResolvedValueOnce([]);

      const request = new Request('http://localhost:3000/api/tasks/999', {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${mockToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: 'Updated Title',
        }),
      });

      const response = await updateTaskHandler(request as any, {
        params: Promise.resolve({ id: '999' }),
      });
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data).toHaveProperty('error', 'Task not found');
    });

    it('should only allow users to update their own tasks', async () => {
      mockQuery.mockResolvedValueOnce([]);

      const request = new Request('http://localhost:3000/api/tasks/1', {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${mockToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: 'Updated Title',
        }),
      });

      const response = await updateTaskHandler(request as any, {
        params: Promise.resolve({ id: '1' }),
      });
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data).toHaveProperty('error', 'Task not found');
    });
  });

  describe('DELETE /api/tasks/[id]', () => {
    it('should delete a task successfully', async () => {
      mockQuery
        .mockResolvedValueOnce([
          {
            id: 1,
            user_id: mockUserId,
            title: 'Task to delete',
            description: 'Description',
            status: 'pending',
            created_at: new Date(),
            updated_at: new Date(),
          },
        ])
        .mockResolvedValueOnce({ affectedRows: 1 });

      const request = new Request('http://localhost:3000/api/tasks/1', {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${mockToken}`,
        },
      });

      const response = await deleteTaskHandler(request as any, {
        params: Promise.resolve({ id: '1' }),
      });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toHaveProperty('message', 'Task deleted successfully');
    });

    it('should return 404 for non-existent task', async () => {
      mockQuery.mockResolvedValueOnce([]);

      const request = new Request('http://localhost:3000/api/tasks/999', {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${mockToken}`,
        },
      });

      const response = await deleteTaskHandler(request as any, {
        params: Promise.resolve({ id: '999' }),
      });
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data).toHaveProperty('error', 'Task not found');
    });

    it('should only allow users to delete their own tasks', async () => {
      mockQuery.mockResolvedValueOnce([]);

      const request = new Request('http://localhost:3000/api/tasks/1', {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${mockToken}`,
        },
      });

      const response = await deleteTaskHandler(request as any, {
        params: Promise.resolve({ id: '1' }),
      });
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data).toHaveProperty('error', 'Task not found');
    });
  });
});
