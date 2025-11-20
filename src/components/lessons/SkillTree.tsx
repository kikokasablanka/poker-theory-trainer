import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { useSkillTree } from '../../hooks/useSkillTree';
import SkillNode from './SkillNode';
import SkillDetailModal from './SkillDetailModal';
import type { Skill } from '../../hooks/useSkillTree';

export default function SkillTree() {
  const { profile } = useAuth();
  const { skills, skillProgress, getSkillProgress, getNextSkill, isLoading } = useSkillTree(profile);
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [showModal, setShowModal] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const nextSkill = getNextSkill();

  // Auto-scroll to next skill on load
  useEffect(() => {
    if (nextSkill && containerRef.current) {
      const skillElement = containerRef.current.querySelector(
        `[data-skill-id="${nextSkill.id}"]`
      );
      if (skillElement) {
        skillElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [nextSkill, isLoading]);

  const handleSkillClick = (skill: Skill) => {
    setSelectedSkill(skill);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedSkill(null);
  };

  // Calculate canvas dimensions
  const maxY = skills.length > 0 ? Math.max(...skills.map((s) => s.position.y), 0) : 0;
  const maxX = skills.length > 0 ? Math.max(...skills.map((s) => s.position.x), 0) : 0;
  const canvasHeight = maxY + 200;
  const canvasWidth = Math.max(400, maxX + 200);

  // Generate connection lines between skills
  const getConnections = () => {
    const connections: Array<{ from: { x: number; y: number }; to: { x: number; y: number } }> = [];

    skills.forEach((skill) => {
      skill.prerequisites.forEach((prereqId) => {
        const prereqSkill = skills.find((s) => s.id === prereqId);
        if (prereqSkill) {
          connections.push({
            from: prereqSkill.position,
            to: skill.position,
          });
        }
      });
    });

    return connections;
  };

  const connections = getConnections();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-poker-green mx-auto mb-4"></div>
          <p className="text-gray-600">Loading skill tree...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white shadow-md sticky top-0 z-10 safe-area-inset-top">
        <div className="container mx-auto px-4 py-3">
          <h1 className="text-mobile-xl font-bold text-gray-900">Learning Path</h1>
          <p className="text-mobile-base text-gray-600 mt-1">Master poker theory step by step</p>
        </div>
      </div>

      {/* Skill Tree Canvas */}
      <div
        ref={containerRef}
        className="overflow-auto touch-pan-y overscroll-contain"
        style={{ height: 'calc(100vh - 120px)' }}
      >
        <div
          className="relative mx-auto"
          style={{ minHeight: `${canvasHeight}px`, width: `${canvasWidth}px`, maxWidth: '100%' }}
        >
          {/* SVG Connection Lines */}
          <svg
            className="absolute inset-0 pointer-events-none"
            style={{ width: '100%', height: '100%' }}
          >
            {connections.map((connection, index) => {
              const fromX = connection.from.x;
              const fromY = connection.from.y;
              const toX = connection.to.x;
              const toY = connection.to.y;

              // Check if prerequisite is completed
              const fromSkill = skills.find((s) => s.position.x === fromX && s.position.y === fromY);
              const toSkill = skills.find((s) => s.position.x === toX && s.position.y === toY);
              const fromProgress = fromSkill ? getSkillProgress(fromSkill.id) : null;
              const toProgress = toSkill ? getSkillProgress(toSkill.id) : null;

              const isUnlocked = toProgress?.isUnlocked || false;
              const isCompleted = fromProgress?.isCompleted || false;

              return (
                <motion.line
                  key={index}
                  x1={fromX}
                  y1={fromY}
                  x2={toX}
                  y2={toY}
                  stroke={
                    isUnlocked && isCompleted
                      ? '#0D7C4C'
                      : isUnlocked
                      ? '#0D7C4C'
                      : '#D1D5DB'
                  }
                  strokeWidth={isUnlocked ? 3 : 2}
                  strokeDasharray={isUnlocked ? '0' : '5,5'}
                  opacity={isUnlocked ? 1 : 0.5}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                />
              );
            })}
          </svg>

          {/* Skill Nodes */}
          {skills.map((skill) => {
            const progress = getSkillProgress(skill.id);
            if (!progress) {
              // Default progress for skills without data
              const defaultProgress = {
                skillId: skill.id,
                lessonsCompleted: 0,
                totalLessons: skill.lessons.length,
                completionPercentage: 0,
                crownLevel: 0,
                isUnlocked: skill.prerequisites.length === 0,
                isCompleted: false,
              };
              return (
                <SkillNode
                  key={skill.id}
                  skill={skill}
                  progress={defaultProgress}
                  onClick={() => handleSkillClick(skill)}
                  isCurrent={nextSkill?.id === skill.id}
                />
              );
            }

            return (
              <div key={skill.id} data-skill-id={skill.id}>
                <SkillNode
                  skill={skill}
                  progress={progress}
                  onClick={() => handleSkillClick(skill)}
                  isCurrent={nextSkill?.id === skill.id}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Skill Detail Modal */}
      <SkillDetailModal
        skill={selectedSkill}
        progress={selectedSkill ? getSkillProgress(selectedSkill.id) : null}
        isOpen={showModal}
        onClose={handleCloseModal}
      />
    </div>
  );
}

