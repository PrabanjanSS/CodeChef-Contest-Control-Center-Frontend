export interface Contest {
  id: number;
  name: string;
  description: string;
  start_time: string;
  end_time: string;
  status: 'draft' | 'scheduled' | 'live' | 'ended';
  freeze_start_time: string | null;
}

export interface Problem {
  id: number;
  contest_id: number;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
  time_limit: number;
  memory_limit: number;
}

export interface Participant {
  id: number;
  username: string;
  email: string;
  institution: string;
  role: 'participant' | 'organizer' | 'admin';
}

export interface Submission {
  id: number;
  contest_id: number;
  problem_id: number;
  user_id: number;
  language: string;
  submission_time: string;
  verdict: 'pending' | 'running' | 'accepted' | 'wrong_answer' | 'runtime_error' | 'time_limit_exceeded';
}

export interface Activity {
  id: number;
  action: string;
  user_id: number;
  username: string;
  details: any;
  created_at: string;
}

export const INITIAL_CONTESTS: Contest[] = [
  {
    id: 1,
    name: "CodeChef VIT Grand Showdown",
    description: "The ultimate competitive programming battle organized by CodeChef VIT! Test your algorithms against the best minds.",
    start_time: new Date(Date.now() - 3600 * 1000).toISOString(), // started 1 hour ago
    end_time: new Date(Date.now() + 7200 * 1000).toISOString(),   // ends in 2 hours
    status: 'live',
    freeze_start_time: null
  },
  {
    id: 2,
    name: "VIT Code Blitz #12",
    description: "Weekly programming warm-up. Short, fast, and competitive.",
    start_time: new Date(Date.now() + 3 * 24 * 3600 * 1000).toISOString(), // starts in 3 days
    end_time: new Date(Date.now() + 3 * 24 * 3600 * 1000 + 7200 * 1000).toISOString(),
    status: 'scheduled',
    freeze_start_time: null
  },
  {
    id: 3,
    name: "CodeChef VIT Spring CodeFest",
    description: "Spring competitive coding contest focusing on graph algorithms and dynamic programming.",
    start_time: new Date(Date.now() - 10 * 3600 * 1000).toISOString(), // ended yesterday
    end_time: new Date(Date.now() - 7 * 3600 * 1000).toISOString(),
    status: 'ended',
    freeze_start_time: null
  }
];

export const INITIAL_PROBLEMS: Problem[] = [
  {
    id: 101,
    contest_id: 1,
    title: "Sum of Two Numbers",
    difficulty: 'easy',
    points: 100,
    time_limit: 1000,
    memory_limit: 256
  },
  {
    id: 102,
    contest_id: 1,
    title: "Binary Tree Path Sum",
    difficulty: 'medium',
    points: 200,
    time_limit: 1500,
    memory_limit: 256
  },
  {
    id: 103,
    contest_id: 1,
    title: "Optimal Segment Tree Query",
    difficulty: 'hard',
    points: 350,
    time_limit: 2000,
    memory_limit: 512
  },
  {
    id: 201,
    contest_id: 2,
    title: "Array Rotation",
    difficulty: 'easy',
    points: 100,
    time_limit: 1000,
    memory_limit: 128
  }
];

export const INITIAL_PARTICIPANTS: Participant[] = [
  { id: 10, username: "alice", email: "alice@vit.edu", institution: "Vellore Institute of Technology", role: 'participant' },
  { id: 11, username: "bob", email: "bob@srm.edu", institution: "SRM University", role: 'participant' },
  { id: 12, username: "charlie", email: "charlie@mit.edu", institution: "Manipal Institute of Technology", role: 'participant' },
  { id: 13, username: "david", email: "david@vit.edu", institution: "Vellore Institute of Technology", role: 'participant' },
  { id: 14, username: "elena", email: "elena@iit.edu", institution: "IIT Madras", role: 'participant' },
  { id: 15, username: "frank", email: "frank@vit.edu", institution: "Vellore Institute of Technology", role: 'participant' }
];

export const INITIAL_SUBMISSIONS: Submission[] = [
  { id: 501, contest_id: 1, problem_id: 101, user_id: 10, language: "cpp", submission_time: new Date(Date.now() - 3000 * 1000).toISOString(), verdict: "accepted" },
  { id: 502, contest_id: 1, problem_id: 101, user_id: 11, language: "python", submission_time: new Date(Date.now() - 2800 * 1000).toISOString(), verdict: "accepted" },
  { id: 503, contest_id: 1, problem_id: 102, user_id: 10, language: "java", submission_time: new Date(Date.now() - 2500 * 1000).toISOString(), verdict: "wrong_answer" },
  { id: 504, contest_id: 1, problem_id: 102, user_id: 10, language: "java", submission_time: new Date(Date.now() - 2200 * 1000).toISOString(), verdict: "accepted" },
  { id: 505, contest_id: 1, problem_id: 103, user_id: 12, language: "cpp", submission_time: new Date(Date.now() - 2000 * 1000).toISOString(), verdict: "time_limit_exceeded" },
  { id: 506, contest_id: 1, problem_id: 101, user_id: 13, language: "python", submission_time: new Date(Date.now() - 1500 * 1000).toISOString(), verdict: "accepted" },
  { id: 507, contest_id: 1, problem_id: 102, user_id: 11, language: "cpp", submission_time: new Date(Date.now() - 1000 * 1000).toISOString(), verdict: "runtime_error" }
];

export const INITIAL_ACTIVITIES: Activity[] = [
  { id: 1001, action: "Contest Created", user_id: 1, username: "admin", details: { contest_name: "CodeChef VIT Grand Showdown" }, created_at: new Date(Date.now() - 4000 * 1000).toISOString() },
  { id: 1002, action: "Participant Registered", user_id: 10, username: "alice", details: { contest_id: 1 }, created_at: new Date(Date.now() - 3800 * 1000).toISOString() },
  { id: 1003, action: "Participant Registered", user_id: 11, username: "bob", details: { contest_id: 1 }, created_at: new Date(Date.now() - 3700 * 1000).toISOString() },
  { id: 1004, action: "Contest Started", user_id: 2, username: "organizer", details: { contest_id: 1 }, created_at: new Date(Date.now() - 3600 * 1000).toISOString() },
  { id: 1005, action: "Submission Created", user_id: 10, username: "alice", details: { submission_id: 501, problem_title: "Sum of Two Numbers" }, created_at: new Date(Date.now() - 3000 * 1000).toISOString() }
];
