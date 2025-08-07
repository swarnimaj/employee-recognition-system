import { withFilter } from 'graphql-subscriptions';
import { pubsub } from '../../utils/pubsub';
import { RECOGNITION_RECEIVED, NOTIFICATION_CREATED } from './mutations';
import { Recognition, Notification } from '../../models/types';

// Payload types for subscriptions
interface RecognitionReceivedPayload {
  onRecognitionReceived: Recognition;
  recipientId: string;
}

interface NotificationCreatedPayload {
  onNotificationCreated: Notification;
  userId: string;
}

// Subscription resolvers
export const subscriptions = {
  // Subscribe to recognition events
  onRecognitionReceived: {
    subscribe: withFilter(
      () => (pubsub as any).asyncIterator([RECOGNITION_RECEIVED]),
      (payload: any, variables: any, context: any) => {
        // Only send to the recipient
        return context.user && context.user.id === payload.recipientId;
      }
    ),
    resolve: (payload: any) => {
      return payload.onRecognitionReceived;
    }
  },

  // Subscribe to notification events
  onNotificationCreated: {
    subscribe: withFilter(
      () => (pubsub as any).asyncIterator([NOTIFICATION_CREATED]),
      (payload: any, variables: any, context: any) => {
        // Only send to the intended user
        return context.user && context.user.id === payload.userId;
      }
    ),
    resolve: (payload: any) => {
      return payload.onNotificationCreated;
    }
  }
};