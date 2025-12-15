import { NextRequest } from 'next/server';
import { verifyToken } from './auth';
import { JWTPayload } from '@/types';

export interface AuthenticatedRequest extends NextRequest {
  user?: JWTPayload;
}

// Middleware to verify JWT token from Authorization header
export function authenticateToken(request: NextRequest): JWTPayload | null {
  const authHeader = request.headers.get('authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.substring(7); // Remove 'Bearer ' prefix

  return verifyToken(token);
}

// Helper to create error responses
export function createErrorResponse(message: string, status: number = 400) {
  return Response.json(
    { error: message },
    { status }
  );
}

// Helper to create success responses
export function createSuccessResponse<T>(data: T, status: number = 200) {
  return Response.json(data, { status });
}
