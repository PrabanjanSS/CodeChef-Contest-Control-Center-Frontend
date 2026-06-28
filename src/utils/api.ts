const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

function getHeaders() {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export async function request(method: string, endpoint: string, body?: any) {
  const url = `${BASE_URL}${endpoint}`;
  const options: RequestInit = {
    method,
    headers: getHeaders(),
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);
  
  if (response.status === 204) {
    return { success: true };
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || data.error || `HTTP error! Status: ${response.status}`);
  }
  return data;
}

export const api = {
  // Auth
  register: (body: any) => request('POST', '/auth/register', body),
  login: (body: any) => request('POST', '/auth/login', body),

  // Contests
  getContests: (params?: { status?: string; page?: number; limit?: number }) => {
    let query = '';
    if (params) {
      const q = new URLSearchParams();
      if (params.status) q.append('status', params.status);
      if (params.page) q.append('page', String(params.page));
      if (params.limit) q.append('limit', String(params.limit));
      query = `?${q.toString()}`;
    }
    return request('GET', `/contests${query}`);
  },
  getContestById: (id: number) => request('GET', `/contests/${id}`),
  createContest: (body: any) => request('POST', '/contests', body),
  updateContest: (id: number, body: any) => request('PATCH', `/contests/${id}`, body),
  startContest: (id: number) => request('POST', `/contests/${id}/start`),
  endContest: (id: number) => request('POST', `/contests/${id}/end`),
  getContestAnalytics: (id: number) => request('GET', `/contests/${id}/analytics`),

  // Problems
  getProblems: (contestId: number) => request('GET', `/problems?contest_id=${contestId}`),
  createProblem: (body: any) => request('POST', '/problems', body),
  updateProblem: (id: number, body: any) => request('PATCH', `/problems/${id}`, body),
  deleteProblem: (id: number) => request('DELETE', `/problems/${id}`),

  // Participants
  registerParticipant: (body: { contest_id: number }) => request('POST', '/participants/register', body),
  getParticipants: (contestId: number) => request('GET', `/participants?contest_id=${contestId}`),

  // Submissions
  getSubmissions: (contestId: number, params?: { verdict?: string; problem_id?: number }) => {
    const q = new URLSearchParams();
    q.append('contest_id', String(contestId));
    if (params?.verdict) q.append('verdict', params.verdict);
    if (params?.problem_id) q.append('problem_id', String(params.problem_id));
    return request('GET', `/submissions?${q.toString()}`);
  },
  createSubmission: (body: any) => request('POST', '/submissions', body),
  rejudgeSubmission: (body: { submission_id: number; new_verdict: string }) => request('POST', '/submissions/rejudge', body),

  // Leaderboard
  getLeaderboard: (contestId: number) => request('GET', `/leaderboard?contest_id=${contestId}`),
  getParticipantRank: (contestId: number, userId?: number) => {
    const path = userId ? `/leaderboard/rank/${contestId}/${userId}` : `/leaderboard/rank/${contestId}`;
    return request('GET', path);
  },

  // Freeze Mode
  enableFreeze: (contestId: number) => request('POST', '/freeze/enable', { contest_id: contestId }),
  disableFreeze: (contestId: number) => request('POST', '/freeze/disable', { contest_id: contestId }),

  // Activities
  getActivities: (params?: { action?: string; page?: number; limit?: number }) => {
    let query = '';
    if (params) {
      const q = new URLSearchParams();
      if (params.action) q.append('action', params.action);
      if (params.page) q.append('page', String(params.page));
      if (params.limit) q.append('limit', String(params.limit));
      query = `?${q.toString()}`;
    }
    return request('GET', `/activities${query}`);
  }
};
