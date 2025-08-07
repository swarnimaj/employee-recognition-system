import { DataSource } from 'apollo-datasource';
import { Team } from '../models/types';
import { teams } from '../db/mockData';
import { generateId } from '../db/mockData';

export class TeamDataSource extends DataSource {
  private teams: Team[];

  constructor() {
    super();
    this.teams = teams;
  }

  // Find a team by ID
  getTeamById(id: string): Team | null {
    return this.teams.find(team => team.id === id) || null;
  }

  // Get all teams
  getAllTeams(): Team[] {
    return [...this.teams];
  }

  // Create a new team
  async createTeam(teamData: Partial<Team>): Promise<Team> {
    const newTeam: Team = {
      id: generateId('t'),
      name: teamData.name || '',
      managerId: teamData.managerId!,
      departmentId: teamData.departmentId,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.teams.push(newTeam);
    return newTeam;
  }

  // Update team info
  async updateTeam(id: string, updates: Partial<Team>): Promise<Team> {
    const teamIndex = this.teams.findIndex(team => team.id === id);
    
    if (teamIndex === -1) {
      throw new Error(`Team with ID ${id} not found`);
    }

    const updatedTeam = {
      ...this.teams[teamIndex],
      ...updates,
      updatedAt: new Date()
    };

    this.teams[teamIndex] = updatedTeam;
    return updatedTeam;
  }

  // Delete a team
  async deleteTeam(id: string): Promise<boolean> {
    const originalCount = this.teams.length;
    this.teams = this.teams.filter(team => team.id !== id);
    return this.teams.length < originalCount;
  }
}