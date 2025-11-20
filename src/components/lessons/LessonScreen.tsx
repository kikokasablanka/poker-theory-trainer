import { useState, useEffect, memo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { useSwipeHandlers } from '../../lib/gestures';
import { useAuth } from '../../hooks/useAuth';
import { useHearts } from '../../hooks/useHearts';
import { useXP } from '../../hooks/useXP';
import { useStreak } from '../../hooks/useStreak';
import { useGems } from '../../hooks/useGems';
import { useAchievements } from '../../hooks/useAchievements';
import { useDailyChallenge } from '../../hooks/useDailyChallenge';
import { useSound } from '../../hooks/useSound';
import { showAchievementNotification, getNotificationPreferences } from '../../lib/notifications';
import { achievementVibrate, levelUpVibrate } from '../../lib/haptics';
import {
  trackLessonStarted,
  trackLessonCompleted,
  trackLessonFunnel,
} from '../../lib/analytics';
import AnswerFeedback from '../animations/AnswerFeedback';
import XPCountUp from '../animations/XPCountUp';
import LevelUpBadge from '../animations/LevelUpBadge';
import { supabase } from '../../lib/supabase';
import QuestionCard from './QuestionCard';
import ChoiceButton from './ChoiceButton';
import LessonComplete from './LessonComplete';
import AchievementUnlocked from '../achievements/AchievementUnlocked';
import ChallengeComplete from '../challenges/ChallengeComplete';
import lessonsData from '../../data/lessons.json';

interface Question {
  id: string;
  type: 'multiple-choice' | 'scenario' | 'range-select';
  question: string;
  scenario?: string;
  choices: string[];
  correctAnswer: number;
  explanation: string;
  gtoFrequency?: { fold: number; call: number; raise: number };
}

interface Lesson {
  id: string;
  skillId: string;
  title: string;
  description: string;
  difficulty: number;
  xpReward: number;
  questions: Question[];
}

export default function LessonScreen() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { loseHeart } = useHearts(profile);
  const { awardXP, xpStatus } = useXP(profile);
  const { updateStreak } = useStreak(profile);
  const { addGems } = useGems(profile);
  const { checkAchievements } = useAchievements(profile);
  const { trackChallengeProgress, todaysChallenge, getTodaysChallenge } = useDailyChallenge(profile);
  const { playSound } = useSound();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [answers, setAnswers] = useState<{ questionId: string; correct: boolean }[]>([]);
  const [showExitModal, setShowExitModal] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [isPerfect, setIsPerfect] = useState(false);
  const [unlockedAchievement, setUnlockedAchievement] = useState<any>(null);
  const [showAchievementModal, setShowAchievementModal] = useState(false);
  const [showChallengeComplete, setShowChallengeComplete] = useState(false);
  const [showAnswerFeedback, setShowAnswerFeedback] = useState(false);
  const [showXPAnimation, setShowXPAnimation] = useState(false);
  const [xpAmount, setXpAmount] = useState(0);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [newLevel, setNewLevel] = useState(0);

  // Load lesson data
  useEffect(() => {
    if (lessonId) {
      const foundLesson = lessonsData.find((l) => l.id === lessonId) as Lesson | undefined;
      if (foundLesson) {
        setLesson(foundLesson);
      } else {
        navigate('/learn');
      }
    }
  }, [lessonId, navigate]);

  // Check if user can take lesson (has hearts)
  useEffect(() => {
    if (profile) {
      const checkHearts = async () => {
        const { data } = await supabase
          .from('user_stats')
          .select('hearts')
          .eq('user_id', profile.id)
          .single();

        if (data && data.hearts === 0) {
          navigate('/learn');
        }
      };
      checkHearts();
    }
  }, [profile, navigate]);

  const handleSelectAnswer = (index: number) => {
    if (!showFeedback) {
      setSelectedAnswer(index);
    }
  };

  const handleCheckAnswer = async () => {
    if (selectedAnswer === null || !lesson) return;

    const currentQuestion = lesson.questions[currentQuestionIndex];
    const correct = selectedAnswer === currentQuestion.correctAnswer;

    setIsCorrect(correct);
    setShowFeedback(true);
    setShowAnswerFeedback(true);

    // Play sound and show feedback
    if (correct) {
      await playSound('correct-answer');
    } else {
      await playSound('wrong-answer');
    }

    // Hide feedback after animation
    setTimeout(() => setShowAnswerFeedback(false), 1000);

    // Record answer
    setAnswers([
      ...answers,
      { questionId: currentQuestion.id, correct },
    ]);

    // Deduct heart if wrong
    if (!correct) {
      await loseHeart();
    }
  };

  const handleContinue = () => {
    if (!lesson) return;

    if (currentQuestionIndex < lesson.questions.length - 1) {
      // Move to next question
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer(null);
      setShowFeedback(false);
      setIsCorrect(null);
    } else {
      // Lesson complete
      completeLesson();
    }
  };

  const completeLesson = async () => {
    if (!lesson || !profile) return;

    setIsCompleting(true);

    // Calculate score
    const correctCount = answers.filter((a) => a.correct).length;
    const totalQuestions = lesson.questions.length;
    const score = Math.round((correctCount / totalQuestions) * 100);
    const perfect = correctCount === totalQuestions;

    setFinalScore(score);
    setIsPerfect(perfect);

    try {
      // Save to lessons_completed table
      const { error: lessonError } = await supabase
        .from('lessons_completed')
        .insert({
          user_id: profile.id,
          lesson_id: lesson.id,
          score: score,
          perfect: perfect,
        });

      if (lessonError) throw lessonError;

      // Award XP
      const xpResult = await awardXP(lesson.id, score, perfect);
      
      // Show XP animation
      if (xpResult.xpAwarded > 0) {
        setXpAmount(xpResult.xpAwarded);
        setShowXPAnimation(true);
        playSound('xp-earn');
        setTimeout(() => setShowXPAnimation(false), 2000);
      }

      // Show level up animation
      if (xpResult.leveledUp) {
        // Level will be updated by the hook, use current + 1 for display
        setNewLevel(xpStatus.currentLevel + 1);
        setShowLevelUp(true);
        playSound('level-up');
        levelUpVibrate();
        setTimeout(() => setShowLevelUp(false), 3000);
      }

      // Update streak (if first lesson today)
      await updateStreak(true);

      // Award gems if perfect
      if (perfect) {
        await addGems(0, 'perfect_lesson');
      }

      // Check for achievements
      const achievement = await checkAchievements({
        type: 'lesson_completed',
        lessonId: lesson.id,
        perfect: perfect,
        skillId: lesson.skillId,
      });

      if (achievement) {
        setUnlockedAchievement(achievement);
        setShowAchievementModal(true);
        await playSound('achievement-unlock');
        achievementVibrate();
        
        // Track achievement unlocked
        trackAchievementUnlocked(
          achievement.id,
          achievement.rarity,
          achievement.gemReward,
          xpStatus.currentLevel
        );
        
        // Show notification if enabled
        const prefs = getNotificationPreferences();
        if (prefs.enabled && prefs.achievementEarned) {
          await showAchievementNotification(achievement.title, achievement.gemReward);
        }
      }

      setIsCompleting(false);
      setShowComplete(true);
    } catch (error) {
      console.error('Error completing lesson:', error);
      setIsCompleting(false);
    }
  };

  const handleExit = () => {
    if (answers.length > 0) {
      setShowExitModal(true);
    } else {
      navigate('/learn');
    }
  };

  const confirmExit = () => {
    navigate('/learn');
  };

  if (!lesson) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Loading lesson...</p>
        </div>
      </div>
    );
  }

  if (showComplete) {
    return (
      <LessonComplete
        xpEarned={lesson.xpReward}
        accuracy={finalScore}
        isPerfect={isPerfect}
        onContinue={() => navigate('/learn')}
        onReview={() => {
          // Could implement review functionality
          navigate('/learn');
        }}
      />
    );
  }

  const currentQuestion = lesson.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / lesson.questions.length) * 100;

  // Swipe right to go back
  const swipeHandlers = useSwipeHandlers({
    onSwipeRight: () => {
      if (answers.length > 0) {
        setShowExitModal(true);
      } else {
        navigate('/learn');
      }
    },
  });

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pb-20 safe-area-inset-bottom"
      {...swipeHandlers}
    >
      {/* Header */}
      <div className="bg-white shadow-md sticky top-0 z-10 safe-area-inset-top">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-3">
            <div className="flex-1 min-w-0">
              <h1 className="text-mobile-lg font-bold text-gray-900 truncate">{lesson.title}</h1>
              <p className="text-mobile-base text-gray-600 line-clamp-1">{lesson.description}</p>
            </div>
            <button
              onClick={handleExit}
              className="min-w-[44px] min-h-[44px] p-2 active:bg-gray-100 rounded-lg transition-colors flex-shrink-0 ml-2"
            >
              <X className="w-6 h-6 text-gray-600" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
              className="bg-poker-green h-2 rounded-full"
            />
          </div>
          <p className="text-xs text-gray-600 mt-1 text-right">
            {currentQuestionIndex + 1} / {lesson.questions.length} questions
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6 max-w-2xl">
        {/* Question Card */}
        <QuestionCard
          question={currentQuestion.question}
          scenario={currentQuestion.scenario}
          type={currentQuestion.type}
        />

        {/* Choices */}
        <div className="mt-6 space-y-3">
          {currentQuestion.choices.map((choice, index) => (
            <ChoiceButton
              key={index}
              choice={choice}
              index={index}
              isSelected={selectedAnswer === index}
              isCorrect={
                showFeedback
                  ? index === currentQuestion.correctAnswer
                    ? true
                    : selectedAnswer === index && !isCorrect
                    ? false
                    : null
                  : null
              }
              onClick={() => handleSelectAnswer(index)}
              disabled={showFeedback}
            />
          ))}
        </div>

        {/* Feedback */}
        <AnimatePresence>
          {showFeedback && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`mt-6 p-4 rounded-xl ${
                isCorrect ? 'bg-green-50 border-2 border-green-500' : 'bg-red-50 border-2 border-red-500'
              }`}
            >
              <div className="flex items-start gap-3">
                {isCorrect ? (
                  <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
                )}
                <div className="flex-1">
                  <p className={`font-semibold mb-2 ${isCorrect ? 'text-green-900' : 'text-red-900'}`}>
                    {isCorrect ? 'Correct!' : 'Incorrect'}
                  </p>
                  <p className="text-sm text-gray-700">{currentQuestion.explanation}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action Buttons */}
        <div className="mt-6 flex gap-3">
          {!showFeedback ? (
            <button
              onClick={handleCheckAnswer}
              disabled={selectedAnswer === null}
              className="flex-1 bg-poker-green text-white min-h-[52px] py-4 rounded-xl font-semibold active:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg text-mobile-base touch-target"
            >
              Check Answer
            </button>
          ) : (
            <button
              onClick={handleContinue}
              className="flex-1 bg-poker-green text-white min-h-[52px] py-4 rounded-xl font-semibold active:bg-green-700 transition-colors shadow-lg text-mobile-base touch-target"
            >
              {currentQuestionIndex < lesson.questions.length - 1 ? 'Continue' : 'Complete Lesson'}
            </button>
          )}
        </div>
      </div>

      {/* Exit Confirmation Modal */}
      <AnimatePresence>
        {showExitModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => setShowExitModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <AlertCircle className="w-6 h-6 text-orange-500" />
                <h3 className="text-xl font-bold text-gray-900">Exit Lesson?</h3>
              </div>
              <p className="text-gray-600 mb-6">
                Your progress will be saved, but you'll need to restart the lesson to complete it.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowExitModal(false)}
                  className="flex-1 border-2 border-gray-300 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmExit}
                  className="flex-1 bg-red-500 text-white py-3 rounded-xl font-semibold hover:bg-red-600 transition-colors"
                >
                  Exit
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading Overlay */}
      {isCompleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-poker-green mx-auto mb-4"></div>
            <p className="text-gray-600">Completing lesson...</p>
          </div>
        </div>
      )}

      {/* Achievement Unlocked Modal */}
      {unlockedAchievement && (
        <AchievementUnlocked
          achievement={unlockedAchievement}
          gemReward={unlockedAchievement.gemReward}
          isOpen={showAchievementModal}
          onClose={() => {
            setShowAchievementModal(false);
            setUnlockedAchievement(null);
          }}
          onShare={() => {
            // Share functionality
            if (navigator.share) {
              navigator.share({
                title: `I unlocked "${unlockedAchievement.title}"!`,
                text: unlockedAchievement.description,
              });
            }
          }}
        />
      )}

      {/* Challenge Complete Modal */}
      {showChallengeComplete && todaysChallenge && (
        <ChallengeComplete
          challenge={todaysChallenge}
          onClose={() => {
            setShowChallengeComplete(false);
            // Reload challenge to show completed state
            getTodaysChallenge();
          }}
        />
      )}
    </div>
  );
}

