import { NextRequest } from 'next/server';
import { query } from '@/lib/db';
import { hashPassword } from '@/lib/auth';
import { registerSchema } from '@/lib/validations';
import { createErrorResponse, createSuccessResponse } from '@/lib/middleware';
import { ResultSetHeader } from 'mysql2';

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json();

    // Validate input
    const validation = registerSchema.safeParse(body);
    if (!validation.success) {
      return createErrorResponse(
        validation.error.errors[0].message,
        400
      );
    }

    const { name, email, password } = validation.data;

    // Check if user already exists
    const existingUsers = await query<any[]>(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0) {
      return createErrorResponse('Email already registered', 409);
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Insert user into database
    const result = await query<ResultSetHeader>(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, hashedPassword]
    );

    // Return success response
    return createSuccessResponse(
      {
        message: 'User registered successfully',
        user: {
          id: result.insertId,
          name,
          email,
        },
      },
      201
    );
  } catch (error) {
    console.error('Registration error:', error);
    return createErrorResponse('Internal server error', 500);
  }
}
