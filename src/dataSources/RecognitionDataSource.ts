import { DataSource } from 'apollo-datasource';
import { Recognition, User, VisibilityType, UserRole } from '../models/types';
import { recognitions } from '../db/mockData';
import { generateId } from '../db/mockData';
import { RecognitionFilter } from '../schema/resolvers/types';

export class RecognitionDataSource extends DataSource {
  private recognitions: Recognition[];

  constructor() {
    super();
    this.recognitions = recognitions;
  }

  // Find a recognition by its ID
  getRecognitionById(id: string): Recognition | null {
    return this.recognitions.find(recognition => recognition.id === id) || null;
  }

  // Get all recognitions sent by a user
  getRecognitionsBySender(senderId: string): Recognition[] {
    return this.recognitions.filter(recognition => recognition.senderId === senderId);
  }

  // Get all recognitions received by a user
  getRecognitionsByRecipient(recipientId: string): Recognition[] {
    return this.recognitions.filter(recognition => recognition.recipientId === recipientId);
  }

  // Get new recognitions for polling (real-time fallback)
  getNewRecognitionsForUser(userId: string, afterId?: string): Recognition[] {
    let userRecognitions = this.recognitions.filter(recognition => 
      recognition.recipientId === userId || recognition.senderId === userId
    );
    
    if (afterId) {
      // Only get recognitions newer than the given ID
      userRecognitions = userRecognitions.filter(recognition => 
        recognition.id > afterId
      );
    }
    
    // Return newest first, limit to 50 to keep responses manageable
    return userRecognitions
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 50);
  }

  // Get recognitions with optional filtering
  getRecognitions(filter?: RecognitionFilter): Recognition[] {
    if (!filter) {
      return [...this.recognitions];
    }

    return this.recognitions.filter(recognition => {
      // Check each filter condition
      if (filter.senderId && recognition.senderId !== filter.senderId) {
        return false;
      }
      
      if (filter.recipientId && recognition.recipientId !== filter.recipientId) {
        return false;
      }
      
      if (filter.teamId && recognition.teamContext !== filter.teamId) {
        return false;
      }
      
      if (filter.visibility && recognition.visibility !== filter.visibility) {
        return false;
      }
      
      if (filter.afterId && recognition.id <= filter.afterId) {
        return false;
      }
      
      if (filter.afterTimestamp) {
        const afterDate = new Date(filter.afterTimestamp);
        if (recognition.createdAt <= afterDate) {
          return false;
        }
      }
      
      // If we get here, recognition passes all filters
      return true;
    });
  }

  // Create a new recognition
  async createRecognition(data: Partial<Recognition>): Promise<Recognition> {
    const newRecognition: Recognition = {
      id: generateId('r'),
      senderId: data.senderId!,
      recipientId: data.recipientId!,
      message: data.message!,
      emoji: data.emoji || [],
      visibility: data.visibility!,
      tags: data.tags || [],
      teamContext: data.teamContext,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.recognitions.push(newRecognition);
    return newRecognition;
  }

  // Delete a recognition
  async deleteRecognition(id: string): Promise<boolean> {
    const originalCount = this.recognitions.length;
    this.recognitions = this.recognitions.filter(recognition => recognition.id !== id);
    return this.recognitions.length < originalCount;
  }

  // Check if user has permission to view a recognition
  canUserViewRecognition(user: User, recognition: Recognition): boolean {
    // Admins and HR can see everything
    if (user.role === UserRole.ADMIN || user.role === UserRole.HR) {
      return true;
    }

    // Public recognitions are visible to everyone
    if (recognition.visibility === VisibilityType.PUBLIC) {
      return true;
    }

    // Private recognitions only visible to sender and recipient
    if (recognition.visibility === VisibilityType.PRIVATE) {
      return user.id === recognition.senderId || user.id === recognition.recipientId;
    }

    // Anonymous recognitions visible to everyone (but sender is hidden)
    if (recognition.visibility === VisibilityType.ANONYMOUS) {
      return true;
    }

    // Default: deny access
    return false;
  }
}