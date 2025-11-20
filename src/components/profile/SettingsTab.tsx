import { useState } from 'react';
import { LogOut, Trash2, Bell, Eye, EyeOff, Globe, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import NotificationSettings from '../settings/NotificationSettings';
import { useSound } from '../../hooks/useSound';

export default function SettingsTab() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { isEnabled: soundEnabled, volume, setEnabled: setSoundEnabled, setVolume } = useSound();
  const [settings, setSettings] = useState({
    notifications: true,
    profileVisibility: 'public',
    language: 'en',
    animations: true,
  });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleDeleteAccount = async () => {
    // This would need to be implemented with proper confirmation
    // For now, just a placeholder
    alert('Account deletion would be implemented here with proper confirmation.');
  };

  return (
    <div className="space-y-6">
      {/* Notification Settings */}
      <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
        <div className="flex items-center gap-3 mb-4">
          <Bell className="w-6 h-6 text-poker-green" />
          <h3 className="text-xl font-semibold">Notifications</h3>
        </div>
        <NotificationSettings />
      </div>

      {/* Privacy Settings */}
      <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
        <div className="flex items-center gap-3 mb-4">
          <Eye className="w-6 h-6 text-poker-green" />
          <h3 className="text-xl font-semibold">Privacy</h3>
        </div>
        <div className="space-y-4">
          <div>
            <p className="font-semibold mb-2">Profile Visibility</p>
            <div className="flex gap-2">
              <button
                onClick={() => setSettings({ ...settings, profileVisibility: 'public' })}
                className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                  settings.profileVisibility === 'public'
                    ? 'bg-poker-green text-white'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                <Eye className="w-4 h-4 inline mr-2" />
                Public
              </button>
              <button
                onClick={() => setSettings({ ...settings, profileVisibility: 'private' })}
                className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                  settings.profileVisibility === 'private'
                    ? 'bg-poker-green text-white'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                <EyeOff className="w-4 h-4 inline mr-2" />
                Private
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Language Settings */}
      <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
        <div className="flex items-center gap-3 mb-4">
          <Globe className="w-6 h-6 text-poker-green" />
          <h3 className="text-xl font-semibold">Language</h3>
        </div>
        <select
          value={settings.language}
          onChange={(e) => setSettings({ ...settings, language: e.target.value })}
          className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white"
        >
          <option value="en">English</option>
          <option value="es">Español</option>
          <option value="fr">Français</option>
          <option value="de">Deutsch</option>
        </select>
      </div>

      {/* Sound Settings */}
      <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
        <div className="flex items-center gap-3 mb-4">
          {soundEnabled ? (
            <Volume2 className="w-6 h-6 text-poker-green" />
          ) : (
            <VolumeX className="w-6 h-6 text-white/60" />
          )}
          <h3 className="text-xl font-semibold">Sound Effects</h3>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-white/60">Enable sound effects</p>
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`relative w-14 h-8 rounded-full transition-colors ${
                soundEnabled ? 'bg-poker-green' : 'bg-white/20'
              }`}
            >
              <div
                className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                  soundEnabled ? 'translate-x-6' : ''
                }`}
              />
            </button>
          </div>
          {soundEnabled && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-white/60">Volume</span>
                <span className="text-white font-semibold">{Math.round(volume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="w-full"
              />
            </div>
          )}
        </div>
      </div>

      {/* Animation Settings */}
      <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
        <div className="flex items-center gap-3 mb-4">
          <Sparkles className="w-6 h-6 text-poker-green" />
          <h3 className="text-xl font-semibold">Animations</h3>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-semibold">Enable Animations</p>
            <p className="text-sm text-white/60">Smooth animations for better experience</p>
          </div>
          <button
            onClick={() => setSettings({ ...settings, animations: !settings.animations })}
            className={`relative w-14 h-8 rounded-full transition-colors ${
              settings.animations ? 'bg-poker-green' : 'bg-white/20'
            }`}
          >
            <div
              className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                settings.animations ? 'translate-x-6' : ''
              }`}
            />
          </button>
        </div>
        <p className="text-xs text-white/50 mt-2">
          Disable for better performance or accessibility
        </p>
      </div>

      {/* Logout */}
      <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-red-500/20 hover:bg-red-500/30 border border-red-500/50 rounded-xl font-semibold transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>

      {/* Danger Zone */}
      <div className="bg-red-500/10 backdrop-blur-sm rounded-xl p-6 border border-red-500/30">
        <div className="flex items-center gap-3 mb-4">
          <Trash2 className="w-6 h-6 text-red-500" />
          <h3 className="text-xl font-semibold text-red-500">Danger Zone</h3>
        </div>
        <p className="text-white/60 mb-4">
          Once you delete your account, there is no going back. Please be certain.
        </p>
        {!showDeleteConfirm ? (
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="px-6 py-3 bg-red-500 hover:bg-red-600 rounded-xl font-semibold transition-colors"
          >
            Delete Account
          </button>
        ) : (
          <div className="space-y-3">
            <p className="text-red-400 font-semibold">Are you absolutely sure?</p>
            <div className="flex gap-3">
              <button
                onClick={handleDeleteAccount}
                className="px-6 py-3 bg-red-500 hover:bg-red-600 rounded-xl font-semibold transition-colors"
              >
                Yes, Delete My Account
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl font-semibold transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

