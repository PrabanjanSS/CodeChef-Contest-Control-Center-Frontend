'use client';

import React, { useState } from 'react';
import { AppProvider, useApp } from '../context/AppContext';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import AuthOverlay from '../components/AuthOverlay';
import DashboardView from '../components/DashboardView';
import ParticipantsView from '../components/ParticipantsView';
import SubmissionsView from '../components/SubmissionsView';
import LeaderboardView from '../components/LeaderboardView';
import AnalyticsView from '../components/AnalyticsView';
import ActivitiesView from '../components/ActivitiesView';

function MainDashboardContent() {
  const { token } = useApp();
  const [activeTab, setActiveTab] = useState('dashboard');

  // If no auth token, render authorization screen
  if (!token) {
    return <AuthOverlay />;
  }

  // Dynamic View Renderer
  const renderView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'participants':
        return <ParticipantsView />;
      case 'submissions':
        return <SubmissionsView />;
      case 'leaderboard':
        return <LeaderboardView />;
      case 'analytics':
        return <AnalyticsView />;
      case 'activities':
        return <ActivitiesView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex h-screen w-screen bg-brand-bg text-gray-200 overflow-hidden font-sans">
      {/* Sidebar Navigation */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Header Controls */}
        <Header />

        {/* Scrollable Viewport */}
        <main className="flex-1 overflow-y-auto p-8 bg-brand-bg relative">
          {/* Decorative glowing gradient blur elements */}
          <div className="absolute top-20 right-20 h-72 w-72 bg-brand-violet/5 rounded-full blur-[80px] -z-10 pointer-events-none" />
          <div className="absolute bottom-20 left-20 h-72 w-72 bg-brand-pink/5 rounded-full blur-[80px] -z-10 pointer-events-none" />
          
          <div className="max-w-7xl mx-auto animate-fade-in">
            {renderView()}
          </div>
        </main>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <AppProvider>
      <MainDashboardContent />
    </AppProvider>
  );
}
