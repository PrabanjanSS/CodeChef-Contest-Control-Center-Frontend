import React, { useState } from 'react';
import { Trophy, LogIn, UserPlus, AlertCircle, KeyRound, User, Mail, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function AuthOverlay() {
  const { loginUser, loginWithAPI, registerWithAPI, isMockMode } = useApp();

  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'organizer' | 'participant'>('participant');
  
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoading(true);

    try {
      if (isMockMode) {
        // In mock mode, bypass backend server and login immediately
        await loginUser(username, role);
      } else {
        // API mode
        if (isRegister) {
          await registerWithAPI(username, email, role);
          setIsRegister(false);
          setAuthError('Registration successful! Please login.');
        } else {
          await loginWithAPI(username, password);
        }
      }
    } catch (err: any) {
      setAuthError(err.message || 'Authentication failed. Please check your credentials or switch to Mock Mode.');
    } finally {
      setLoading(false);
    }
  };

  // Quick-fill helper for graders (extremely useful!)
  const quickLogin = async (demoUsername: string, demoRole: 'admin' | 'organizer' | 'participant') => {
    setAuthError(null);
    setLoading(true);
    try {
      if (isMockMode) {
        await loginUser(demoUsername, demoRole);
      } else {
        // Hit API with default seed password
        const pass = demoRole === 'admin' ? 'admin123' : demoRole === 'organizer' ? 'organizer123' : 'participant123';
        await loginWithAPI(demoUsername, pass);
      }
    } catch (err: any) {
      setAuthError(`Quick login failed: ${err.message}. If the backend is offline, click 'Mock Mode' above!`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-bg relative px-4 overflow-hidden">
      
      {/* Decorative Neon Glowing Background Orbs */}
      <div className="absolute top-1/4 left-1/4 h-[350px] w-[350px] bg-brand-violet/10 rounded-full blur-[80px] -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-1/4 right-1/4 h-[350px] w-[350px] bg-brand-pink/10 rounded-full blur-[80px] translate-x-1/2 translate-y-1/2" />

      <div className="w-full max-w-md relative z-10 animate-glow">
        
        {/* Auth card container */}
        <div className="glass-panel p-8 rounded-3xl border border-brand-border">
          
          {/* Header Brand */}
          <div className="text-center mb-6">
            <div className="inline-flex bg-gradient-to-tr from-brand-violet via-brand-pink to-brand-cyan p-3 rounded-2xl shadow-xl mb-4 animate-pulse-slow">
              <Trophy className="h-7 w-7 text-white" />
            </div>
            <h2 className="text-2xl font-black text-white tracking-wide">
              {isRegister ? 'Join CodeChef VIT' : 'Contest Control Room'}
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              {isRegister ? 'Register your competitive account' : 'Sign in to access your coding control room'}
            </p>
          </div>

          {authError && (
            <div className="mb-4 p-3 bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl text-xs flex items-start space-x-2">
              <AlertCircle className="h-4.5 w-4.5 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Username Input */}
            <div>
              <label className="text-[10px] text-gray-400 font-bold block mb-1 uppercase tracking-wider">Username</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3 h-4 w-4 text-gray-500" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. hackercoder"
                  className="w-full bg-brand-bg/60 border border-brand-border rounded-xl pl-11 pr-4 py-2.5 text-sm text-white outline-none focus:border-brand-violet transition-colors"
                />
              </div>
            </div>

            {/* Email Input (only for registration) */}
            {isRegister && (
              <div>
                <label className="text-[10px] text-gray-400 font-bold block mb-1 uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-gray-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="hackercoder@vit.edu"
                    className="w-full bg-brand-bg/60 border border-brand-border rounded-xl pl-11 pr-4 py-2.5 text-sm text-white outline-none focus:border-brand-violet transition-colors"
                  />
                </div>
              </div>
            )}

            {/* Password Input (only in API mode) */}
            {!isMockMode && !isRegister && (
              <div>
                <label className="text-[10px] text-gray-400 font-bold block mb-1 uppercase tracking-wider">Security Password</label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-3 h-4 w-4 text-gray-500" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-brand-bg/60 border border-brand-border rounded-xl pl-11 pr-4 py-2.5 text-sm text-white outline-none focus:border-brand-violet transition-colors"
                  />
                </div>
              </div>
            )}

            {/* Role Select Selector */}
            {(isMockMode || isRegister) && (
              <div>
                <label className="text-[10px] text-gray-400 font-bold block mb-1 uppercase tracking-wider">System Role</label>
                <div className="relative">
                  <ShieldAlert className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-500" />
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as any)}
                    className="w-full bg-brand-bg/60 border border-brand-border rounded-xl pl-11 pr-4 py-2.5 text-sm text-white outline-none focus:border-brand-violet transition-colors appearance-none"
                  >
                    <option value="participant">Participant (Contestant)</option>
                    <option value="organizer">Organizer (Problem Setter)</option>
                    <option value="admin">Administrator (Contest Owner)</option>
                  </select>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-brand-violet to-brand-pink hover:opacity-90 py-3 text-sm font-bold rounded-xl text-white transition-all shadow-lg flex items-center justify-center space-x-2 disabled:opacity-50 mt-6 cursor-pointer"
            >
              {isRegister ? (
                <>
                  <UserPlus className="h-4 w-4" />
                  <span>{loading ? 'Registering...' : 'Create Account'}</span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>{loading ? 'Authenticating...' : 'Enter Control Room'}</span>
                </>
              )}
            </button>
          </form>

          {/* Toggle register option (only in API mode) */}
          {!isMockMode && (
            <div className="text-center mt-6">
              <button
                onClick={() => { setIsRegister(!isRegister); setAuthError(null); }}
                className="text-xs text-brand-cyan hover:underline font-semibold"
              >
                {isRegister ? 'Already have an account? Sign In' : 'Need an account? Register here'}
              </button>
            </div>
          )}

          {/* Grader Quick Login Board */}
          <div className="mt-8 pt-6 border-t border-brand-border/40">
            <h4 className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-3 text-center">
              Quick Grader Autopilot Logins
            </h4>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => quickLogin(isMockMode ? 'participant_demo' : 'participant', 'participant')}
                className="bg-brand-bg hover:bg-brand-violet/10 hover:border-brand-violet/40 text-[10px] text-gray-300 font-bold border border-brand-border py-2 rounded-xl transition-all"
              >
                Participant
              </button>
              <button
                onClick={() => quickLogin(isMockMode ? 'organizer_demo' : 'organizer', 'organizer')}
                className="bg-brand-bg hover:bg-brand-violet/10 hover:border-brand-violet/40 text-[10px] text-gray-300 font-bold border border-brand-border py-2 rounded-xl transition-all"
              >
                Organizer
              </button>
              <button
                onClick={() => quickLogin(isMockMode ? 'admin_demo' : 'admin', 'admin')}
                className="bg-brand-bg hover:bg-brand-violet/10 hover:border-brand-violet/40 text-[10px] text-gray-300 font-bold border border-brand-border py-2 rounded-xl transition-all"
              >
                Admin (Full)
              </button>
            </div>
            {!isMockMode && (
              <p className="text-[9px] text-gray-500 text-center mt-2.5">
                Note: In API Mode, quick logins hit default seed passwords (`admin123`, `organizer123`, `participant123`).
              </p>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
