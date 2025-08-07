import { DataSource } from 'apollo-datasource';
import { User } from '../models/types';
import { users } from '../db/mockData';
import { generateId } from '../db/mockData';

export class UserDataSource extends DataSource {
  private users: User[];

  constructor() {
    super();
    this.users = users;
  }

  // Find a user by ID
  getUserById(id: string): User | null {
    return this.users.find(user => user.id === id) || null;
  }

  // Get all users in a team
  getUsersByTeam(teamId: string): User[] {
    return this.users.filter(user => user.teamId === teamId);
  }

  // Get all users
  getAllUsers(): User[] {
    return [...this.users];
  }

  // Create a new user
  async createUser(userData: Partial<User>): Promise<User> {
    const newUser: User = {
      id: generateId('u'),
      name: userData.name || '',
      email: userData.email || '',
      role: userData.role!,
      teamId: userData.teamId!,
      managerId: userData.managerId,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.users.push(newUser);
    return newUser;
  }

  // Update user info
  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const userIndex = this.users.findIndex(user => user.id === id);
    
    if (userIndex === -1) {
      throw new Error(`User with ID ${id} not found`);
    }

    const updatedUser = {
      ...this.users[userIndex],
      ...updates,
      updatedAt: new Date()
    };

    this.users[userIndex] = updatedUser;
    return updatedUser;
  }

  // Delete a user
  async deleteUser(id: string): Promise<boolean> {
    const initialLength = this.users.length;
    this.users = this.users.filter(user => user.id !== id);
    return this.users.length < initialLength;
  }
}