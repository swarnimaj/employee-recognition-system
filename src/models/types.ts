// User roles for access control
export enum UserRole {
    EMPLOYEE = 'EMPLOYEE',
    MANAGER = 'MANAGER',
    HR = 'HR',
    ADMIN = 'ADMIN',
    SYSTEM = 'SYSTEM'
  }
  
  // Recognition visibility settings
  export enum VisibilityType {
    PUBLIC = 'PUBLIC',
    PRIVATE = 'PRIVATE',
    ANONYMOUS = 'ANONYMOUS'
  }
  
  // User entity
  export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    teamId: string;
    managerId?: string;
    createdAt: Date;
    updatedAt: Date;
  }
  
  // Recognition entity
  export interface Recognition {
    id: string;
    senderId: string;
    recipientId: string;
    message: string;
    emoji: string[];
    visibility: VisibilityType;
    tags: string[];
    teamContext?: string;
    createdAt: Date;
    updatedAt: Date;
  }
  
  // Team entity
  export interface Team {
    id: string;
    name: string;
    managerId: string;
    departmentId?: string;
    createdAt: Date;
    updatedAt: Date;
  }
  
  // Notification entity
  export interface Notification {
    id: string;
    userId: string;
    recognitionId: string;
    read: boolean;
    deliveredAt?: Date;
    createdAt: Date;
  }
  
  // Webhook payload for external integrations
  export interface RecognitionWebhookPayload {
    recognitionId: string;
    recipientName: string;
    senderName?: string; // Hidden for anonymous recognitions
    message: string;
    emoji: string[];
    visibility: string;
    timestamp: string;
  }
  
  // External recognition request
  export interface ExternalRecognitionRequest {
    senderId: string;
    senderExternalSystem: string;
    recipientId: string;
    message: string;
    emoji: string[];
    visibility: string;
    apiKey: string;
  }

  // Analytics types
export interface AnalyticsSummary {
  totalRecognitions: number;
  topEmojis: EmojiCount[];
  topSenders: UserCount[];
  topRecipients: UserCount[];
  recognitionsByTeam: TeamCount[];
  recognitionTrend: DateCount[];
  topTags: TagCount[];
}

export interface EmojiCount {
  emoji: string;
  count: number;
}

export interface UserCount {
  userId: string;
  count: number;
}

export interface TeamCount {
  teamId: string;
  count: number;
}

export interface DateCount {
  date: string;
  count: number;
}

export interface TagCount {
  tag: string;
  count: number;
}