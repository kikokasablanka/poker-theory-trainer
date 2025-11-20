# XP System Usage Guide

## Overview

The XP (Experience Points) system rewards users for completing lessons and activities, encouraging consistent learning through level progression.

## Components

### 1. XPDisplay Component

Displays current level, XP progress, and shows animations when XP is earned.

```tsx
import XPDisplay from './components/gamification/XPDisplay';

// Basic usage
<XPDisplay />

// With custom size
<XPDisplay size="large" showLevel={true} showProgress={true} />
```

**Props:**
- `size?: 'small' | 'medium' | 'large'` - Size of the display (default: 'medium')
- `showLevel?: boolean` - Show/hide level number (default: true)
- `showProgress?: boolean` - Show/hide progress text (default: true)

**Features:**
- Circular progress ring showing XP to next level
- Current level number in center
- "+15 XP" badge animation when XP is earned
- Level up animation with badge reveal
- Purple gradient styling (#8B5CF6)

### 2. XPAnimation Component

Floating "+10 XP" text that fades up and out with sound effect.

```tsx
import XPAnimation from './components/gamification/XPAnimation';

<XPAnimation amount={15} playSound={true} />
```

**Props:**
- `amount: number` - XP amount to display
- `onComplete?: () => void` - Callback when animation completes
- `playSound?: boolean` - Play sound effect (default: true)

### 3. useXP Hook

Hook for managing XP state and awarding XP.

```tsx
import { useXP } from './hooks/useXP';
import { useAuth } from './hooks/useAuth';

function MyComponent() {
  const { profile } = useAuth();
  const { xpStatus, addXP, awardXP, recentAward } = useXP(profile);

  const handleLessonComplete = async (lessonId: string, score: number, perfect: boolean) => {
    const result = await awardXP(lessonId, score, perfect);
    
    if (result.success) {
      console.log(`Earned ${result.xpAwarded} XP!`);
      if (result.leveledUp) {
        console.log('Level up!');
      }
    }
  };

  return (
    <div>
      <p>Level: {xpStatus.currentLevel}</p>
      <p>Total XP: {xpStatus.totalXP}</p>
      <p>XP to next level: {xpStatus.xpRemaining}</p>
    </div>
  );
}
```

**Returns:**
- `xpStatus` - Current XP status object
- `addXP(amount, reason, source?)` - Add XP manually
- `awardXP(lessonId, score, perfect)` - Award XP for lesson completion
- `isLoading` - Loading state
- `error` - Error message if any
- `recentAward` - Most recent XP award (for animations)

## XP Amounts

- **Basic lesson**: 10 XP
- **Perfect lesson**: 15 XP
- **High score (80+)**: 12 XP
- **Good score (60-79)**: 10 XP
- **Low score (<60)**: 5 XP
- **Daily challenge**: 25 XP
- **Practice**: 5 XP
- **Achievement**: 20 XP
- **Bonus**: 10 XP

## Level Formula

Levels are calculated using: `Math.floor(Math.sqrt(totalXP / 50)) + 1`

This means:
- Level 1: 0-49 XP
- Level 2: 50-199 XP
- Level 3: 200-449 XP
- Level 4: 450-799 XP
- And so on...

Each level requires exponentially more XP, making progression feel rewarding but challenging.

## Integration Example

```tsx
import { useAuth } from './hooks/useAuth';
import { useXP } from './hooks/useXP';
import XPDisplay from './components/gamification/XPDisplay';
import XPAnimation from './components/gamification/XPAnimation';

function LessonPage() {
  const { profile } = useAuth();
  const { awardXP, recentAward } = useXP(profile);

  const handleCompleteLesson = async (lessonId: string, score: number, perfect: boolean) => {
    const result = await awardXP(lessonId, score, perfect);
    
    if (result.success) {
      // XP animation is automatically triggered by the hook
      // Level up animation is automatically shown by XPDisplay
      console.log(`Earned ${result.xpAwarded} XP!`);
    }
  };

  return (
    <div>
      <XPDisplay size="large" />
      
      {/* Show floating XP animation when award is received */}
      {recentAward && (
        <XPAnimation amount={recentAward.amount} playSound={true} />
      )}
      
      {/* Your lesson content */}
      <button onClick={() => handleCompleteLesson('lesson-1', 85, false)}>
        Complete Lesson
      </button>
    </div>
  );
}
```

## Sound Effects

The XP system uses `/sounds/xp-earn.mp3` for the earning sound effect.

**To add the sound:**
1. Place `xp-earn.mp3` in the `public/sounds/` directory
2. The sound will automatically play when XP is earned
3. If the file is missing, the system will work silently (no errors)

**Recommended sound:**
- Short, pleasant chime or "ding"
- Duration: 0.5-1 second
- Format: MP3
- Normalized volume

## Database Updates

The XP system automatically updates:
- `users.total_xp` - Total experience points

This is updated via Supabase when `addXP()` or `awardXP()` is called.

## Best Practices

1. **Call `awardXP()`** when a user completes a lesson
2. **Display XPDisplay** prominently on the home page
3. **Show XP animations** to provide immediate feedback
4. **Celebrate level ups** - the level up animation is automatic
5. **Use appropriate XP amounts** based on activity difficulty

## Customization

### XP Amounts

To customize XP amounts, modify `getXPAmount()` in `src/lib/xpUtils.ts`:

```typescript
export function getXPAmount(reason: string, source?: { score?: number; perfect?: boolean }): number {
  switch (reason) {
    case 'lesson_complete':
      return 10; // Your custom amount
    // ... other cases
  }
}
```

### Level Formula

To change the level calculation, modify `calculateLevel()` in `src/lib/xpUtils.ts`:

```typescript
export function calculateLevel(totalXP: number): number {
  // Your custom formula
  return Math.floor(totalXP / 100) + 1;
}
```

### Styling

The XP system uses purple gradient colors. To customize:
- Primary: `#8B5CF6` (purple-500)
- Secondary: `#A78BFA` (purple-400)
- Accent: `#C4B5FD` (purple-300)

Modify the gradient in `XPDisplay.tsx`:

```tsx
<linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
  <stop offset="0%" stopColor="#8B5CF6" />
  <stop offset="50%" stopColor="#A78BFA" />
  <stop offset="100%" stopColor="#C4B5FD" />
</linearGradient>
```

