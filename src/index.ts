import { ApolloServer } from 'apollo-server-express';
import express from 'express';
import http from 'http';
import { execute, subscribe } from 'graphql';
import { SubscriptionServer } from 'subscriptions-transport-ws';
import { makeExecutableSchema } from '@graphql-tools/schema';
import typeDefs from './schema/typeDefs';
import resolvers from './schema/resolvers';
import { createDataSources } from './dataSources';
import { getUserFromToken } from './middleware/auth';

async function startServer() {
  // Set up Express app
  const app = express();
  
  // Create HTTP server
  const httpServer = http.createServer(app);
  
  // Create GraphQL schema
  const schema = makeExecutableSchema({
    typeDefs,
    resolvers,
  });
  
  // Set up WebSocket subscriptions
  const subscriptionServer = SubscriptionServer.create(
    {
      schema,
      execute,
      subscribe,
      onConnect: (connectionParams: any) => {
        // Get token from connection params
        const token = connectionParams?.authorization || connectionParams?.Authorization || '';
        
        const user = getUserFromToken(token);
        
        return { user, currentUser: user, dataSources: createDataSources() };
      },
    },
    { server: httpServer, path: '/graphql' }
  );
  
  // Create Apollo Server
  const server = new ApolloServer({
    schema,
    dataSources: createDataSources,
    context: ({ req }) => {
      // Get token from headers
      const token = req?.headers?.authorization || '';
      
      const user = getUserFromToken(token);
      
      return { user, currentUser: user };
    },
    plugins: [{
      async serverWillStart() {
        return {
          async drainServer() {
            subscriptionServer.close();
          }
        };
      }
    }],
  });
  
  // Start the server
  await server.start();
  
  server.applyMiddleware({ app: app as any });
  
  const PORT = process.env.PORT || 4000;
  httpServer.listen(PORT, () => {
    console.log(`Server ready at http://localhost:${PORT}${server.graphqlPath}`);
    console.log(`Subscriptions ready at ws://localhost:${PORT}/graphql`);
  });
}

startServer().catch(err => {
  console.error('Error starting the server:', err);
});