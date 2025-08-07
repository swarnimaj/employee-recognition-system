import { UserDataSource } from './UserDataSource';
import { TeamDataSource } from './TeamDataSource';
import { RecognitionDataSource } from './RecognitionDataSource';
import { NotificationDataSource } from './NotificationDataSource';
import { AnalyticsDataSource } from './AnalyticsDataSource';

export function createDataSources() {
  return {
    users: new UserDataSource(),
    teams: new TeamDataSource(),
    recognitions: new RecognitionDataSource(),
    notifications: new NotificationDataSource(),
    analytics: new AnalyticsDataSource()
  };
}