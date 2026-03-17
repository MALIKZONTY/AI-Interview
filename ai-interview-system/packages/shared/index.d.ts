/**
 * Shared types for AI Interview Evaluation System
 */

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Question {
  id?: string;
  text: string;
  order?: number;
}

export interface InterviewResult {
  technicalScore: number;
  communicationScore: number;
  confidenceScore: number;
  overallScore: number;
  strengths: string[];
  improvements: string[];
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface InterviewStartResponse {
  interviewId: string;
  questions: string[];
}
