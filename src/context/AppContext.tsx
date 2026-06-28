'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../utils/api';
import { 
  Contest, Problem, Participant, Submission, Activity,
  INITIAL_CONTESTS, INITIAL_PROBLEMS, INITIAL_PARTICIPANTS, INITIAL_SUBMISSIONS, INITIAL_ACTIVITIES 
} from '../utils/mockData';

interface User {
  id: number;
  username: string;
  email: string;
  role: 'admin' | 'organizer' | 'participant';
}

interface LeaderboardRow {
  rank: number;
  user_id: number;
  username: string;
  institution: string;
  solved_count: number;
  penalty: number;
  problem_status: { [key: number]: { solved: boolean; attempts: number; time?: number } };
}

interface AppContextType {
  isMockMode: boolean;
  setIsMockMode: (val: boolean) => void;
  token: string | null;
  user: User | null;
  contests: Contest[];
  activeContestId: number | null;
  activeContest: Contest | null;
  problems: Problem[];
  participants: Participant[];
  submissions: Submission[];
  activities: Activity[];
  leaderboard: LeaderboardRow[];
  loading: boolean;
  error: string | null;
  setError: (err: string | null) => void;
  
  // Auth Operations
  loginUser: (username: string, role: 'admin' | 'organizer' | 'participant') => Promise<void>;
  loginWithAPI: (username: string, password: string) => Promise<void>;
  registerWithAPI: (username: string, email: string, role: string) => Promise<void>;
  logoutUser: () => void;
  
  // Operations
  refreshAll: () => Promise<void>;
  changeContest: (contestId: number) => void;
  createContest: (name: string, description: string, start: string, end: string, status?: any) => Promise<void>;
  startContest: (id: number) => Promise<void>;
  endContest: (id: number) => Promise<void>;
  
  // Problems Operations
  addProblem: (title: string, difficulty: 'easy' | 'medium' | 'hard', points: number, timeLimit: number, memoryLimit: number) => Promise<void>;
  deleteProblem: (id: number) => Promise<void>;
  
  // Participant Register
  registerSelfForContest: () => Promise<void>;
  
  // Submission
  submitCode: (problemId: number, language: string, verdict?: string) => Promise<void>;
  rejudgeSubmission: (submissionId: number, newVerdict: string) => Promise<void>;
  
  // Freeze
  toggleFreezeMode: (enabled: boolean) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isMockMode, setIsMockModeState] = useState<boolean>(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Core datasets
  const [contests, setContests] = useState<Contest[]>(INITIAL_CONTESTS);
  const [activeContestId, setActiveContestId] = useState<number | null>(1);
  const [problems, setProblems] = useState<Problem[]>(INITIAL_PROBLEMS);
  const [participants, setParticipants] = useState<Participant[]>(INITIAL_PARTICIPANTS);
  const [submissions, setSubmissions] = useState<Submission[]>(INITIAL_SUBMISSIONS);
  const [activities, setActivities] = useState<Activity[]>(INITIAL_ACTIVITIES);
  
  // Freeze State Helpers for Mock Mode
  const [frozenLeaderboard, setFrozenLeaderboard] = useState<LeaderboardRow[] | null>(null);

  // Sync token and mock datasets from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      const storedMockMode = localStorage.getItem('isMockMode');
      
      const storedContests = localStorage.getItem('contests');
      const storedProblems = localStorage.getItem('problems');
      const storedParticipants = localStorage.getItem('participants');
      const storedSubmissions = localStorage.getItem('submissions');
      const storedActivities = localStorage.getItem('activities');

      if (storedMockMode !== null) {
        setIsMockModeState(storedMockMode === 'true');
      }
      if (storedToken) {
        setToken(storedToken);
      }
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
      if (storedContests) {
        setContests(JSON.parse(storedContests));
      }
      if (storedProblems) {
        setProblems(JSON.parse(storedProblems));
      }
      if (storedParticipants) {
        setParticipants(JSON.parse(storedParticipants));
      }
      if (storedSubmissions) {
        setSubmissions(JSON.parse(storedSubmissions));
      }
      if (storedActivities) {
        setActivities(JSON.parse(storedActivities));
      }
    }
  }, []);

  // Save mock datasets to localStorage on change
  useEffect(() => {
    if (typeof window !== 'undefined' && isMockMode) {
      localStorage.setItem('contests', JSON.stringify(contests));
      localStorage.setItem('problems', JSON.stringify(problems));
      localStorage.setItem('participants', JSON.stringify(participants));
      localStorage.setItem('submissions', JSON.stringify(submissions));
      localStorage.setItem('activities', JSON.stringify(activities));
    }
  }, [contests, problems, participants, submissions, activities, isMockMode]);

  const setIsMockMode = (val: boolean) => {
    setIsMockModeState(val);
    localStorage.setItem('isMockMode', String(val));
    setError(null);
  };

  const activeContest = contests.find(c => c.id === activeContestId) || null;

  // ── AUTHENTICATION ──────────────────────────────────────────────────────────
  
  const loginUser = async (username: string, role: 'admin' | 'organizer' | 'participant') => {
    // Local / Mock login bypass
    const mockUser: User = {
      id: role === 'admin' ? 1 : role === 'organizer' ? 2 : 10,
      username,
      email: `${username}@codechef.com`,
      role
    };
    setUser(mockUser);
    setToken('mock-jwt-token');
    localStorage.setItem('user', JSON.stringify(mockUser));
    localStorage.setItem('token', 'mock-jwt-token');
    logActivity('User Logged In (Mock)', mockUser.id, username, { role });
  };

  const loginWithAPI = async (username: string, password?: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.login({ username, password: password || 'password123' });
      const userProfile = res.data.user;
      const apiToken = res.data.token;
      
      setUser(userProfile);
      setToken(apiToken);
      localStorage.setItem('token', apiToken);
      localStorage.setItem('user', JSON.stringify(userProfile));
      
      // Auto disable mock mode on successful API login
      setIsMockMode(false);
    } catch (err: any) {
      setError(err.message || 'Login failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const registerWithAPI = async (username: string, email: string, role: string) => {
    setLoading(true);
    setError(null);
    try {
      await api.register({ username, email, password: 'password123', role });
    } catch (err: any) {
      setError(err.message || 'Registration failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logoutUser = () => {
    setUser(null);
    setToken(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  };

  // ── AUDIT LOGS HELPER (MOCK) ────────────────────────────────────────────────
  
  const logActivity = (action: string, userId: number, username: string, details: any) => {
    const newAct: Activity = {
      id: Date.now(),
      action,
      user_id: userId,
      username,
      details,
      created_at: new Date().toISOString()
    };
    setActivities(prev => [newAct, ...prev]);
  };

  // ── CONTEST CONTROLLER ──────────────────────────────────────────────────────
  
  const changeContest = (contestId: number) => {
    setActiveContestId(contestId);
    setFrozenLeaderboard(null);
  };

  const createContest = async (name: string, description: string, start: string, end: string, status: any = 'draft') => {
    if (new Date(end) <= new Date(start)) {
      throw new Error('End Time must always be greater than Start Time.');
    }
    
    if (isMockMode || !token) {
      const newId = contests.length + 1;
      const newContest: Contest = {
        id: newId,
        name,
        description,
        start_time: start,
        end_time: end,
        status,
        freeze_start_time: null
      };
      setContests(prev => [...prev, newContest]);
      logActivity('Contest Created', user?.id || 1, user?.username || 'organizer', { contest_id: newId, name });
    } else {
      setLoading(true);
      try {
        await api.createContest({ name, description, start_time: start, end_time: end, status });
        await refreshAll();
      } catch (err: any) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    }
  };

  const startContest = async (id: number) => {
    if (isMockMode) {
      setContests(prev => prev.map(c => c.id === id ? { ...c, status: 'live' } : c));
      logActivity('Contest Started', user?.id || 2, user?.username || 'organizer', { contest_id: id });
    } else {
      setLoading(true);
      try {
        await api.startContest(id);
        await refreshAll();
      } catch (err: any) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    }
  };

  const endContest = async (id: number) => {
    if (isMockMode) {
      setContests(prev => prev.map(c => c.id === id ? { ...c, status: 'ended' } : c));
      logActivity('Contest Ended', user?.id || 2, user?.username || 'organizer', { contest_id: id });
    } else {
      setLoading(true);
      try {
        await api.endContest(id);
        await refreshAll();
      } catch (err: any) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    }
  };

  // ── PROBLEMS CONTROLLER ─────────────────────────────────────────────────────

  const addProblem = async (title: string, difficulty: 'easy' | 'medium' | 'hard', points: number, timeLimit: number, memoryLimit: number) => {
    if (points < 0) throw new Error('Points cannot be negative.');
    if (!activeContestId) throw new Error('No active contest selected.');

    if (isMockMode) {
      // Check title uniqueness
      const exists = problems.some(p => p.contest_id === activeContestId && p.title.toLowerCase() === title.toLowerCase());
      if (exists) throw new Error('Problem title must be unique within a contest.');

      const newProb: Problem = {
        id: Date.now(),
        contest_id: activeContestId,
        title,
        difficulty,
        points,
        time_limit: timeLimit,
        memory_limit: memoryLimit
      };
      setProblems(prev => [...prev, newProb]);
      logActivity('Problem Created', user?.id || 2, user?.username || 'organizer', { problem_title: title, contest_id: activeContestId });
    } else {
      setLoading(true);
      try {
        await api.createProblem({
          contest_id: activeContestId,
          title,
          difficulty,
          points,
          time_limit: timeLimit,
          memory_limit: memoryLimit
        });
        await refreshAll();
      } catch (err: any) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    }
  };

  const deleteProblem = async (id: number) => {
    if (isMockMode) {
      const prob = problems.find(p => p.id === id);
      setProblems(prev => prev.filter(p => p.id !== id));
      logActivity('Problem Deleted', user?.id || 2, user?.username || 'organizer', { problem_title: prob?.title, contest_id: activeContestId });
    } else {
      setLoading(true);
      try {
        await api.deleteProblem(id);
        await refreshAll();
      } catch (err: any) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    }
  };

  // ── PARTICIPANTS REGISTRATION ───────────────────────────────────────────────

  const registerSelfForContest = async () => {
    if (!activeContestId || !user) return;
    
    if (activeContest?.status === 'live' || activeContest?.status === 'ended') {
      throw new Error('Registration has closed. You cannot register once the contest becomes Live.');
    }

    if (isMockMode) {
      const exists = participants.some(p => p.id === user.id);
      if (exists) throw new Error('Duplicate registrations are not allowed.');

      const newPart: Participant = {
        id: user.id,
        username: user.username,
        email: user.email,
        institution: "CodeChef VIT Community",
        role: 'participant'
      };
      setParticipants(prev => [...prev, newPart]);
      logActivity('Participant Registered', user.id, user.username, { contest_id: activeContestId });
    } else {
      setLoading(true);
      try {
        await api.registerParticipant({ contest_id: activeContestId });
        await refreshAll();
      } catch (err: any) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    }
  };

  // ── SUBMISSIONS SYSTEM ──────────────────────────────────────────────────────

  const submitCode = async (problemId: number, language: string, verdict?: string) => {
    if (!activeContestId || !user) return;

    if (activeContest?.status !== 'live') {
      throw new Error('Submissions are only allowed during a Live contest.');
    }

    if (new Date() > new Date(activeContest.end_time)) {
      throw new Error('Submissions cannot be made after the contest ends.');
    }

    if (isMockMode) {
      const isRegistered = participants.some(p => p.id === user.id);
      if (!isRegistered && user.role === 'participant') {
        throw new Error('You must be a registered participant to submit solutions.');
      }

      const subId = Date.now();
      const finalVerdict = (verdict as Submission['verdict']) || (Math.random() > 0.35 ? 'accepted' : 'wrong_answer');
      const newSub: Submission = {
        id: subId,
        contest_id: activeContestId,
        problem_id: problemId,
        user_id: user.id,
        language,
        submission_time: new Date().toISOString(),
        verdict: 'pending' // start as pending
      };
      
      setSubmissions(prev => [...prev, newSub]);
      logActivity('Submission Created', user.id, user.username, { submission_id: subId, problem_id: problemId });
      
      // Simulate judging transition in mock mode
      setTimeout(() => {
        setSubmissions(prev => prev.map(s => s.id === subId ? { ...s, verdict: finalVerdict } : s));
      }, 1500);

    } else {
      setLoading(true);
      try {
        await api.createSubmission({
          contest_id: activeContestId,
          problem_id: problemId,
          language,
          verdict
        });
        await refreshAll();
      } catch (err: any) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    }
  };

  const rejudgeSubmission = async (submissionId: number, newVerdict: string) => {
    if (!['pending', 'running', 'accepted', 'wrong_answer', 'runtime_error', 'time_limit_exceeded'].includes(newVerdict)) {
      throw new Error('Invalid verdict choice');
    }

    if (isMockMode) {
      const sub = submissions.find(s => s.id === submissionId);
      if (!sub) throw new Error('Submission not found.');
      
      const prevVerdict = sub.verdict;
      setSubmissions(prev => prev.map(s => s.id === submissionId ? { ...s, verdict: newVerdict as any } : s));
      logActivity('Submission Rejudged', user?.id || 2, user?.username || 'organizer', { 
        submission_id: submissionId, 
        previous_verdict: prevVerdict, 
        new_verdict: newVerdict 
      });
    } else {
      setLoading(true);
      try {
        await api.rejudgeSubmission({ submission_id: submissionId, new_verdict: newVerdict });
        await refreshAll();
      } catch (err: any) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    }
  };

  // ── FREEZE MODE ─────────────────────────────────────────────────────────────

  const toggleFreezeMode = async (enabled: boolean) => {
    if (!activeContestId) return;

    if (isMockMode) {
      if (enabled) {
        if (activeContest?.status === 'ended' || new Date() > new Date(activeContest!.end_time)) {
          throw new Error('Cannot freeze an already ended contest.');
        }
        if (activeContest?.status !== 'live') {
          throw new Error('Freeze mode can only be toggled for Live contests.');
        }

        // Cache the current leaderboard for participants
        const currentLb = calculateLeaderboard(submissions, participants, problems, activeContestId);
        setFrozenLeaderboard(currentLb);
        setContests(prev => prev.map(c => c.id === activeContestId ? { ...c, freeze_start_time: new Date().toISOString() } : c));
        logActivity('Freeze Mode Enabled', user?.id || 2, user?.username || 'organizer', { contest_id: activeContestId });
      } else {
        setFrozenLeaderboard(null);
        setContests(prev => prev.map(c => c.id === activeContestId ? { ...c, freeze_start_time: null } : c));
        logActivity('Freeze Mode Disabled', user?.id || 2, user?.username || 'organizer', { contest_id: activeContestId });
      }
    } else {
      setLoading(true);
      try {
        if (enabled) {
          await api.enableFreeze(activeContestId);
        } else {
          await api.disableFreeze(activeContestId);
        }
        await refreshAll();
      } catch (err: any) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    }
  };

  // ── LEADERBOARD ENGINE ──────────────────────────────────────────────────────
  
  const calculateLeaderboard = (
    subs: Submission[], 
    parts: Participant[], 
    probs: Problem[], 
    contestId: number,
    freezeTime: string | null = null,
    applyFreezeFilter: boolean = false
  ): LeaderboardRow[] => {
    const contestSubs = subs.filter(s => s.contest_id === contestId);
    const contestProbs = probs.filter(p => p.contest_id === contestId);
    
    // Group contest participants
    const participantRows: { [key: number]: LeaderboardRow } = {};
    
    parts.forEach(p => {
      participantRows[p.id] = {
        rank: 0,
        user_id: p.id,
        username: p.username,
        institution: p.institution,
        solved_count: 0,
        penalty: 0,
        problem_status: {}
      };
      
      contestProbs.forEach(pr => {
        participantRows[p.id].problem_status[pr.id] = {
          solved: false,
          attempts: 0
        };
      });
    });

    // Sort submissions chronologically to compute statistics
    const sortedSubs = [...contestSubs].sort((a, b) => 
      new Date(a.submission_time).getTime() - new Date(b.submission_time).getTime()
    );

    const fTime = freezeTime ? new Date(freezeTime).getTime() : null;

    sortedSubs.forEach(s => {
      const row = participantRows[s.user_id];
      if (!row) return; // not a registered participant
      
      const probStat = row.problem_status[s.problem_id];
      if (!probStat || probStat.solved) return; // already solved or invalid problem

      // If freeze filter applies and submission was after freeze time, do not count in dynamic rankings
      const isSubAfterFreeze = fTime && new Date(s.submission_time).getTime() > fTime;
      
      if (applyFreezeFilter && isSubAfterFreeze) {
        // Increment attempts under-the-hood but don't mark as solved on output
        return; 
      }

      if (s.verdict === 'accepted') {
        probStat.solved = true;
        probStat.attempts += 1;
        
        // Calculate penalty in minutes
        const contestStart = new Date(activeContest?.start_time || Date.now()).getTime();
        const subTime = new Date(s.submission_time).getTime();
        const elapsedMinutes = Math.floor((subTime - contestStart) / 60000);
        probStat.time = elapsedMinutes;
        
        row.solved_count += 1;
        // penalty = minutes elapsed + 20 * (attempts - 1)
        row.penalty += elapsedMinutes + 20 * (probStat.attempts - 1);
      } else if (s.verdict !== 'pending' && s.verdict !== 'running') {
        probStat.attempts += 1;
      }
    });

    // Convert object to array and sort
    const lbArray = Object.values(participantRows);
    lbArray.sort((a, b) => {
      if (b.solved_count !== a.solved_count) {
        return b.solved_count - a.solved_count; // higher solved count first
      }
      return a.penalty - b.penalty; // lower penalty first
    });

    // Assign rank
    let rank = 1;
    for (let i = 0; i < lbArray.length; i++) {
      if (i > 0) {
        const prev = lbArray[i - 1];
        const curr = lbArray[i];
        if (curr.solved_count !== prev.solved_count || curr.penalty !== prev.penalty) {
          rank = i + 1;
        }
      }
      lbArray[i].rank = rank;
    }

    return lbArray;
  };

  // Compile Leaderboard state
  let leaderboard: LeaderboardRow[] = [];
  if (activeContestId) {
    const isFrozen = activeContest?.freeze_start_time !== null;
    const shouldApplyFreezeFilter = isFrozen && user?.role === 'participant';

    if (isMockMode) {
      if (shouldApplyFreezeFilter && frozenLeaderboard) {
        leaderboard = frozenLeaderboard;
      } else {
        leaderboard = calculateLeaderboard(submissions, participants, problems, activeContestId);
      }
    }
  }

  // ── REFRESH ENGINE (API SYNC) ────────────────────────────────────────────────
  
  const refreshAll = async () => {
    if (isMockMode || !token || !activeContestId) return;

    setLoading(true);
    try {
      // 1. Fetch Contests
      const contestRes = await api.getContests();
      setContests(contestRes.data.contests);
      
      // 2. Fetch Problems
      const probRes = await api.getProblems(activeContestId);
      setProblems(probRes.data.problems);
      
      // 3. Fetch Participants
      const partRes = await api.getParticipants(activeContestId);
      // Backend returns registrations with joined user profiles
      const parsedParts = partRes.data.registrations.map((r: any) => ({
        id: r.user_id,
        username: r.username || `user_${r.user_id}`,
        email: r.email || '',
        institution: r.institution || 'VIT University',
        role: 'participant'
      }));
      setParticipants(parsedParts);
      
      // 4. Fetch Submissions
      const subRes = await api.getSubmissions(activeContestId);
      setSubmissions(subRes.data.submissions);
      
      // 5. Fetch Activities
      const actRes = await api.getActivities();
      setActivities(actRes.data.activities);

      // 6. Fetch Leaderboard from backend directly
      const lbRes = await api.getLeaderboard(activeContestId);
      
      // Map API leaderboard format to our app format
      const apiLb = lbRes.data.leaderboard.map((row: any, index: number) => ({
        rank: row.rank || index + 1,
        user_id: row.user_id,
        username: row.username,
        institution: row.institution || 'VIT University',
        solved_count: parseInt(row.solved_count || '0', 10),
        penalty: parseInt(row.penalty || '0', 10),
        problem_status: row.problem_status || {}
      }));
      
      // Set state directly
      leaderboard = apiLb;

    } catch (err: any) {
      console.error("API Fetch Error, continuing in offline mock data mode:", err);
      // Automatically fall back to mock mode if backend returns network error
      setError("Express backend unreachable. Running on mock data fallbacks.");
      setIsMockMode(true);
    } finally {
      setLoading(false);
    }
  };

  // Auto Refresh when contest changes or token/mock mode changes
  useEffect(() => {
    if (token && !isMockMode) {
      refreshAll();
    }
  }, [activeContestId, token, isMockMode]);

  return (
    <AppContext.Provider value={{
      isMockMode, setIsMockMode, token, user, contests, activeContestId, activeContest,
      problems, participants, submissions, activities, leaderboard, loading, error, setError,
      loginUser, loginWithAPI, registerWithAPI, logoutUser, refreshAll, changeContest,
      createContest, startContest, endContest, addProblem, deleteProblem, registerSelfForContest,
      submitCode, rejudgeSubmission, toggleFreezeMode
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
