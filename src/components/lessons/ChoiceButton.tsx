import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { useEffect, useRef, memo } from 'react';
import { useSound } from '../../hooks/useSound';
import { wrongAnswerVibrate, lightVibrate } from '../../lib/haptics';

interface ChoiceButtonProps {
  choice: string;
  index: number;
  isSelected: boolean;
  isCorrect: boolean | null; // null = not answered, true = correct, false = incorrect
  onClick: () => void;
  disabled: boolean;
}

function ChoiceButton({
  choice,
  index,
  isSelected,
  isCorrect,
  onClick,
  disabled,
}: ChoiceButtonProps) {
  const { playSound } = useSound();
  const hasPlayedSound = useRef(false);

  const handleClick = () => {
    if (!disabled) {
      lightVibrate();
      onClick();
    }
  };

  // Play sound only once when feedback is shown
  useEffect(() => {
    if (disabled && !hasPlayedSound.current) {
      if (isCorrect === false && isSelected) {
        playSound('wrong-answer');
        wrongAnswerVibrate();
        hasPlayedSound.current = true;
      } else if (isCorrect === true) {
        playSound('correct-answer');
        hasPlayedSound.current = true;
      }
    }
    
    // Reset when question changes
    if (!disabled) {
      hasPlayedSound.current = false;
    }
  }, [disabled, isCorrect, isSelected, playSound]);

  const getButtonStyles = () => {
    if (disabled && isCorrect === true) {
      return 'bg-green-50 border-2 border-green-500 text-green-900';
    }
    if (disabled && isCorrect === false) {
      return 'bg-red-50 border-2 border-red-500 text-red-900';
    }
    if (isSelected) {
      return 'bg-poker-green border-2 border-poker-green text-white';
    }
    return 'bg-white border-2 border-gray-300 text-gray-900 hover:border-poker-green hover:bg-poker-green/5';
  };

  const getIcon = () => {
    if (disabled && isCorrect === true) {
      return <Check className="w-5 h-5 text-green-600" />;
    }
    if (disabled && isCorrect === false && isSelected) {
      return <X className="w-5 h-5 text-red-600" />;
    }
    return null;
  };

  return (
    <motion.button
      onClick={handleClick}
      disabled={disabled}
      whileHover={!disabled && window.matchMedia('(hover: hover)').matches ? { scale: 1.02 } : {}}
      whileTap={!disabled ? { scale: 0.98 } : {}}
      animate={
        disabled && isCorrect === false && isSelected
          ? {
              x: [0, -10, 10, -10, 10, 0],
              transition: { duration: 0.5 },
            }
          : {}
      }
      className={`
        w-full min-h-[60px] p-4 rounded-xl text-left transition-all
        ${getButtonStyles()}
        ${disabled ? 'cursor-not-allowed opacity-90' : 'cursor-pointer active:scale-95'}
        flex items-center gap-3
        shadow-sm
        text-mobile-base
        touch-target
      `}
    >
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold">
        {String.fromCharCode(65 + index)} {/* A, B, C, D */}
      </div>
      <div className="flex-1 font-medium">{choice}</div>
      {getIcon() && <div className="flex-shrink-0">{getIcon()}</div>}
    </motion.button>
  );
}

export default memo(ChoiceButton);

