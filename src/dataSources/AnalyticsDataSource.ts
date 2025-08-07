import { DataSource } from 'apollo-datasource';
import { AnalyticsSummary, EmojiCount, UserCount, TeamCount, DateCount, TagCount } from '../models/types';
import { recognitions } from '../db/mockData';
import { AnalyticsParams } from '../schema/resolvers/types';

export class AnalyticsDataSource extends DataSource {
  constructor() {
    super();
  }

  // Generate analytics summary with optional filtering
  getAnalyticsSummary(params?: AnalyticsParams): AnalyticsSummary {
    // Start with all recognitions, filter as needed
    let filteredRecognitions = [...recognitions];
    
    // Apply filters if provided
    if (params) {
      if (params.teamId) {
        filteredRecognitions = filteredRecognitions.filter(r => r.teamContext === params.teamId);
      }
      if (params.startDate) {
        const startDate = new Date(params.startDate);
        filteredRecognitions = filteredRecognitions.filter(r => r.createdAt >= startDate);
      }
      if (params.endDate) {
        const endDate = new Date(params.endDate);
        filteredRecognitions = filteredRecognitions.filter(r => r.createdAt <= endDate);
      }
    }

    // Count emoji usage across all recognitions
    const emojiCounts: Record<string, number> = {};
    filteredRecognitions.forEach(recognition => {
      recognition.emoji.forEach((emoji: string) => {
        emojiCounts[emoji] = (emojiCounts[emoji] || 0) + 1;
      });
    });
    
    // Get top 5 most used emojis
    const topEmojis: EmojiCount[] = Object.entries(emojiCounts)
      .map(([emoji, count]) => ({ emoji, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Count how many recognitions each user sent
    const senderCounts: Record<string, number> = {};
    filteredRecognitions.forEach(recognition => {
      senderCounts[recognition.senderId] = (senderCounts[recognition.senderId] || 0) + 1;
    });
    
    const topSenders: UserCount[] = Object.entries(senderCounts)
      .map(([userId, count]) => ({ userId, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Count how many recognitions each user received
    const recipientCounts: Record<string, number> = {};
    filteredRecognitions.forEach(recognition => {
      recipientCounts[recognition.recipientId] = (recipientCounts[recognition.recipientId] || 0) + 1;
    });
    
    const topRecipients: UserCount[] = Object.entries(recipientCounts)
      .map(([userId, count]) => ({ userId, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Count recognitions by team
    const teamCounts: Record<string, number> = {};
    filteredRecognitions.forEach(recognition => {
      if (recognition.teamContext) {
        teamCounts[recognition.teamContext] = (teamCounts[recognition.teamContext] || 0) + 1;
      }
    });
    
    const recognitionsByTeam: TeamCount[] = Object.entries(teamCounts)
      .map(([teamId, count]) => ({ teamId, count }))
      .sort((a, b) => b.count - a.count);

    // Group recognitions by date for trend analysis
    const dateCounts: Record<string, number> = {};
    filteredRecognitions.forEach(recognition => {
      const date = recognition.createdAt.toISOString().split('T')[0];
      dateCounts[date] = (dateCounts[date] || 0) + 1;
    });
    
    const recognitionTrend: DateCount[] = Object.entries(dateCounts)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Count tag usage
    const tagCounts: Record<string, number> = {};
    filteredRecognitions.forEach(recognition => {
      recognition.tags.forEach((tag: string) => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
    });
    
    // Get top 10 most used tags
    const topTags: TagCount[] = Object.entries(tagCounts)
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return {
      totalRecognitions: filteredRecognitions.length,
      topEmojis,
      topSenders,
      topRecipients,
      recognitionsByTeam,
      recognitionTrend,
      topTags
    };
  }
}