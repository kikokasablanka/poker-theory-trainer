import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import skillsData from '../data/skills.json';
import lessonsData from '../data/lessons.json';
import type { User } from '../types/database';

export interface Skill {
  id: string;
  title: string;
  description: string;
  icon: string;
  position: { x: number; y: number };
  prerequisites: string[];
  lessons: string[];
  crownLevels: number;
}

export interface SkillProgress {
  skillId: string;
  lessonsCompleted: number;
  totalLessons: number;
  completionPercentage: number;
  crownLevel: number;
  isUnlocked: boolean;
  isCompleted: boolean;
}

interface UseSkillTreeReturn {
  skills: Skill[];
  skillProgress: Record<string, SkillProgress>;
  getSkillProgress: (skillId: string) => SkillProgress | null;
  isSkillUnlocked: (skillId: string) => boolean;
  getNextSkill: () => Skill | null;
  isLoading: boolean;
  error: string | null;
}

export function useSkillTree(user: User | null): UseSkillTreeReturn {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [skillProgress, setSkillProgress] = useState<Record<string, SkillProgress>>({});
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load skills data
  useEffect(() => {
    setSkills(skillsData as Skill[]);
  }, []);

  // Fetch completed lessons
  useEffect(() => {
    if (user) {
      fetchCompletedLessons();
    } else {
      setIsLoading(false);
    }
  }, [user]);

  const fetchCompletedLessons = async () => {
    if (!user) return;

    try {
      const { data, error: fetchError } = await supabase
        .from('lessons_completed')
        .select('lesson_id, perfect')
        .eq('user_id', user.id);

      if (fetchError) throw fetchError;

      const completed = new Set(data?.map((l) => l.lesson_id) || []);
      setCompletedLessons(completed);

      // Calculate skill progress
      calculateSkillProgress(completed, data || []);
      setIsLoading(false);
    } catch (err: any) {
      console.error('Error fetching completed lessons:', err);
      setError(err.message);
      setIsLoading(false);
    }
  };

  const calculateSkillProgress = (
    completed: Set<string>,
    perfectLessons: { lesson_id: string; perfect: boolean }[]
  ) => {
    const progress: Record<string, SkillProgress> = {};

    skillsData.forEach((skill) => {
      const lessonsInSkill = skill.lessons;
      const completedInSkill = lessonsInSkill.filter((lessonId) => completed.has(lessonId));
      const completionPercentage = Math.round(
        (completedInSkill.length / lessonsInSkill.length) * 100
      );

      // Calculate crown level (based on perfect completions)
      const perfectCompletions = perfectLessons.filter(
        (l) => lessonsInSkill.includes(l.lesson_id) && l.perfect
      ).length;
      const crownLevel = Math.min(
        5,
        Math.max(0, Math.floor((perfectCompletions / lessonsInSkill.length) * 5))
      );

      progress[skill.id] = {
        skillId: skill.id,
        lessonsCompleted: completedInSkill.length,
        totalLessons: lessonsInSkill.length,
        completionPercentage,
        crownLevel,
        isUnlocked: false, // Will be calculated in second pass
        isCompleted: completionPercentage === 100,
      };
    });

    // Second pass: calculate unlock status (depends on prerequisites)
    skillsData.forEach((skill) => {
      const isUnlocked = skill.prerequisites.every((prereqId) => {
        const prereqProgress = progress[prereqId];
        return prereqProgress?.isCompleted || false;
      });

      progress[skill.id] = {
        ...progress[skill.id],
        isUnlocked: isUnlocked || skill.prerequisites.length === 0,
      };
    });

    setSkillProgress(progress);
  };

  const getSkillProgress = useCallback(
    (skillId: string): SkillProgress | null => {
      return skillProgress[skillId] || null;
    },
    [skillProgress]
  );

  const isSkillUnlocked = useCallback(
    (skillId: string): boolean => {
      const progress = skillProgress[skillId];
      if (!progress) {
        // Check if skill has prerequisites
        const skill = skills.find((s) => s.id === skillId);
        return skill ? skill.prerequisites.length === 0 : false;
      }
      return progress.isUnlocked;
    },
    [skillProgress, skills]
  );

  const getNextSkill = useCallback((): Skill | null => {
    // Find first skill that is unlocked but not completed
    for (const skill of skills) {
      const progress = skillProgress[skill.id];
      if (progress && progress.isUnlocked && !progress.isCompleted) {
        return skill;
      }
    }

    // If all unlocked skills are completed, find first locked skill
    for (const skill of skills) {
      const progress = skillProgress[skill.id];
      if (progress && !progress.isUnlocked) {
        return skill;
      }
    }

    return null;
  }, [skills, skillProgress]);

  return {
    skills,
    skillProgress,
    getSkillProgress,
    isSkillUnlocked,
    getNextSkill,
    isLoading,
    error,
  };
}

