# Streak System Usage Guide

## Overview

The streak tracking system is a Duolingo-style gamification feature that encourages daily learning by tracking consecutive days of activity.

## Components

### 1. StreakDisplay Component

Display the user's current streak with animated flame icon and motivational text.

```tsx
import StreakDisplay from './components/gamification/StreakDisplay';

// Basic usage
<StreakDisplay />

// With custom size
<StreakDisplay size="large" showMotivationalText={true} />
```

**Props:**
- `showMotivationalText?: boolean` - Show/hide motivational text (default: true)
- `size?: 'small' | 'medium' | 'large'` - Size of the display (default: 'medium')

### 2. useStreak Hook

Hook for managing streak state and updates.

```tsx
import { useStreak } from './hooks/useStreak';
import { useAuth } from './hooks/useAuth';

function MyComponent() {
  const { profile } = useAuth();
  const { streakStatus, updateStreak, nextMilestone } = useStreak(profile);

  const handleLessonComplete = async () => {
    // When user completes a lesson
    const result = await updateStreak(true);
    
    if (result.milestoneReached) {
      console.log('Milestone reached!', result.milestoneReached);
    }
  };

  return (
    <div>
      <p>Current streak: {streakStatus.count} days</p>
      {nextMilestone && (
        <p>
          {nextMilestone.days - streakStatus.count} days until {nextMilestone.label}
        </p>
      )}
    </div>
  );
}
```

**Returns:**
- `streakStatus` - Current streak status object
- `nextMilestone` - Next milestone to reach
- `updateStreak(completedToday)` - Update streak when lesson completed
- `checkStreakReset()` - Check and reset streak if needed
- `isLoading` - Loading state
- `error` - Error message if any

## How It Works

### Streak Logic

1. **Incrementing Streak:**
   - Streak increments when a lesson is completed today AND the last activity was yesterday
   - Example: Last activity was Monday, complete lesson on Tuesday → streak increments

2. **Maintaining Streak:**
   - If you complete a lesson today and already completed one today, streak stays the same
   - The `streak_last_updated` timestamp is updated

3. **Resetting Streak:**
   - Streak resets to 0 if more than 48 hours pass without activity
   - If 24-48 hours pass, streak is at risk (can be protected with Streak Freeze)

4. **Streak Freeze:**
   - Protects streak for 1 missed day
   - Currently uses gems system (user with gems > 0 has freeze protection)
   - Can be extended to use a dedicated freeze item system

### Milestones

Celebrations trigger at:
- **7 days** - Week Warrior 🔥
- **30 days** - Monthly Master ⭐
- **100 days** - Century Champion 👑
- **365 days** - Year Legend 🏆

## Integration Example

```tsx
import { useAuth } from './hooks/useAuth';
import { useStreak } from './hooks/useStreak';
import StreakDisplay from './components/gamification/StreakDisplay';

function HomePage() {
  const { profile } = useAuth();
  const { updateStreak } = useStreak(profile);

  const handleCompleteLesson = async () => {
    // Your lesson completion logic here
    // ...
    
    // Update streak
    const result = await updateStreak(true);
    
    if (result.success) {
      console.log(`New streak: ${result.newStreak} days`);
      
      if (result.milestoneReached) {
        // Milestone celebration is handled automatically by StreakDisplay
        console.log('Milestone:', result.milestoneReached);
      }
    }
  };

  return (
    <div>
      <StreakDisplay size="large" />
      {/* Your lesson content */}
      <button onClick={handleCompleteLesson}>
        Complete Lesson
      </button>
    </div>
  );
}
```

## Database Updates

The streak system automatically updates:
- `users.streak_count` - Current streak number
- `users.streak_last_updated` - Timestamp of last activity

These are updated via Supabase when `updateStreak()` is called.

## Best Practices

1. **Call `updateStreak(true)`** when a user completes a lesson
2. **Call `checkStreakReset()`** on app load (already handled in the hook)
3. **Display StreakDisplay** prominently on the home page
4. **Show next milestone** to motivate users
5. **Celebrate milestones** - confetti animation is automatic

## Customization

### Streak Freeze Logic

To customize streak freeze behavior, modify `isStreakFrozen()` in `src/lib/streakUtils.ts`:

```typescript
export function isStreakFrozen(user: { gems?: number; hasFreeze?: boolean }): boolean {
  // Custom logic here
  return user.hasFreeze === true;
}
```

### Milestone Thresholds

To add or modify milestones, update the `milestones` array in `getNextMilestone()` and `checkMilestoneReached()` functions.

