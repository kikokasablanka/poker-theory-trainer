import { X, Lock, Clock, Award, BookOpen, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import lessonsData from '../../data/lessons.json';
import skillsData from '../../data/skills.json';
import type { Skill, SkillProgress } from '../../hooks/useSkillTree';

interface SkillDetailModalProps {
  skill: Skill | null;
  progress: SkillProgress | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function SkillDetailModal({
  skill,
  progress,
  isOpen,
  onClose,
}: SkillDetailModalProps) {
  const navigate = useNavigate();

  if (!skill || !isOpen) return null;

  // Get lessons for this skill
  const skillLessons = lessonsData.filter((lesson) => skill.lessons.includes(lesson.id));

  // Calculate estimated time (5 minutes per lesson)
  const estimatedTime = skillLessons.length * 5;

  // Calculate total XP
  const totalXP = skillLessons.reduce((sum, lesson) => sum + lesson.xpReward, 0);

  const handleStartLesson = (lessonId: string) => {
    navigate(`/lesson/${lessonId}`);
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="sticky top-0 bg-gradient-to-r from-poker-green to-green-700 p-6 rounded-t-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                {!progress?.isUnlocked ? (
                  <Lock className="w-8 h-8 text-white" />
                ) : (
                  <BookOpen className="w-8 h-8 text-white" />
                )}
                <h2 className="text-2xl font-bold text-white">{skill.title}</h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-white" />
              </button>
            </div>
            <p className="text-white/90 text-sm">{skill.description}</p>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Locked Message */}
            {!progress?.isUnlocked && (
              <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Lock className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-yellow-900 mb-1">Skill Locked</p>
                    <p className="text-sm text-yellow-800">
                      Complete prerequisites to unlock this skill:
                    </p>
                    <ul className="list-disc list-inside text-sm text-yellow-700 mt-2">
                      {skill.prerequisites.map((prereqId) => {
                        // Find prerequisite skill from skills data
                        const prereqSkill = skillsData.find((s) => s.id === prereqId);
                        return <li key={prereqId}>{prereqSkill?.title || prereqId}</li>;
                      })}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Stats */}
            {progress?.isUnlocked && (
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <Clock className="w-5 h-5 text-gray-600 mx-auto mb-1" />
                  <p className="text-xs text-gray-600">Time</p>
                  <p className="font-bold text-gray-900">{estimatedTime} min</p>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <Award className="w-5 h-5 text-purple-600 mx-auto mb-1" />
                  <p className="text-xs text-gray-600">XP</p>
                  <p className="font-bold text-gray-900">{totalXP}</p>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <BookOpen className="w-5 h-5 text-poker-green mx-auto mb-1" />
                  <p className="text-xs text-gray-600">Lessons</p>
                  <p className="font-bold text-gray-900">
                    {progress.lessonsCompleted}/{progress.totalLessons}
                  </p>
                </div>
              </div>
            )}

            {/* Progress Bar */}
            {progress?.isUnlocked && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Progress</span>
                  <span className="text-sm font-bold text-poker-green">
                    {progress.completionPercentage}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress.completionPercentage}%` }}
                    transition={{ duration: 0.5 }}
                    className="bg-poker-green h-3 rounded-full"
                  />
                </div>
              </div>
            )}

            {/* Lessons List */}
            <div>
              <h3 className="font-bold text-gray-900 mb-3">Lessons</h3>
              <div className="space-y-2">
                {skillLessons.map((lesson, index) => {
                  const isCompleted = progress?.lessonsCompleted
                    ? index < progress.lessonsCompleted
                    : false;

                  return (
                    <div
                      key={lesson.id}
                      className={`
                        flex items-center gap-3 p-3 rounded-lg border-2
                        ${
                          isCompleted
                            ? 'bg-green-50 border-green-200'
                            : progress?.isUnlocked
                            ? 'bg-white border-gray-200 hover:border-poker-green'
                            : 'bg-gray-50 border-gray-200 opacity-60'
                        }
                        ${progress?.isUnlocked ? 'cursor-pointer' : 'cursor-not-allowed'}
                      `}
                      onClick={() => {
                        if (progress?.isUnlocked) {
                          handleStartLesson(lesson.id);
                        }
                      }}
                    >
                      <div className="flex-shrink-0">
                        {isCompleted ? (
                          <CheckCircle className="w-6 h-6 text-green-600" />
                        ) : (
                          <div className="w-6 h-6 rounded-full border-2 border-gray-300 flex items-center justify-center">
                            <span className="text-xs font-bold text-gray-400">
                              {index + 1}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{lesson.title}</p>
                        <p className="text-xs text-gray-600">{lesson.description}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-purple-600" />
                        <span className="text-sm font-semibold text-purple-600">
                          {lesson.xpReward} XP
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Start Button */}
            {progress?.isUnlocked && !progress.isCompleted && (
              <button
                onClick={() => {
                  // Start first incomplete lesson
                  const firstIncomplete = skillLessons.find(
                    (_, index) => index >= (progress?.lessonsCompleted || 0)
                  );
                  if (firstIncomplete) {
                    handleStartLesson(firstIncomplete.id);
                  }
                }}
                className="w-full bg-poker-green text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors shadow-lg"
              >
                {progress.lessonsCompleted === 0
                  ? 'Start Learning'
                  : `Continue (${progress.lessonsCompleted}/${progress.totalLessons})`}
              </button>
            )}

            {progress?.isCompleted && (
              <div className="bg-gradient-to-r from-gold to-yellow-400 rounded-xl p-4 text-center">
                <p className="font-bold text-gray-900">Skill Mastered! 🎉</p>
                <p className="text-sm text-gray-700 mt-1">
                  Crown Level: {progress.crownLevel}/5
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

