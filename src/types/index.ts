export type SeniorityTier = 'Intern' | 'Junior' | 'Mid-Level' | 'Senior' | 'Lead/Exec';

export type ScreenerMode = 'Recruiter Mode' | 'Adversarial Hiring Bar';

export type CareerTrack =
  | 'Engineering & AI'
  | 'Product & Design'
  | 'Data & Analytics'
  | 'Marketing & Growth'
  | 'Sales & Business'
  | 'Operations & Finance';

export type PitchTone = 'Startup Direct' | 'Corporate Executive';

export type AppView = 'studio' | 'builder' | 'tracker';

export type DashboardTab = 'overview' | 'fix' | 'outreach' | 'prep';

export type ApplicationStatus = 'Draft' | 'Applied' | 'Interviewing' | 'Offer' | 'Archived';

export type ThemeMode = 'dark' | 'light';

export interface BulletAudit {
  lineNumber: number;
  raw: string;
  normalized: string;
  hasMetric: boolean;
  detectedMetrics: string[];
  weakVerbs: string[];
  hardSkills: string[];
  isFluff: boolean;
}

export interface KnockoutItem {
  requirement: string;
  severity: 'CRITICAL_KNOCKOUT' | 'HIGH_RISK';
  whyItDisqualifies: string;
  recommendation: string;
}

export interface DefendableItem {
  missingSkill: string;
  adjacentCandidateSkill: string;
  bridgeArgument: string;
}

export interface FluffAuditItem {
  id: string;
  originalBullet: string;
  lineNumber?: number;
  detectedWeakness: string;
  xyzRewrite: string;
  impactGain: string;
}

export interface PitchVariant {
  title: string;
  targetWordCount: number;
  actualWordCount: number;
  content: string;
  focus: string;
}

export interface ProofOfWorkPitches {
  hiringManagerPitch: PitchVariant;
  recruiterPitch: PitchVariant;
  linkedInInMail: {
    title: string;
    sentencesCount: number;
    content: string;
    focus: string;
  };
}

export interface CrossExamQuestion {
  id: string;
  weakClaim: string;
  grillQuestion: string;
  whyInterviewerAsks: string;
  recommendedDefense: string;
}

export interface AutopsyResult {
  timestamp: number;
  companyName: string;
  roleTitle: string;
  careerTrack: CareerTrack;
  targetSeniority: SeniorityTier;
  screenerMode: ScreenerMode;
  pitchTone: PitchTone;
  hardTechAlignmentScore: number; // 0 - 100
  seniorityCalibration: 'Under-leveled' | 'Calibrated' | 'Over-leveled';
  seniorityRationale: string;
  quantifiedImpactScore: number; // 0 - 100
  totalBullets: number;
  quantifiedBulletsCount: number;
  knockouts: KnockoutItem[];
  defendableGaps: DefendableItem[];
  fluffAudit: FluffAuditItem[];
  pitches: ProofOfWorkPitches;
  interviewDrills: CrossExamQuestion[];
  matchedSkills: string[];
  missingSkills: string[];
  fastestWins: string[];
  executiveVerdict: string;
  isAiGenerated: boolean;
}

export interface ResumeBuilderProfile {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  portfolio: string;
  summary: string;
  skills: string[];
  experienceRole: string;
  experienceCompany: string;
  experiencePeriod: string;
  education: string;
}

export interface TrackedApplication {
  id: string;
  createdAt: number;
  updatedAt: number;
  companyName: string;
  roleTitle: string;
  careerTrack: CareerTrack;
  seniority: SeniorityTier;
  status: ApplicationStatus;
  baselineScore: number;
  currentScore: number;
  notes: string;
  jobDescription: string;
  resumeText: string;
  result: AutopsyResult;
}

export interface UndoSnapshot {
  resumeText: string;
  label: string;
  rewriteId?: string;
}
