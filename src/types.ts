/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserSession {
  name: string;
  email: string;
  username: string;
  isLoggedIn: boolean;
  provider?: "google" | "local";
  targetRole?: string;
  preferredLanguage?: string;
  learnDuration?: string;
  hoursPerDay?: string;
  onboarded?: boolean;
  registrationDate?: string;
}

export type TechnicalBackground = "No Experience" | "Beginner" | "Intermediate" | "Advanced";

export interface Task {
  id: string;
  title: string;
  whatToStudy: string;
  practiceTarget: string;
  resource: string;
  successCriteria: string;
  completed: boolean;
}

export interface RoadmapWeek {
  week: number;
  goal: string;
  estimatedHours: number;
  tasks: Task[];
  milestone: string;
  progress: number;
}

export interface GeneratedRoadmap {
  skill: string;
  timeline: string; // 'Crash Plan' | 'Balanced Plan' | 'Detailed Plan'
  readinessScore: number;
  progress: number;
  roadmap: RoadmapWeek[];
}

export interface AttendanceRecord {
  presentDays: string[]; // List of YYYY-MM-DD strings
  streak: number;
  attendancePercent: number;
}

export interface VideoTopic {
  title: string;
  youtubeUrl: string;
  duration: string;
}

export interface KnowledgePage {
  slug: string;
  title: string;
  category: string;
  overview: string;
  topics: string[];
  resources: string[];
  practiceProblems: string[];
  videos: VideoTopic[];
  completed: boolean;
}

export interface CompanyCard {
  name: string;
  category: "Product" | "Service" | "Startup";
  difficulty: "Easy" | "Medium" | "Hard" | "Elite";
  requiredSkills: string[];
  readiness: number;
  studyPath: string;
  careersLink: string;
  resources: string[];
  description: string;
  roles?: string[];
}

export interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: string;
}

export interface InterviewQuestion {
  id: number;
  question: string;
  category: string;
  hint?: string;
}

export interface SavedInterviewSession {
  id: string;
  date: string;
  mode: string;
  questionsCount: number;
  feedbackScore: number;
  feedbackText: string;
  questionsWithResponses: {
    question: string;
    responseLengthSeconds: number;
    score: number;
    feedback: string;
  }[];
}

export interface ATSAnalysisResult {
  atsScore: number;
  missingSkills: string[];
  recommendedProjects: string[];
  improvementSuggestions: string[];
  impactOpportunities?: string[];
}
