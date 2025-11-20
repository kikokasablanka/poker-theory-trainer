import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import LoginPage from './components/auth/LoginPage';
import SignUpPage from './components/auth/SignUpPage';
import OnboardingPage from './components/OnboardingPage';
import ProtectedRoute from './components/ProtectedRoute';
import StreakDisplay from './components/gamification/StreakDisplay';
import XPDisplay from './components/gamification/XPDisplay';
import DailyChallenge from './components/challenges/DailyChallenge';
import { useNotificationScheduler } from './hooks/useNotificationScheduler';
import { trackPageView } from './lib/analytics';

// Lazy load heavy components
const LessonScreen = lazy(() => import('./components/lessons/LessonScreen'));
const SkillTree = lazy(() => import('./components/lessons/SkillTree'));
const LeaguesScreen = lazy(() => import('./components/leaderboard/LeaguesScreen'));
const ProfileScreen = lazy(() => import('./components/profile/ProfileScreen'));

// Loading component
const LoadingSpinner = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-poker-green mx-auto mb-4"></div>
      <p className="text-gray-600">Loading...</p>
    </div>
  </div>
);

// Component to track page views
function PageViewTracker() {
  const location = useLocation();

  useEffect(() => {
    trackPageView(location.pathname);
  }, [location]);

  return null;
}

function App() {
  // Schedule notifications for authenticated users
  useNotificationScheduler();

  return (
    <Router>
      <PageViewTracker />
      <Routes>
        {/* Public auth routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />

        {/* Protected routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout>
                <div className="p-4 space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold mb-4">Home</h2>
                    <p>Welcome to Poker Theory Trainer!</p>
                  </div>
                  
                  {/* Daily Challenge */}
                  <DailyChallenge />
                  
                  {/* Gamification Section */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                    <StreakDisplay size="large" />
                    <XPDisplay size="large" />
                  </div>
                </div>
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/learn"
          element={
            <ProtectedRoute>
              <Layout>
                <Suspense fallback={<LoadingSpinner />}>
                  <SkillTree />
                </Suspense>
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/lesson/:lessonId"
          element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingSpinner />}>
                <LessonScreen />
              </Suspense>
            </ProtectedRoute>
          }
        />
        <Route
          path="/practice"
          element={
            <ProtectedRoute>
              <Layout>
                <div className="p-4">
                  <h2 className="text-2xl font-bold mb-4">Practice</h2>
                  <p>Practice your poker skills here.</p>
                </div>
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/progress"
          element={
            <ProtectedRoute>
              <Layout>
                <Suspense fallback={<LoadingSpinner />}>
                  <LeaguesScreen />
                </Suspense>
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingSpinner />}>
                <ProfileScreen />
              </Suspense>
            </ProtectedRoute>
          }
        />

        {/* Catch all - redirect to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
