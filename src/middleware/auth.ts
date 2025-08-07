import { UserRole, User } from '../models/types';
import { users } from '../db/mockData';

// Get user from token (demo implementation)
export const getUserFromToken = (token?: string): User | undefined => {
  if (!token) {
    return undefined;
  }

  // For demo just use token as user ID
  // In production, you'd verify JWT or other token
  const user = users.find(u => u.id === token);
  return user;
};

// Check if user has required role
export const checkUserRole = (user: User | undefined, requiredRole: UserRole): boolean => {
  if (!user) {
    return false;
  }

  // Admins can do anything
  if (user.role === UserRole.ADMIN) {
    return true;
  }

  // Check if user has the required role
  return user.role === requiredRole;
};