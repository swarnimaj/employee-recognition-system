import { queries } from './queries';
import { mutations } from './mutations';
import { subscriptions } from './subscriptions';
import { typeResolvers } from './types';

// Combine all resolvers
const resolvers = {
  Query: queries,
  Mutation: mutations,
  Subscription: subscriptions,
  ...typeResolvers
};

export default resolvers;