const fetch = require('node-fetch');

// Test the GraphQL API endpoints
const GRAPHQL_URL = 'http://localhost:4000/graphql';

// Test user IDs from the mock data
const TEST_USERS = {
  admin: 'u5',
  manager: 'u1', 
  employee1: 'u2',
  employee2: 'u3',
  hr: 'u4'
};

// Helper function to make GraphQL requests
async function graphqlRequest(query, variables = {}, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = token;
  
  const response = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, variables })
  });
  
  return response.json();
}

// Test auth - should fail without token, work with token
async function testAuthentication() {
  console.log('Testing authentication');
  
  // Try without auth - should fail
  const noAuthResult = await graphqlRequest(`
    query {
      me {
        id
        name
        email
      }
    }
  `);
  console.log('No auth result:', noAuthResult);
  
  // Try with auth - should work
  const authResult = await graphqlRequest(`
    query {
      me {
        id
        name
        email
        role
        team {
          id
          name
        }
      }
    }
  `, {}, TEST_USERS.employee1);
  console.log('With auth result:', authResult);
}

// Test various queries
async function testQueries() {
  console.log('Testing queries');
  
  // Get specific user
  const getUserResult = await graphqlRequest(`
    query GetUser($id: ID!) {
      user(id: $id) {
        id
        name
        email
        role
        team { name }
        manager { name }
      }
    }
  `, { id: TEST_USERS.employee1 }, TEST_USERS.admin);
  console.log('GetUser result:', getUserResult);
  
  // Get team users
  const getTeamUsersResult = await graphqlRequest(`
    query GetTeamUsers($teamId: ID) {
      users(teamId: $teamId) {
        id
        name
        role
      }
    }
  `, { teamId: 't1' }, TEST_USERS.manager);
  console.log('GetTeamUsers result:', getTeamUsersResult);
  
  // Get recognitions with filter
  const getRecognitionsResult = await graphqlRequest(`
    query GetRecognitions($filter: RecognitionFilter) {
      recognitions(filter: $filter) {
        id
        message
        emoji
        visibility
        sender { name }
        recipient { name }
        createdAt
      }
    }
  `, { filter: { visibility: 'PUBLIC' } }, TEST_USERS.employee1);
  console.log('GetRecognitions result:', getRecognitionsResult);
  
  // Get my received recognitions
  const myRecognitionsResult = await graphqlRequest(`
    query MyRecognitionsReceived {
      myRecognitionsReceived {
        id
        message
        emoji
        visibility
        sender { name }
        createdAt
      }
    }
  `, {}, TEST_USERS.employee1);
  console.log('MyRecognitionsReceived result:', myRecognitionsResult);
  
  // Get notifications
  const myNotificationsResult = await graphqlRequest(`
    query MyNotifications {
      myNotifications {
        id
        read
        createdAt
        recognition {
          message
          emoji
        }
      }
    }
  `, {}, TEST_USERS.employee1);
  console.log('MyNotifications result:', myNotificationsResult);
  
  // Test analytics (admin only)
  const analyticsResult = await graphqlRequest(`
    query AnalyticsSummary($params: AnalyticsInput) {
      analyticsSummary(params: $params) {
        totalRecognitions
        topEmojis { emoji count }
        topSenders { user { id name } count }
        topRecipients { user { id name } count }
        topTags { tag count }
      }
    }
  `, { params: {} }, TEST_USERS.admin);
  console.log('AnalyticsSummary result:', analyticsResult);
}

// Test mutations
async function testMutations() {
  console.log('Testing mutations');
  
  // Send a recognition
  const sendRecognitionResult = await graphqlRequest(`
    mutation SendRecognition($input: RecognitionInput!) {
      sendRecognition(input: $input) {
        id
        message
        emoji
        visibility
        recipient { name }
        createdAt
      }
    }
  `, {
    input: {
      recipientId: TEST_USERS.employee2,
      message: "Great work on the testing!",
      emoji: ["🎉", "👏"],
      visibility: "PUBLIC",
      tags: ["testing", "excellence"]
    }
  }, TEST_USERS.employee1);
  console.log('SendRecognition result:', sendRecognitionResult);
  
  // Mark notification as read
  const markReadResult = await graphqlRequest(`
    mutation MarkNotificationRead($id: ID!) {
      markNotificationRead(id: $id) {
        id
        read
        deliveredAt
      }
    }
  `, { id: 'n2' }, TEST_USERS.employee1);
  console.log('MarkNotificationRead result:', markReadResult);
  
  // Mark all notifications as read
  const markAllReadResult = await graphqlRequest(`
    mutation MarkAllNotificationsRead {
      markAllNotificationsRead
    }
  `, {}, TEST_USERS.employee1);
  console.log('MarkAllNotificationsRead result:', markAllReadResult);
  
  // Update profile
  const updateProfileResult = await graphqlRequest(`
    mutation UpdateUserProfile($input: UserUpdateInput!) {
      updateUserProfile(input: $input) {
        id
        name
        email
        updatedAt
      }
    }
  `, {
    input: {
      name: "Alice Employee Updated",
      email: "alice.updated@example.com"
    }
  }, TEST_USERS.employee1);
  console.log('UpdateUserProfile result:', updateProfileResult);
}

// Test error cases
async function testErrorHandling() {
  console.log('Testing error handling...');
  
  // Try to access analytics as regular employee (should fail)
  const unauthorizedAnalytics = await graphqlRequest(`
    query AnalyticsSummary($params: AnalyticsInput) {
      analyticsSummary(params: $params) {
        totalRecognitions
      }
    }
  `, { params: {} }, TEST_USERS.employee1);
  console.log('Unauthorized analytics result:', unauthorizedAnalytics);
  
  // Try to get non-existent user
  const invalidUser = await graphqlRequest(`
    query GetUser($id: ID!) {
      user(id: $id) {
        id
        name
      }
    }
  `, { id: 'invalid-id' }, TEST_USERS.admin);
  console.log('Invalid user result:', invalidUser);
}

// Test polling queries (fallback for real-time)
async function testPollingQueries() {
  console.log('Testing polling queries');
  
  // Get new notifications
  const newNotificationsResult = await graphqlRequest(`
    query NewNotifications($afterId: ID) {
      newNotifications(afterId: $afterId) {
        id
        read
        createdAt
        recognition {
          message
          emoji
          sender { name }
        }
      }
    }
  `, { afterId: null }, TEST_USERS.employee1);
  console.log('NewNotifications result:', newNotificationsResult);
  
  // Get new recognitions
  const newRecognitionsResult = await graphqlRequest(`
    query NewRecognitions($afterId: ID) {
      newRecognitions(afterId: $afterId) {
        id
        message
        emoji
        visibility
        sender { name }
        recipient { name }
        createdAt
      }
    }
  `, { afterId: null }, TEST_USERS.employee1);
  console.log('NewRecognitions result:', newRecognitionsResult);
  
  // Poll for recognitions with filter
  const pollingResult = await graphqlRequest(`
    query PollRecognitions($filter: RecognitionFilter) {
      recognitions(filter: $filter) {
        id
        message
        emoji
        visibility
        sender { name }
        recipient { name }
        createdAt
      }
    }
  `, { 
    filter: { 
      afterId: 'r1',
      visibility: 'PUBLIC'
    } 
  }, TEST_USERS.employee1);
  console.log('PollRecognitions result:', pollingResult);
}

// Run all tests
async function runAllTests() {
  console.log('Starting GraphQL API tests');
  
  try {
    await testAuthentication();
    await testQueries();
    await testMutations();
    await testErrorHandling();
    await testPollingQueries();
    
    console.log('All tests completed!');
    console.log('\nTo test manually:');
    console.log('Server: http://localhost:4000/graphql');
    console.log('Add Authorization header with user ID (u1-u5)');
    
  } catch (error) {
    console.error('Test failed:', error);
  }
}

runAllTests(); 