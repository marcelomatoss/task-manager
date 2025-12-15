import { POST as registerHandler } from '@/app/api/auth/register/route';
import { POST as loginHandler } from '@/app/api/auth/login/route';
import { query } from '@/lib/db';
import { hashPassword } from '@/lib/auth';

// Mock database
jest.mock('@/lib/db');
const mockQuery = query as jest.MockedFunction<typeof query>;

describe('Authentication API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      mockQuery
        .mockResolvedValueOnce([]) // Check existing user
        .mockResolvedValueOnce({ insertId: 1 }); // Insert user

      const request = new Request('http://localhost:3000/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: 'John Doe',
          email: 'john@example.com',
          password: 'password123',
        }),
      });

      const response = await registerHandler(request as any);
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(data).toHaveProperty('message', 'User registered successfully');
      expect(data).toHaveProperty('user');
      expect(data.user).toHaveProperty('id', 1);
      expect(data.user).toHaveProperty('email', 'john@example.com');
      expect(data.user).not.toHaveProperty('password');
    });

    it('should reject registration with existing email', async () => {
      mockQuery.mockResolvedValueOnce([{ id: 1 }]); // User exists

      const request = new Request('http://localhost:3000/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: 'John Doe',
          email: 'existing@example.com',
          password: 'password123',
        }),
      });

      const response = await registerHandler(request as any);
      const data = await response.json();

      expect(response.status).toBe(409);
      expect(data).toHaveProperty('error', 'Email already registered');
    });

    it('should reject registration with invalid email', async () => {
      const request = new Request('http://localhost:3000/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: 'John Doe',
          email: 'invalid-email',
          password: 'password123',
        }),
      });

      const response = await registerHandler(request as any);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toHaveProperty('error');
    });

    it('should reject registration with short password', async () => {
      const request = new Request('http://localhost:3000/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: 'John Doe',
          email: 'john@example.com',
          password: 'short',
        }),
      });

      const response = await registerHandler(request as any);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toHaveProperty('error');
    });

    it('should reject registration with missing fields', async () => {
      const request = new Request('http://localhost:3000/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          email: 'john@example.com',
          password: 'password123',
        }),
      });

      const response = await registerHandler(request as any);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toHaveProperty('error');
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login successfully with valid credentials', async () => {
      const hashedPassword = await hashPassword('password123');
      mockQuery.mockResolvedValueOnce([
        {
          id: 1,
          name: 'John Doe',
          email: 'john@example.com',
          password: hashedPassword,
        },
      ]);

      const request = new Request('http://localhost:3000/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: 'john@example.com',
          password: 'password123',
        }),
      });

      const response = await loginHandler(request as any);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toHaveProperty('token');
      expect(data).toHaveProperty('user');
      expect(data.user).toHaveProperty('id', 1);
      expect(data.user).toHaveProperty('email', 'john@example.com');
      expect(data.user).not.toHaveProperty('password');
    });

    it('should reject login with invalid email', async () => {
      mockQuery.mockResolvedValueOnce([]); // User not found

      const request = new Request('http://localhost:3000/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: 'nonexistent@example.com',
          password: 'password123',
        }),
      });

      const response = await loginHandler(request as any);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data).toHaveProperty('error', 'Invalid email or password');
    });

    it('should reject login with invalid password', async () => {
      const hashedPassword = await hashPassword('correctpassword');
      mockQuery.mockResolvedValueOnce([
        {
          id: 1,
          name: 'John Doe',
          email: 'john@example.com',
          password: hashedPassword,
        },
      ]);

      const request = new Request('http://localhost:3000/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: 'john@example.com',
          password: 'wrongpassword',
        }),
      });

      const response = await loginHandler(request as any);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data).toHaveProperty('error', 'Invalid email or password');
    });

    it('should reject login with missing fields', async () => {
      const request = new Request('http://localhost:3000/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: 'john@example.com',
        }),
      });

      const response = await loginHandler(request as any);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toHaveProperty('error');
    });
  });
});
