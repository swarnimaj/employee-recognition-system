import { gql } from 'apollo-server-express';

const typeDefs = gql`
  """
  User roles for access control
  """
  enum UserRole {
    EMPLOYEE
    MANAGER
    HR
    ADMIN
    SYSTEM
  }

  """
  Recognition visibility settings
  """
  enum VisibilityType {
    PUBLIC     # Visible to everyone
    PRIVATE    # Only visible to sender and recipient
    ANONYMOUS  # Sender identity hidden from recipient
  }

  """
  User entity
  """
  type User {
    """
    Unique identifier for the user
    """
    id: ID!
    
    """
    Full name of the user
    """
    name: String!
    
    """
    Email address of the user
    """
    email: String!
    
    """
    Role of the user for access control
    """
    role: UserRole!
    
    """
    Team the user belongs to
    """
    team: Team!
    
    """
    Manager of the user (null if user is top-level)
    """
    manager: User
    
    """
    Recognitions sent by this user
    Access controlled based on visibility and role
    """
    sentRecognitions: [Recognition!]
    
    """
    Recognitions received by this user
    Access controlled based on visibility and role
    """
    receivedRecognitions: [Recognition!]
    
    """
    When the user was created
    """
    createdAt: String!
    
    """
    When the user was last updated
    """
    updatedAt: String!
  }

  """
  Team entity
  """
  type Team {
    """
    Unique identifier for the team
    """
    id: ID!
    
    """
    Name of the team
    """
    name: String!
    
    """
    Manager of the team
    """
    manager: User!
    
    """
    Members of the team
    """
    members: [User!]!
    
    """
    Department the team belongs to
    """
    department: String
    
    """
    When the team was created
    """
    createdAt: String!
    
    """
    When the team was last updated
    """
    updatedAt: String!
  }

  """
  Recognition entity representing kudos sent between employees
  """
  type Recognition {
    """
    Unique identifier for the recognition
    """
    id: ID!
    
    """
    User who sent the recognition
    Null if anonymous and viewer is not sender or admin
    """
    sender: User
    
    """
    User who received the recognition
    """
    recipient: User!
    
    """
    Message content of the recognition
    """
    message: String!
    
    """
    Emojis associated with the recognition
    """
    emoji: [String!]!
    
    """
    Visibility setting for the recognition
    """
    visibility: VisibilityType!
    
    """
    Tags for categorization and analytics
    """
    tags: [String!]
    
    """
    Team context where recognition occurred
    """
    teamContext: Team
    
    """
    When the recognition was created
    """
    createdAt: String!
    
    """
    When the recognition was last updated
    """
    updatedAt: String!
  }

  """
  Notification for recognition events
  """
  type Notification {
    """
    Unique identifier for the notification
    """
    id: ID!
    
    """
    User who should receive this notification
    """
    user: User!
    
    """
    Recognition this notification is about
    """
    recognition: Recognition!
    
    """
    Whether the notification has been read
    """
    read: Boolean!
    
    """
    When the notification was delivered to the user
    """
    deliveredAt: String
    
    """
    When the notification was created
    """
    createdAt: String!
  }

  """
  Analytics summary for recognitions
  """
  type AnalyticsSummary {
    """
    Total number of recognitions in the selected period/filter
    """
    totalRecognitions: Int!
    
    """
    Most frequently used emojis
    """
    topEmojis: [EmojiCount!]!
    
    """
    Most active recognition senders
    """
    topSenders: [UserCount!]!
    
    """
    Most recognized employees
    """
    topRecipients: [UserCount!]!
    
    """
    Recognition count by team
    """
    recognitionsByTeam: [TeamCount!]!
    
    """
    Recognition trends over time
    """
    recognitionTrend: [DateCount!]!
    
    """
    Most used tags in recognitions
    """
    topTags: [TagCount!]!
  }

  """
  Count of emoji usage for analytics
  """
  type EmojiCount {
    emoji: String!
    count: Int!
  }

  """
  Count of recognitions by user for analytics
  """
  type UserCount {
    user: User!
    count: Int!
  }

  """
  Count of recognitions by team for analytics
  """
  type TeamCount {
    team: Team!
    count: Int!
  }

  """
  Count of recognitions by date for analytics
  """
  type DateCount {
    date: String!
    count: Int!
  }

  """
  Count of tag usage for analytics
  """
  type TagCount {
    tag: String!
    count: Int!
  }

  """
  Input for filtering recognitions
  """
  input RecognitionFilter {
    """
    Filter by sender ID
    """
    senderId: ID
    
    """
    Filter by recipient ID
    """
    recipientId: ID
    
    """
    Filter by team ID
    """
    teamId: ID
    
    """
    Filter by emoji
    """
    emoji: String
    
    """
    Filter by tag
    """
    tag: String
    
    """
    Filter by visibility type
    """
    visibility: VisibilityType
    
    """
    Filter by start date (ISO string)
    """
    startDate: String
    
    """
    Filter by end date (ISO string)
    """
    endDate: String
    
    """
    Filter by ID greater than this value (for polling)
    """
    afterId: ID
    
    """
    Filter by creation date after this timestamp (for polling)
    """
    afterTimestamp: String
  }

  """
  Input for analytics parameters
  """
  input AnalyticsInput {
    """
    Team ID to filter analytics by
    """
    teamId: ID
    
    """
    Start date for analytics period (ISO string)
    """
    startDate: String
    
    """
    End date for analytics period (ISO string)
    """
    endDate: String
    
    """
    Include anonymous recognitions in analytics
    """
    includeAnonymous: Boolean
  }

  """
  Input for creating a new recognition
  """
  input RecognitionInput {
    """
    ID of the recipient
    """
    recipientId: ID!
    
    """
    Recognition message
    """
    message: String!
    
    """
    Emojis to include
    """
    emoji: [String!]!
    
    """
    Visibility setting
    """
    visibility: VisibilityType!
    
    """
    Optional tags for categorization
    """
    tags: [String!]
  }

  """
  Input for updating user profile
  """
  input UserUpdateInput {
    """
    New name for the user
    """
    name: String
    
    """
    New email for the user
    """
    email: String
    
    """
    New team ID for the user
    """
    teamId: ID
  }

  type Query {
    """
    Get the current authenticated user
    """
    me: User!
    
    """
    Get a user by ID
    Requires appropriate permissions based on role
    """
    user(id: ID!): User
    
    """
    Get a list of users with optional filtering
    Requires appropriate permissions based on role
    """
    users(teamId: ID): [User!]!
    
    """
    Get a team by ID
    Requires appropriate permissions based on role
    """
    team(id: ID!): Team
    
    """
    Get a list of teams
    Requires appropriate permissions based on role
    """
    teams: [Team!]!
    
    """
    Get a recognition by ID
    Access controlled based on visibility and role
    """
    recognition(id: ID!): Recognition
    
    """
    Get a filtered list of recognitions
    Access controlled based on visibility and role
    """
    recognitions(filter: RecognitionFilter): [Recognition!]!
    
    """
    Get recognitions sent by the current user
    """
    myRecognitionsSent: [Recognition!]!
    
    """
    Get recognitions received by the current user
    """
    myRecognitionsReceived: [Recognition!]!
    
    """
    Get unread notifications for the current user
    """
    myNotifications: [Notification!]!
    
    """
    Get new notifications after a specific ID (for polling fallback)
    """
    newNotifications(afterId: ID): [Notification!]!
    
    """
    Get new recognitions after a specific ID (for polling fallback)
    """
    newRecognitions(afterId: ID): [Recognition!]!
    
    """
    Get analytics summary
    Requires appropriate permissions based on role
    """
    analyticsSummary(params: AnalyticsInput): AnalyticsSummary!
  }

  type Mutation {
    """
    Send a recognition to another user
    """
    sendRecognition(input: RecognitionInput!): Recognition!
    
    """
    Delete a recognition (only allowed for sender, recipient, or admin)
    """
    deleteRecognition(id: ID!): Boolean!
    
    """
    Mark a notification as read
    """
    markNotificationRead(id: ID!): Notification!
    
    """
    Mark all notifications as read
    """
    markAllNotificationsRead: Boolean!
    
    """
    Update the current user's profile
    """
    updateUserProfile(input: UserUpdateInput!): User!
  }

  type Subscription {
    """
    Subscribe to receive notifications when a recognition is received
    """
    onRecognitionReceived: Recognition!
    
    """
    Subscribe to receive new notifications
    """
    onNotificationCreated: Notification!
  }
`;

export default typeDefs;