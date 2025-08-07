import { AuthenticationError, ForbiddenError, UserInputError } from 'apollo-server-express';
import { VisibilityType, User, Recognition, Notification, UserRole } from '../../models/types';
import { GraphQLContext, SendRecognitionInput, UpdateUserProfileInput } from './types';
import { pubsub } from '../../utils/pubsub';

// Subscription event names
export const RECOGNITION_RECEIVED = 'RECOGNITION_RECEIVED';
export const NOTIFICATION_CREATED = 'NOTIFICATION_CREATED';

// Mutation resolvers
export const mutations = {
  // Send a recognition to someone
  sendRecognition: async (_: any, { input }: { input: SendRecognitionInput }, { user, dataSources }: GraphQLContext) => {
    if (!user) {
      throw new AuthenticationError('You must be logged in');
    }
    
    const { recipientId, message, emoji, visibility, tags } = input;
    
    // Basic validation
    if (!message || message.trim() === '') {
      throw new UserInputError('Message cannot be empty');
    }
    
    if (!emoji || emoji.length === 0) {
      throw new UserInputError('At least one emoji is required');
    }
    
    // Make sure recipient exists
    const recipient = dataSources.users.getUserById(recipientId);
    if (!recipient) {
      throw new UserInputError('Recipient not found');
    }
    
    // Can't send recognition to yourself
    if (user.id === recipientId) {
      throw new UserInputError('You cannot send recognition to yourself');
    }
    
    // Create the recognition
    const recognition = await dataSources.recognitions.createRecognition({
      senderId: user.id,
      recipientId,
      message,
      emoji,
      visibility,
      tags: tags || [],
      teamContext: recipient.teamId,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    // Create notification for recipient
    const notification = await dataSources.notifications.createNotification({
      userId: recipientId,
      recognitionId: recognition.id,
      read: false,
      createdAt: new Date()
    });
    
    // Send real-time updates
    pubsub.publish(RECOGNITION_RECEIVED, { 
      onRecognitionReceived: recognition,
      recipientId
    });
    
    pubsub.publish(NOTIFICATION_CREATED, { 
      onNotificationCreated: notification,
      userId: recipientId
    });
    
    return recognition;
  },

  // Delete a recognition
  deleteRecognition: async (_: any, { id }: { id: string }, { user, dataSources }: GraphQLContext) => {
    if (!user) {
      throw new AuthenticationError('You must be logged in');
    }
    
    const recognition = dataSources.recognitions.getRecognitionById(id);
    if (!recognition) {
      throw new UserInputError('Recognition not found');
    }
    
    // Check permissions - sender, recipient, or admin/HR can delete
    const canDelete = 
      recognition.senderId === user.id || 
      recognition.recipientId === user.id || 
      user.role === 'ADMIN' || user.role === 'HR';
      
    if (!canDelete) {
      throw new ForbiddenError('You do not have permission to delete this recognition');
    }
    
    const success = await dataSources.recognitions.deleteRecognition(id);
    return success;
  },

  // Mark notification as read
  markNotificationRead: async (_: any, { id }: { id: string }, { user, dataSources }: GraphQLContext) => {
    if (!user) {
      throw new AuthenticationError('You must be logged in');
    }
    
    const notification = dataSources.notifications.getNotificationById(id);
    if (!notification) {
      throw new UserInputError('Notification not found');
    }
    
    // Only the notification owner can mark it read
    if (notification.userId !== user.id) {
      throw new ForbiddenError('You do not have permission to update this notification');
    }
    
    const updatedNotification = await dataSources.notifications.markNotificationRead(id);
    return updatedNotification;
  },

  // Mark all notifications as read
  markAllNotificationsRead: async (_: any, __: any, { user, dataSources }: GraphQLContext) => {
    if (!user) {
      throw new AuthenticationError('You must be logged in');
    }
    
    const success = await dataSources.notifications.markAllNotificationsRead(user.id);
    return success;
  },

  // Update user profile
  updateUserProfile: async (_: any, { input }: { input: UpdateUserProfileInput }, { user, dataSources }: GraphQLContext) => {
    if (!user) {
      throw new AuthenticationError('You must be logged in');
    }
    
    const { name, email, teamId } = input;
    
    // Only admins/HR can change team assignments
    if (teamId && user.role !== UserRole.ADMIN && user.role !== UserRole.HR) {
      throw new ForbiddenError('Only admins or HR can change team assignments');
    }
    
    const updatedUser = await dataSources.users.updateUser(user.id, {
      name: name || user.name,
      email: email || user.email,
      teamId: teamId || user.teamId,
      updatedAt: new Date()
    });
    
    return updatedUser;
  }
};