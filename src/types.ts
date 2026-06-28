export interface ImpactMetrics {
  safetyImprovement: 'High' | 'Medium' | 'Low';
  co2SavingsKg: number;
  affectedResidents: number;
}

export interface VoteCounts {
  verified: number;
  needsVerification: number;
  inaccurateLocation: number;
  spamDuplicate: number;
}

export interface Report {
  id: string;
  title: string;
  description: string;
  district: string;
  category: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Reported' | 'Verified' | 'In Progress' | 'Resolved' | 'Verified Fix';
  reporterName: string;
  createdAt: string;
  updatedAt: string;
  lat: number; // For interactive visual mapping coordinates
  lng: number; // For interactive visual mapping coordinates
  upvotes: number;
  verifiedBy: string[]; // List of mock user IDs or IP/session marks
  falseFlags: number;
  falseFlaggedBy: string[];
  imageUrl?: string;
  resolutionText?: string;
  resolvedAt?: string;
  resolvedImageUrl?: string;
  aiAnalysis?: string;
  actionRequired?: string;
  estimatedImpactPoints: number;
  impactMetrics?: ImpactMetrics;
  evidenceNotes?: string[];
  voteCounts?: VoteCounts;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  points: number;
  reportsSubmitted: number;
  verificationsCompleted: number;
  badges: string[];
}

export interface PredictiveInsight {
  title: string;
  description: string;
  district: string;
  urgency: 'Critical' | 'Warning' | 'Info';
  recommendedAction: string;
  estimatedImpact: string;
}

export interface CommunityStats {
  totalResolved: number;
  totalActive: number;
  totalUpvotes: number;
  carbonSavedKg: number;
  averageFixTimeDays: number;
}
