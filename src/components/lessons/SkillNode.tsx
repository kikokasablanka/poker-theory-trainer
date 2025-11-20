import { motion } from 'framer-motion';
import { Lock, CheckCircle, Star } from 'lucide-react';
import * as LucideIcons from 'lucide-react';

interface SkillNodeProps {
  skill: {
    id: string;
    title: string;
    icon: string;
    position: { x: number; y: number };
  };
  progress: {
    lessonsCompleted: number;
    totalLessons: number;
    completionPercentage: number;
    crownLevel: number;
    isUnlocked: boolean;
    isCompleted: boolean;
  };
  onClick: () => void;
  isCurrent?: boolean;
}

export default function SkillNode({ skill, progress, onClick, isCurrent = false }: SkillNodeProps) {
  // Get icon component from Lucide
  const IconComponent =
    (LucideIcons as any)[skill.icon] || LucideIcons.Award;

  const getNodeColor = () => {
    if (!progress.isUnlocked) return 'gray';
    if (progress.isCompleted) return 'gold';
    return 'green';
  };

  const nodeColor = getNodeColor();
  const circumference = 2 * Math.PI * 40; // radius of 40
  const offset = circumference * (1 - progress.completionPercentage / 100);

  const colorClasses = {
    gray: {
      bg: 'bg-gray-300',
      border: 'border-gray-400',
      text: 'text-gray-600',
      ring: 'text-gray-400',
    },
    green: {
      bg: 'bg-poker-green',
      border: 'border-poker-green',
      text: 'text-poker-green',
      ring: 'text-poker-green',
    },
    gold: {
      bg: 'bg-gold',
      border: 'border-gold',
      text: 'text-gold',
      ring: 'text-gold',
    },
  };

  const colors = colorClasses[nodeColor as keyof typeof colorClasses];

  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      className="absolute"
      style={{
        left: `${skill.position.x}px`,
        top: `${skill.position.y}px`,
        transform: 'translate(-50%, -50%)',
      }}
    >
      {/* Crown Level Stars */}
      {progress.isUnlocked && progress.crownLevel > 0 && (
        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 flex gap-1">
          {Array.from({ length: Math.min(progress.crownLevel, 5) }).map((_, i) => (
            <Star
              key={i}
              className="w-4 h-4 fill-gold text-gold"
            />
          ))}
        </div>
      )}

      {/* Node Container */}
      <motion.button
        onClick={onClick}
        disabled={!progress.isUnlocked}
        whileHover={progress.isUnlocked && window.matchMedia('(hover: hover)').matches ? { scale: 1.1 } : {}}
        whileTap={progress.isUnlocked ? { scale: 0.95 } : {}}
        className={`
          relative w-20 h-20 min-w-[80px] min-h-[80px] rounded-full
          ${colors.bg} ${colors.border} border-4
          flex items-center justify-center
          ${progress.isUnlocked ? 'cursor-pointer active:scale-95' : 'cursor-not-allowed opacity-60'}
          ${isCurrent ? 'ring-4 ring-poker-green ring-offset-2' : ''}
          shadow-lg touch-target
        `}
      >
        {/* Progress Ring */}
        {progress.isUnlocked && (
          <svg
            className="absolute inset-0 transform -rotate-90"
            width="80"
            height="80"
          >
            <circle
              cx="40"
              cy="40"
              r="36"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              className={`${colors.ring} opacity-20`}
            />
            <motion.circle
              cx="40"
              cy="40"
              r="36"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 0.5 }}
              className={colors.ring}
            />
          </svg>
        )}

        {/* Icon or Lock */}
        <div className="relative z-10">
          {!progress.isUnlocked ? (
            <Lock className="w-8 h-8 text-white" />
          ) : progress.isCompleted ? (
            <CheckCircle className="w-8 h-8 text-white" />
          ) : (
            <IconComponent className="w-8 h-8 text-white" />
          )}
        </div>

        {/* Pulse Animation for Current Skill */}
        {isCurrent && progress.isUnlocked && (
          <motion.div
            className="absolute inset-0 rounded-full bg-poker-green"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 0, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        )}
      </motion.button>

      {/* Skill Title */}
      <div className="absolute top-24 left-1/2 transform -translate-x-1/2 w-32 text-center">
        <p
          className={`text-xs font-semibold ${
            progress.isUnlocked ? 'text-gray-900' : 'text-gray-500'
          }`}
        >
          {skill.title}
        </p>
        {progress.isUnlocked && (
          <p className="text-xs text-gray-600 mt-1">
            {progress.lessonsCompleted}/{progress.totalLessons}
          </p>
        )}
      </div>
    </motion.div>
  );
}

