import { useEffect, useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Download, TrendingUp } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useProfile } from '../../hooks/useProfile';
import { supabase } from '../../lib/supabase';
import type { UserStats } from '../../hooks/useProfile';

interface StatsTabProps {
  stats: UserStats | null;
}

export default function StatsTab({ stats }: StatsTabProps) {
  const { profile } = useAuth();
  const { exportData } = useProfile(profile);
  const [xpData, setXpData] = useState<any[]>([]);
  const [categoryData, setCategoryData] = useState<any[]>([]);

  useEffect(() => {
    if (profile) {
      loadChartData();
    }
  }, [profile]);

  const loadChartData = async () => {
    if (!profile) return;

    // Get XP over time (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { data: lessons } = await supabase
      .from('lessons_completed')
      .select('created_at, score')
      .eq('user_id', profile.id)
      .gte('created_at', thirtyDaysAgo.toISOString())
      .order('created_at', { ascending: true });

    // Group by date and calculate XP (estimate: 10 XP per lesson)
    const xpByDate: Record<string, number> = {};
    lessons?.forEach((lesson) => {
      const date = new Date(lesson.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      xpByDate[date] = (xpByDate[date] || 0) + 10;
    });

    const xpChartData = Object.entries(xpByDate).map(([date, xp]) => ({
      date,
      xp,
    }));

    setXpData(xpChartData);

    // Category data (placeholder - would need skill data)
    setCategoryData([
      { category: 'Hand Rankings', lessons: 5 },
      { category: 'Position Play', lessons: 3 },
      { category: 'Pot Odds', lessons: 8 },
    ]);
  };

  const handleExport = async () => {
    const data = await exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `poker-profile-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!stats) {
    return (
      <div className="text-center py-12">
        <p className="text-white/60">Loading stats...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Detailed Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
          <h3 className="text-lg font-semibold mb-4">Learning Stats</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-white/60">Total Lessons</span>
              <span className="font-bold">{stats.totalLessons}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/60">Perfect Lessons</span>
              <span className="font-bold">
                {stats.perfectLessons} ({Math.round((stats.perfectLessons / stats.totalLessons) * 100)}%)
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/60">Accuracy</span>
              <span className="font-bold">{stats.accuracy}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/60">Study Time</span>
              <span className="font-bold">{stats.studyTime} hours</span>
            </div>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
          <h3 className="text-lg font-semibold mb-4">Competitive Stats</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-white/60">League</span>
              <span className="font-bold capitalize">{stats.leagueName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/60">League Rank</span>
              <span className="font-bold">#{stats.leagueRank}/30</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/60">Longest Streak</span>
              <span className="font-bold">{stats.longestStreak} days</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/60">Favorite Topic</span>
              <span className="font-bold">{stats.favoriteTopic}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-poker-green" />
            XP Earned Over Time
          </h3>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={xpData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
            <XAxis dataKey="date" stroke="#ffffff60" />
            <YAxis stroke="#ffffff60" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '8px',
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="xp"
              stroke="#0D7C4C"
              strokeWidth={2}
              dot={{ fill: '#0D7C4C', r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
        <h3 className="text-lg font-semibold mb-4">Lessons by Category</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={categoryData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
            <XAxis dataKey="category" stroke="#ffffff60" />
            <YAxis stroke="#ffffff60" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '8px',
              }}
            />
            <Legend />
            <Bar dataKey="lessons" fill="#0D7C4C" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Export Button */}
      <div className="flex justify-end">
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-6 py-3 bg-poker-green hover:bg-green-700 rounded-xl font-semibold transition-colors"
        >
          <Download className="w-5 h-5" />
          Download Report
        </button>
      </div>
    </div>
  );
}

