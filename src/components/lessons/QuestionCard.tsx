import { motion } from 'framer-motion';
import { Card } from 'lucide-react';
import { memo } from 'react';

interface QuestionCardProps {
  question: string;
  scenario?: string;
  type: 'multiple-choice' | 'scenario' | 'range-select';
}

function QuestionCard({ question, scenario, type }: QuestionCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-2xl shadow-xl p-6 md:p-8 space-y-4"
    >
      {/* Scenario Context */}
      {scenario && (
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
          <div className="flex items-start gap-2">
            <Card className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-blue-900 mb-1">Scenario</p>
              <p className="text-sm text-blue-800">{scenario}</p>
            </div>
          </div>
        </div>
      )}

      {/* Question Text */}
      <div className="space-y-2">
        <h2 className="text-mobile-xl md:text-2xl font-bold text-gray-900 leading-tight">
          {question}
        </h2>
      </div>

      {/* Poker Table Visualization Placeholder */}
      {type === 'scenario' && (
        <div className="mt-4 p-4 bg-gradient-to-br from-poker-green/10 to-green-700/10 rounded-lg border border-poker-green/20">
          <div className="flex items-center justify-center gap-2 text-poker-green">
            <Card className="w-6 h-6" />
            <span className="text-sm font-medium">Poker Table View</span>
          </div>
          <p className="text-xs text-gray-600 mt-2 text-center">
            Visual representation would appear here
          </p>
        </div>
      )}
    </motion.div>
  );
}

export default memo(QuestionCard);

