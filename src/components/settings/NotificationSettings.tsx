import { useState, useEffect } from 'react';
import { Bell, BellOff, Clock, TestTube } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  requestNotificationPermission,
  hasNotificationPermission,
  isNotificationSupported,
  getNotificationPreferences,
  saveNotificationPreferences,
  testNotification,
  scheduleStreakSaver,
  scheduleDailyChallenge,
  type NotificationPreferences,
} from '../../lib/notifications';
import { useAuth } from '../../hooks/useAuth';
import { useStreak } from '../../hooks/useStreak';
import { supabase } from '../../lib/supabase';

export default function NotificationSettings() {
  const { profile } = useAuth();
  const { streakStatus } = useStreak(profile);
  const [preferences, setPreferences] = useState<NotificationPreferences>(getNotificationPreferences());
  const [permissionGranted, setPermissionGranted] = useState(hasNotificationPermission());
  const [isSupported, setIsSupported] = useState(isNotificationSupported());
  const [saving, setSaving] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  useEffect(() => {
    loadPreferencesFromDB();
  }, [profile]);

  const loadPreferencesFromDB = async () => {
    if (!profile) return;

    try {
      const { data } = await supabase
        .from('user_stats')
        .select('notification_preferences')
        .eq('user_id', profile.id)
        .single();

      if (data?.notification_preferences) {
        const dbPrefs = JSON.parse(data.notification_preferences);
        setPreferences({ ...preferences, ...dbPrefs });
        saveNotificationPreferences({ ...preferences, ...dbPrefs });
      }
    } catch (error) {
      console.error('Error loading notification preferences:', error);
    }
  };

  const savePreferencesToDB = async (prefs: NotificationPreferences) => {
    if (!profile) return;

    try {
      setSaving(true);
      await supabase
        .from('user_stats')
        .upsert({
          user_id: profile.id,
          notification_preferences: JSON.stringify(prefs),
        }, {
          onConflict: 'user_id'
        });

      saveNotificationPreferences(prefs);
      setSaving(false);
    } catch (error) {
      console.error('Error saving notification preferences:', error);
      setSaving(false);
    }
  };

  const handleRequestPermission = async () => {
    const granted = await requestNotificationPermission();
    setPermissionGranted(granted);
    
    if (granted) {
      setPreferences({ ...preferences, enabled: true });
      await savePreferencesToDB({ ...preferences, enabled: true });
    }
  };

  const handleToggle = async (key: keyof NotificationPreferences, value: boolean) => {
    const newPrefs = { ...preferences, [key]: value };
    setPreferences(newPrefs);
    await savePreferencesToDB(newPrefs);

    // Reschedule notifications if needed
    if (key === 'streakSaver' && value && permissionGranted) {
      scheduleStreakSaver(streakStatus.count, newPrefs.streakSaverTime);
    }
    if (key === 'dailyChallenge' && value && permissionGranted) {
      scheduleDailyChallenge('12:00');
    }
  };

  const handleTimeChange = async (time: string) => {
    const newPrefs = { ...preferences, streakSaverTime: time };
    setPreferences(newPrefs);
    await savePreferencesToDB(newPrefs);

    if (newPrefs.streakSaver && permissionGranted) {
      scheduleStreakSaver(streakStatus.count, time);
    }
  };

  const handleTestNotification = async () => {
    try {
      await testNotification();
      setTestResult('success');
      setTimeout(() => setTestResult(null), 3000);
    } catch (error) {
      setTestResult('error');
      setTimeout(() => setTestResult(null), 3000);
    }
  };

  if (!isSupported) {
    return (
      <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-2">
          <BellOff className="w-6 h-6 text-yellow-500" />
          <h3 className="text-xl font-semibold text-yellow-500">Notifications Not Supported</h3>
        </div>
        <p className="text-white/60">
          Your browser does not support push notifications. Please use a modern browser like Chrome,
          Firefox, or Edge.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Permission Status */}
      {!permissionGranted && (
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-blue-400 mb-2">
                Enable Notifications
              </h3>
              <p className="text-white/60 text-sm">
                Get reminders to keep your streak alive and never miss a daily challenge!
              </p>
            </div>
            <button
              onClick={handleRequestPermission}
              className="px-6 py-3 bg-blue-500 hover:bg-blue-600 rounded-xl font-semibold transition-colors whitespace-nowrap"
            >
              Enable
            </button>
          </div>
        </div>
      )}

      {permissionGranted && (
        <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-6">
          <div className="flex items-center gap-3">
            <Bell className="w-6 h-6 text-green-400" />
            <div>
              <h3 className="text-lg font-semibold text-green-400">Notifications Enabled</h3>
              <p className="text-white/60 text-sm">You'll receive helpful reminders and updates</p>
            </div>
          </div>
        </div>
      )}

      {/* Main Toggle */}
      <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-semibold mb-1">Enable Notifications</h3>
            <p className="text-sm text-white/60">Master switch for all notifications</p>
          </div>
          <button
            onClick={() => handleToggle('enabled', !preferences.enabled)}
            disabled={!permissionGranted}
            className={`relative w-14 h-8 rounded-full transition-colors ${
              preferences.enabled && permissionGranted ? 'bg-poker-green' : 'bg-white/20'
            } ${!permissionGranted ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <div
              className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                preferences.enabled && permissionGranted ? 'translate-x-6' : ''
              }`}
            />
          </button>
        </div>

        {preferences.enabled && permissionGranted && (
          <div className="space-y-4 pt-4 border-t border-white/10">
            {/* Streak Saver */}
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="font-semibold mb-1">Streak Saver</p>
                <p className="text-sm text-white/60">
                  Remind me if I haven't completed a lesson today
                </p>
              </div>
              <button
                onClick={() => handleToggle('streakSaver', !preferences.streakSaver)}
                className={`relative w-14 h-8 rounded-full transition-colors ${
                  preferences.streakSaver ? 'bg-poker-green' : 'bg-white/20'
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                    preferences.streakSaver ? 'translate-x-6' : ''
                  }`}
                />
              </button>
            </div>

            {preferences.streakSaver && (
              <div className="ml-4 pl-4 border-l-2 border-poker-green/30">
                <label className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-white/60" />
                  <span className="text-sm text-white/70">Reminder time:</span>
                  <input
                    type="time"
                    value={preferences.streakSaverTime}
                    onChange={(e) => handleTimeChange(e.target.value)}
                    className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white"
                  />
                </label>
              </div>
            )}

            {/* Daily Challenge */}
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="font-semibold mb-1">Daily Challenge</p>
                <p className="text-sm text-white/60">Notify when new challenge is available</p>
              </div>
              <button
                onClick={() => handleToggle('dailyChallenge', !preferences.dailyChallenge)}
                className={`relative w-14 h-8 rounded-full transition-colors ${
                  preferences.dailyChallenge ? 'bg-poker-green' : 'bg-white/20'
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                    preferences.dailyChallenge ? 'translate-x-6' : ''
                  }`}
                />
              </button>
            </div>

            {/* League Update */}
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="font-semibold mb-1">League Updates</p>
                <p className="text-sm text-white/60">Weekly league standings and promotions</p>
              </div>
              <button
                onClick={() => handleToggle('leagueUpdate', !preferences.leagueUpdate)}
                className={`relative w-14 h-8 rounded-full transition-colors ${
                  preferences.leagueUpdate ? 'bg-poker-green' : 'bg-white/20'
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                    preferences.leagueUpdate ? 'translate-x-6' : ''
                  }`}
                />
              </button>
            </div>

            {/* Achievement Earned */}
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="font-semibold mb-1">Achievement Notifications</p>
                <p className="text-sm text-white/60">Get notified when you unlock achievements</p>
              </div>
              <button
                onClick={() => handleToggle('achievementEarned', !preferences.achievementEarned)}
                className={`relative w-14 h-8 rounded-full transition-colors ${
                  preferences.achievementEarned ? 'bg-poker-green' : 'bg-white/20'
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                    preferences.achievementEarned ? 'translate-x-6' : ''
                  }`}
                />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Test Notification */}
      {permissionGranted && (
        <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold mb-1">Test Notification</h3>
              <p className="text-sm text-white/60">Send a test notification to verify settings</p>
            </div>
            <button
              onClick={handleTestNotification}
              className="flex items-center gap-2 px-6 py-3 bg-poker-green hover:bg-green-700 rounded-xl font-semibold transition-colors"
            >
              <TestTube className="w-5 h-5" />
              Test
            </button>
          </div>
          {testResult && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-4 p-3 rounded-lg ${
                testResult === 'success'
                  ? 'bg-green-500/20 text-green-400'
                  : 'bg-red-500/20 text-red-400'
              }`}
            >
              {testResult === 'success'
                ? '✓ Test notification sent!'
                : '✗ Failed to send notification'}
            </motion.div>
          )}
        </div>
      )}

      {saving && (
        <div className="text-center text-white/60 text-sm">Saving preferences...</div>
      )}
    </div>
  );
}

