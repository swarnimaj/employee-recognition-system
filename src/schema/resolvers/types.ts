import { VisibilityType, UserRole, User, Team, Recognition, Notification } from '../../models/types';

// GraphQL context with user and data sources
export interface GraphQLContext {
  user?: User;
  currentUser?: User;
  dataSources: {
    users: {
      getUserById: (id: string) => User | null;
      getUsersByTeam: (teamId: string) => User[];
      getAllUsers: () => User[];
      updateUser: (id: string, updates: Partial<User>) => Promise<User>;
    };
    teams: {
      getTeamById: (id: string) => Team | null;
      getAllTeams: () => Team[];
    };
    recognitions: {
      getRecognitionById: (id: string) => Recognition | null;
      getRecognitionsBySender: (senderId: string) => Recognition[];
      getRecognitionsByRecipient: (recipientId: string) => Recognition[];
      getRecognitions: (filter?: any) => Recognition[];
      getNewRecognitionsForUser: (userId: string, afterId?: string) => Recognition[];
      createRecognition: (data: Partial<Recognition>) => Promise<Recognition>;
      deleteRecognition: (id: string) => Promise<boolean>;
      canUserViewRecognition: (user: User, recognition: Recognition) => boolean;
    };
    notifications: {
      getNotificationById: (id: string) => Notification | null;
      getNotificationsForUser: (userId: string) => Notification[];
      getNewNotificationsForUser: (userId: string, afterId?: string) => Notification[];
      createNotification: (data: Partial<Notification>) => Promise<Notification>;
      markNotificationRead: (id: string) => Promise<Notification>;
      markAllNotificationsRead: (userId: string) => Promise<boolean>;
    };
    analytics: {
      getAnalyticsSummary: (params?: any) => any;
    };
  };
}

// Input types for mutations
export interface SendRecognitionInput {
  recipientId: string;
  message: string;
  emoji: string[];
  visibility: VisibilityType;
  tags?: string[];
}

export interface UpdateUserProfileInput {
  name?: string;
  email?: string;
  teamId?: string;
}

export interface RecognitionFilter {
  senderId?: string;
  recipientId?: string;
  teamId?: string;
  visibility?: VisibilityType;
  tags?: string[];
  afterId?: string;
  afterTimestamp?: string;
}

export interface AnalyticsParams {
  teamId?: string;
  startDate?: string;
  endDate?: string;
}

// Type resolvers for nested fields
export const typeResolvers = {
  User: {
    team: (user: User, _: any, { dataSources }: GraphQLContext) => {
      return dataSources.teams.getTeamById(user.teamId);
    },
    
    manager: (user: User, _: any, { dataSources }: GraphQLContext) => {
      if (!user.managerId) return null;
      return dataSources.users.getUserById(user.managerId);
    },
    
    sentRecognitions: (user: User, _: any, { currentUser, dataSources }: GraphQLContext) => {
      const recognitions = dataSources.recognitions.getRecognitionsBySender(user.id);
      
      // Filter by visibility and current user permissions
      return recognitions.filter((recognition: Recognition) => 
        dataSources.recognitions.canUserViewRecognition(currentUser!, recognition)
      );
    },
    
    receivedRecognitions: (user: User, _: any, { currentUser, dataSources }: GraphQLContext) => {
      const recognitions = dataSources.recognitions.getRecognitionsByRecipient(user.id);
      
      // Filter by visibility and current user permissions
      return recognitions.filter((recognition: Recognition) => 
        dataSources.recognitions.canUserViewRecognition(currentUser!, recognition)
      );
    }
  },
  
  Team: {
    manager: (team: Team, _: any, { dataSources }: GraphQLContext) => {
      return dataSources.users.getUserById(team.managerId);
    },
    
    members: (team: Team, _: any, { dataSources }: GraphQLContext) => {
      return dataSources.users.getUsersByTeam(team.id);
    }
  },
  
  Recognition: {
    sender: (recognition: Recognition, _: any, { currentUser, dataSources }: GraphQLContext) => {
      // Handle anonymous recognitions
      if (recognition.visibility === VisibilityType.ANONYMOUS) {
        // Show sender only to admins/HR or the sender themselves
        if (currentUser!.role === UserRole.ADMIN || 
            currentUser!.role === UserRole.HR || 
            currentUser!.id === recognition.senderId) {
          return dataSources.users.getUserById(recognition.senderId);
        }
        return null; // Hide sender for anonymous recognitions
      }
      
      return dataSources.users.getUserById(recognition.senderId);
    },
    
    recipient: (recognition: Recognition, _: any, { dataSources }: GraphQLContext) => {
      return dataSources.users.getUserById(recognition.recipientId);
    },
    
    teamContext: (recognition: Recognition, _: any, { dataSources }: GraphQLContext) => {
      if (!recognition.teamContext) return null;
      return dataSources.teams.getTeamById(recognition.teamContext);
    }
  },
  
  Notification: {
    user: (notification: Notification, _: any, { dataSources }: GraphQLContext) => {
      return dataSources.users.getUserById(notification.userId);
    },
    
    recognition: (notification: Notification, _: any, { dataSources }: GraphQLContext) => {
      return dataSources.recognitions.getRecognitionById(notification.recognitionId);
    }
  },
  
  UserCount: {
    user: (userCount: { userId: string }, _: any, { dataSources }: GraphQLContext) => {
      return dataSources.users.getUserById(userCount.userId);
    }
  },
  
  TeamCount: {
    team: (teamCount: { teamId: string }, _: any, { dataSources }: GraphQLContext) => {
      return dataSources.teams.getTeamById(teamCount.teamId);
    }
  }
};