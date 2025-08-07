import { AuthenticationError, ForbiddenError } from 'apollo-server-express';
import { UserRole, User, Recognition } from '../../models/types';
import { GraphQLContext, RecognitionFilter, AnalyticsParams } from './types';

// Query resolvers
export const queries = {
  // Get current user
  me: (_: any, __: any, { user }: GraphQLContext) => {
    if (!user) {
      throw new AuthenticationError('You must be logged in');
    }
    return user;
  },

  // Get user by ID
  user: (_: any, { id }: { id: string }, { user, dataSources }: GraphQLContext) => {
    if (!user) {
      throw new AuthenticationError('You must be logged in');
    }
    
    const requestedUser = dataSources.users.getUserById(id);
    
    if (!requestedUser) {
      throw new ForbiddenError('User not found');
    }
    
    return requestedUser;
  },

  // Get users (with team filtering)
  users: (_: any, { teamId }: { teamId?: string }, { user, dataSources }: GraphQLContext) => {
    if (!user) {
      throw new AuthenticationError('You must be logged in');
    }

    // If team filter is specified
    if (teamId) {
      // Employees can only see their own team
      if (user.role === UserRole.EMPLOYEE && user.teamId !== teamId) {
        throw new ForbiddenError('You can only view users in your own team');
      }
      
      return dataSources.users.getUsersByTeam(teamId);
    }
    
    // Managers, HR, and admin can see all users
    if ([UserRole.MANAGER, UserRole.HR, UserRole.ADMIN].includes(user.role)) {
      return dataSources.users.getAllUsers();
    }
    
    // Regular employees see only their team
    return dataSources.users.getUsersByTeam(user.teamId);
  },

  // Get team by ID
  team: (_: any, { id }: { id: string }, { user, dataSources }: GraphQLContext) => {
    if (!user) {
      throw new AuthenticationError('You must be logged in');
    }
    
    return dataSources.teams.getTeamById(id);
  },

  // Get all teams
  teams: (_: any, __: any, { user, dataSources }: GraphQLContext) => {
    if (!user) {
      throw new AuthenticationError('You must be logged in');
    }
    
    // Employees only see their team
    if (user.role === UserRole.EMPLOYEE) {
      return [dataSources.teams.getTeamById(user.teamId)];
    }
    
    // Others see all teams
    return dataSources.teams.getAllTeams();
  },

  // Get recognition by ID
  recognition: (_: any, { id }: { id: string }, { user, dataSources }: GraphQLContext) => {
    if (!user) {
      throw new AuthenticationError('You must be logged in');
    }
    
    const recognition = dataSources.recognitions.getRecognitionById(id);
    
    if (!recognition) {
      throw new ForbiddenError('Recognition not found');
    }
    
    // Check if user can view this recognition
    if (!dataSources.recognitions.canUserViewRecognition(user, recognition)) {
      throw new ForbiddenError('You do not have permission to view this recognition');
    }
    
    return recognition;
  },

  // Get recognitions with filtering
  recognitions: (_: any, { filter }: { filter?: RecognitionFilter }, { user, dataSources }: GraphQLContext) => {
    if (!user) {
      throw new AuthenticationError('You must be logged in');
    }
    
    const recognitions = dataSources.recognitions.getRecognitions(filter);
    
    // Filter by visibility permissions
    return recognitions.filter((recognition: Recognition) => 
      dataSources.recognitions.canUserViewRecognition(user, recognition)
    );
  },

  // Get my sent recognitions
  myRecognitionsSent: (_: any, __: any, { user, dataSources }: GraphQLContext) => {
    if (!user) {
      throw new AuthenticationError('You must be logged in');
    }
    
    return dataSources.recognitions.getRecognitionsBySender(user.id);
  },

  // Get my received recognitions
  myRecognitionsReceived: (_: any, __: any, { user, dataSources }: GraphQLContext) => {
    if (!user) {
      throw new AuthenticationError('You must be logged in');
    }
    
    return dataSources.recognitions.getRecognitionsByRecipient(user.id);
  },

  // Get my notifications
  myNotifications: (_: any, __: any, { user, dataSources }: GraphQLContext) => {
    if (!user) {
      throw new AuthenticationError('You must be logged in');
    }
    
    return dataSources.notifications.getNotificationsForUser(user.id);
  },

  // Get new notifications (for polling)
  newNotifications: (_: any, { afterId }: { afterId?: string }, { user, dataSources }: GraphQLContext) => {
    if (!user) {
      throw new AuthenticationError('You must be logged in');
    }
    
    return dataSources.notifications.getNewNotificationsForUser(user.id, afterId);
  },

  // Get new recognitions (for polling)
  newRecognitions: (_: any, { afterId }: { afterId?: string }, { user, dataSources }: GraphQLContext) => {
    if (!user) {
      throw new AuthenticationError('You must be logged in');
    }
    
    return dataSources.recognitions.getNewRecognitionsForUser(user.id, afterId);
  },

  // Get analytics summary
  analyticsSummary: (_: any, { params }: { params?: AnalyticsParams }, { user, dataSources }: GraphQLContext) => {
    if (!user) {
      throw new AuthenticationError('You must be logged in');
    }
    
    // Employees can't access analytics
    if (user.role === UserRole.EMPLOYEE) {
      throw new ForbiddenError('You do not have permission to access analytics');
    }
    
    // Managers can only see their team's analytics
    if (user.role === UserRole.MANAGER) {
      if (params?.teamId && params.teamId !== user.teamId) {
        throw new ForbiddenError('Managers can only view analytics for their own team');
      }
      
      // Force team filter for managers
      const managerParams = { ...params, teamId: user.teamId };
      return dataSources.analytics.getAnalyticsSummary(managerParams);
    }
    
    // HR and Admin can see everything
    return dataSources.analytics.getAnalyticsSummary(params);
  }
};