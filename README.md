# Employee Recognition System - GraphQL API

## Overview

This is a GraphQL API for an employee recognition system that lets people send kudos to each other in real-time. It's built to handle the kind of ambiguous requirements you get in real-world projects, like "make it real-time unless it's hard, then batch it every 10 minutes". The system supports analytics, role-based access, and is ready for future features like badges and reactions.

## Features

### Core Stuff
- **Send Recognitions**: People can send kudos with messages and emojis
- **Visibility Controls**: Public, private, or anonymous recognitions
- **Real-time Notifications**: WebSocket subscriptions for instant updates
- **Role-based Access**: Different permissions for employees, managers, HR, admins
- **Analytics**: Team and keyword analytics (with role restrictions)
- **Integration Ready**: Designed to work with Slack/Teams

### Advanced Features
- **Fallback Mechanisms**: Polling queries when real-time fails
- **Flexible Filtering**: Rich query capabilities with multiple filters
- **Extensible Data Model**: Ready for badges, reactions, comments, etc.
- **Security**: Field-level access control and input validation

## Setup Instructions

### Prerequisites
- Node.js (v14+)
- npm or yarn

### Installation
```bash
npm install
```

### Running the Server
```bash
npm run dev
```

The API will be available at:
- **HTTP**: http://localhost:4000/graphql
- **WebSocket**: ws://localhost:4000/graphql (for subscriptions)

### Testing the API
```bash
node test-api.js
```

## API Documentation

### Authentication

For testing, we simulate authentication by passing a user ID in the Authorization header:

•	User ID u1: John Manager — a Manager on the Engineering team.
•	User ID u2: Alice Employee — an Employee on the Engineering team.
•	User ID u3: Bob Employee — an Employee on the Engineering team.
•	User ID u4: Carol HR — part of the HR role on the HR & Admin team.
•	User ID u5: Dave Admin — an Admin on the HR & Admin team.


**Example:**
```
Authorization: u2
```

### Core Operations

#### Queries
- `me`: Get current user profile
- `user(id)`: Get user by ID (with permissions)
- `users(teamId)`: Get users with team filtering
- `recognitions(filter)`: Get recognitions with rich filtering
- `myRecognitionsSent/Received`: Get user's own recognitions
- `analyticsSummary(params)`: Get analytics (role-restricted)

#### Mutations
- `sendRecognition(input)`: Send kudos to another user
- `deleteRecognition(id)`: Delete recognition (with permissions)
- `markNotificationRead(id)`: Mark notification as read
- `updateUserProfile(input)`: Update user profile

#### Subscriptions
- `onRecognitionReceived`: Real-time recognition notifications
- `onNotificationCreated`: Real-time notification updates

### Example Usage

Check out the `examples/` directory for GraphQL operations:
- `queries.graphql`: Example queries for fetching data
- `mutations.graphql`: Example mutations for modifying data
- `subscriptions.graphql`: Example subscriptions for real-time updates

## Architecture & Design Decisions

### 1. Real-time Strategy

**What we decided**: WebSocket subscriptions as primary, with polling fallback

**Why we did this**: 
- Real-time updates are crucial for user engagement
- WebSocket subscriptions give immediate feedback
- Polling fallback ensures reliability when WebSocket fails
- This handles the ambiguous requirement: "Real-time updates are a must, unless they're hard. Then batch everything every 10 minutes"

**How it works**:
```typescript
// Primary: WebSocket subscriptions
subscription OnRecognitionReceived {
  onRecognitionReceived { ... }
}

// Fallback: Polling queries
query NewNotifications($afterId: ID) {
  newNotifications(afterId: $afterId) { ... }
}
```

### 2. Access Control & Security

**What we decided**: Comprehensive role-based system with field-level security

**Why we did this**:
- Different user types need different access levels
- Managers need team analytics, HR needs company-wide data
- Anonymous recognitions need special handling
- Field-level security prevents data leakage

**How it works**:
- **Employees**: Can only see their team, basic operations
- **Managers**: Team analytics, team member management
- **HR**: Company-wide analytics, user management
- **Admin**: Full system access

### 3. Data Model Design

**What we decided**: Rich metadata model supporting analytics and future features

**Why we did this**:
- Analytics requirements need rich data (tags, timestamps, team context)
- Future features like badges and reactions need extensible structure
- Integration with external systems needs webhook-ready design

**Key design elements**:
```typescript
interface Recognition {
  tags: string[];           // For analytics and categorization
  teamContext: string;      // For team-based analytics
  visibility: VisibilityType; // For access control
  emoji: string[];          // For engagement metrics
}
```

### 4. Integration Architecture

**What we decided**: Event-based architecture with clean separation

**Why we did this**:
- Slack/Teams integration needs webhook support
- Clean separation allows easy external system integration
- Event-driven design supports future integrations

**How it works**:
- PubSub pattern for real-time events
- Webhook-ready payload structures
- Clean data source abstraction

## Handling Ambiguous Requirements

### 1. Real-time vs. Batch Updates

**The ambiguous requirement**: "Real-time updates are a must… unless they're hard. Then batch everything every 10 minutes"

**How we solved it**: 
- Implemented real-time as primary via GraphQL subscriptions
- Created polling fallback queries (`newNotifications`, `newRecognitions`)
- Can easily switch to batch processing if needed
- Provides both immediate updates and reliability

### 2. Analytics Requirements

**The ambiguous requirement**: "We'll need to integrate this with the company's internal communication platform such as Slack or Microsoft Teams"

**How we solved it**:
- Built flexible analytics system with team and keyword filtering
- Stored rich metadata (tags, timestamps, team context)
- Created webhook-ready payload structures
- Designed for easy integration with external platforms

### 3. Role-based Access Control

**The ambiguous requirement**: "Role-based access control (especially for managers, HR, and cross-functional leads)"

**How we solved it**:
- Implemented comprehensive role system beyond basic requirements
- Added field-level security for sensitive data
- Created different permission levels for analytics access
- Built flexible permission checking system

### 4. Future Extensibility

**The ambiguous requirement**: "Extensibility to future features (badges, likes, reactions, comments)"

**How we solved it**:
- Designed data model to support future features
- Created extensible type system
- Built event-based architecture for new features
- Maintained clean separation of concerns

## Technical Decisions & Assumptions

### 1. Technology Stack

**GraphQL with Apollo Server**:
- **Why**: Real-time subscriptions, flexible queries, strong typing
- **What we considered**: REST API with WebSocket
- **Why we chose GraphQL**: Better developer experience and real-time capabilities

**TypeScript**:
- **Why**: Type safety, better developer experience, easier maintenance
- **What we considered**: JavaScript
- **Why we chose TypeScript**: Reduces bugs and improves code quality

### 2. Data Storage

**In-Memory Storage for Demo**:
- **Why**: Simple setup, fast development, easy testing
- **What we'd use in production**: PostgreSQL or similar
- **Why we chose this**: Focus on API design, not database setup

### 3. Authentication

**Simple Token-based for Demo**:
- **Why**: Easy testing, clear demonstration
- **What we'd use in production**: JWT or OAuth2
- **Why we chose this**: Simplicity for demonstration purposes

### 4. Error Handling

**Comprehensive Error Types**:
- **Why**: Clear feedback, proper HTTP status codes
- **What we implemented**: AuthenticationError, ForbiddenError, UserInputError
- **Why we chose this**: Better developer experience and debugging

## Performance Considerations

### 1. Query Optimization
- Implemented efficient filtering in data sources
- Added pagination support via `afterId` parameters
- Limited result sets to prevent overwhelming responses

### 2. Real-time Performance
- WebSocket connections for immediate updates
- Efficient PubSub pattern for event distribution
- Fallback polling for reliability

### 3. Security Performance
- Field-level security checks
- Role-based filtering at resolver level
- Efficient permission checking

## Future Extensibility

The API is designed to be extended with:

### 1. New Features
- **Reactions and Comments**: Data model supports adding these features
- **Badges and Achievements**: Recognition system can be extended with special recognition types
- **Advanced Analytics**: Data structure supports more complex reporting
- **Team Hierarchies**: Model supports department and reporting structures

### 2. Integration Points
- **Slack/Teams**: Webhook-ready payload structures
- **Email Notifications**: Event-based architecture supports email triggers
- **Mobile Apps**: GraphQL subscriptions work well with mobile clients
- **Third-party Analytics**: Rich metadata supports external analytics tools

### 3. Scalability
- **Database Migration**: Easy to switch from in-memory to persistent storage
- **Caching**: GraphQL resolvers can be easily cached
- **Microservices**: Clean separation allows service decomposition
- **Load Balancing**: Stateless design supports horizontal scaling

## Testing

### Manual Testing
Use the provided test script:
```bash
node test-api.js
```

### GraphQL Playground
Visit http://localhost:4000/graphql for interactive testing

### Subscription Testing
Use tools like GraphQL Playground or Apollo Studio that support WebSocket connections

## Troubleshooting

### Common Issues

1. **Authentication Errors**: Make sure Authorization header is set with valid user ID
2. **Subscription Issues**: Check WebSocket connection and user permissions
3. **Analytics Access**: Verify user role has analytics permissions
4. **Real-time Not Working**: Try polling queries as fallback

### Debug Mode
Enable detailed logging by setting environment variables or modifying the server configuration.