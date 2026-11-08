export interface ApiEnvelope<T> {
  status: string;
  message?: string;
  data: T;
}

export interface AuthTokenResponse extends ApiEnvelope<string> {
  message: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ProfileRequest {
  goal: string;
  experience: string;
  daysPerWeek: number;
  sessionLength: number;
  equipment: string;
  preferredSplit: string;
  injuries: string;
}

export interface Exercise {
  name: string;
  sets: number;
  reps: string;
  rest: string;
  rpe: number;
  notes?: string;
  alternatives?: string[];
}

export interface WorkoutDay {
  day: string;
  focus: string;
  exercises: Exercise[];
}

export interface WorkoutPlan {
  overview: {
    goal: string;
    frequency: string;
    split: string;
    notes: string;
  };
  weeklySchedule: WorkoutDay[];
  progression: string;
}

export interface PlanRow {
  id: number;
  user_id: string;
  plan_json: WorkoutPlan;
  version?: number;
  created_at?: string;
}
