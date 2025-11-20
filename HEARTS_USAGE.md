# Hearts System Usage Guide

## Overview

The hearts system is a soft paywall that limits how many mistakes users can make. Users lose hearts for wrong answers and can refill them through various methods.

## Components

### 1. HeartsDisplay Component

Displays current hearts, regeneration timer, and handles out-of-hearts modal.

```tsx
import HeartsDisplay, { HeartsDisplayRef } from './components/gamification/HeartsDisplay';
import { useRef } from 'react';

function MyComponent() {
  const heartsRef = useRef<HeartsDisplayRef>(null);

  const handleWrongAnswer = async () => {
    // Lose a heart when user gets answer wrong
    await heartsRef.current?.loseHeart();
  };

  return (
    <div>
      <HeartsDisplay ref={heartsRef} showTimer={true} />
      {/* Your quiz content */}
    </div>
  );
}
```

**Props:**
- `showTimer?: boolean` - Show/hide regeneration timer (default: true)
- `onOutOfHearts?: () => void` - Callback when user runs out of hearts

**Ref Methods:**
- `loseHeart()` - Lose a heart (with animation)

### 2. OutOfHeartsModal Component

Modal shown when user runs out of hearts with refill options.

```tsx
import OutOfHeartsModal from './components/gamification/OutOfHeartsModal';

<OutOfHeartsModal
  isOpen={showModal}
  onClose={() => setShowModal(false)}
  onPracticeClick={() => navigate('/practice')}
/>
```

**Props:**
- `isOpen: boolean` - Whether modal is open
- `onClose: () => void` - Close handler
- `onPracticeClick?: () => void` - Handler for practice lessons button

### 3. useHearts Hook

Hook for managing hearts state and operations.

```tsx
import { useHearts } from './hooks/useHearts';
import { useAuth } from './hooks/useAuth';

function MyComponent() {
  const { profile } = useAuth();
  const { heartsStatus, loseHeart, refillHearts, canTakeLesson } = useHearts(profile);

  const handleQuizAnswer = async (isCorrect: boolean) => {
    if (!isCorrect) {
      const result = await loseHeart();
      if (result.success && result.newCount === 0) {
        // Show out of hearts modal
      }
    }
  };

  if (!canTakeLesson) {
    return <div>Out of hearts!</div>;
  }

  return (
    <div>
      <p>Hearts: {heartsStatus.currentHearts}/{heartsStatus.maxHearts}</p>
      {/* Your quiz */}
    </div>
  );
}
```

**Returns:**
- `heartsStatus` - Current hearts status object
- `loseHeart()` - Lose a heart
- `regenerateHearts()` - Check and regenerate hearts
- `refillHearts(method)` - Refill with gems or Pro
- `getCurrentHearts()` - Get current heart count
- `isLoading` - Loading state
- `error` - Error message if any

## Hearts System Logic

### Heart Loss
- Users lose 1 heart per wrong answer in quizzes
- Hearts are stored in `user_stats.hearts`
- Pro users don't lose hearts (unlimited)

### Heart Regeneration
- Hearts regenerate 1 every 4 hours
- Maximum of 5 hearts
- Regeneration happens automatically in the background
- Timer shows "Next heart in: H:MM:SS"

### Refill Options

1. **Practice Lessons** (Free)
   - Practice lessons don't require hearts
   - Users can continue learning without hearts

2. **Wait for Regeneration**
   - Free option
   - Shows countdown timer
   - Hearts regenerate automatically

3. **Refill with Gems** (50 gems)
   - Instantly refills all 5 hearts
   - Requires 50 gems
   - Deducts gems from user account

4. **Upgrade to Pro** (Unlimited)
   - Pro users have unlimited hearts
   - No heart loss
   - Requires subscription (to be implemented)

## Integration Example

```tsx
import { useRef } from 'react';
import { useHearts } from './hooks/useHearts';
import { useAuth } from './hooks/useAuth';
import HeartsDisplay, { HeartsDisplayRef } from './components/gamification/HeartsDisplay';

function QuizPage() {
  const { profile } = useAuth();
  const { heartsStatus, loseHeart } = useHearts(profile);
  const heartsRef = useRef<HeartsDisplayRef>(null);

  const handleAnswer = async (isCorrect: boolean) => {
    if (!isCorrect) {
      // Lose a heart for wrong answer
      await heartsRef.current?.loseHeart();
      
      // Or use the hook directly
      // const result = await loseHeart();
      // if (result.success && result.newCount === 0) {
      //   // Handle out of hearts
      // }
    }
  };

  // Check if user can take lesson
  if (!heartsStatus.canTakeLesson && !heartsStatus.isPro) {
    return <div>You're out of hearts! Please wait or refill.</div>;
  }

  return (
    <div>
      <HeartsDisplay ref={heartsRef} showTimer={true} />
      
      {/* Your quiz content */}
      <button onClick={() => handleAnswer(false)}>
        Wrong Answer (lose heart)
      </button>
    </div>
  );
}
```

## Database Schema

Hearts are stored in the `user_stats` table:
- `hearts` - Current heart count (0-5)
- `hearts_last_updated` - Timestamp of last update

The system automatically:
- Creates user_stats record if it doesn't exist
- Updates hearts count when lost
- Regenerates hearts based on time passed
- Updates timestamp on changes

## Constants

```typescript
HEART_REGEN_INTERVAL = 4 hours (in milliseconds)
MAX_HEARTS = 5
GEMS_PER_HEART_REFILL = 50
```

## Pro Users

Pro users bypass the hearts system entirely:
- No heart loss
- Unlimited hearts
- Hearts display shows "Pro - Unlimited Hearts"

To check if user is Pro:
```typescript
if (heartsStatus.isPro) {
  // User has unlimited hearts
}
```

## Best Practices

1. **Check hearts before starting lesson**
   ```tsx
   if (!heartsStatus.canTakeLesson && !heartsStatus.isPro) {
     // Show out of hearts modal
   }
   ```

2. **Lose heart on wrong answer**
   ```tsx
   await heartsRef.current?.loseHeart();
   ```

3. **Show regeneration timer**
   - Helps users know when they can continue
   - Encourages return engagement

4. **Offer practice lessons**
   - Free alternative when out of hearts
   - Keeps users engaged

5. **Make refill options clear**
   - Show gem cost
   - Explain Pro benefits
   - Make it easy to refill

## Customization

### Regeneration Interval

Modify `HEART_REGEN_INTERVAL` in `src/lib/heartsUtils.ts`:
```typescript
export const HEART_REGEN_INTERVAL = 2 * 60 * 60 * 1000; // 2 hours
```

### Max Hearts

Modify `MAX_HEARTS` in `src/lib/heartsUtils.ts`:
```typescript
export const MAX_HEARTS = 3; // 3 hearts instead of 5
```

### Gem Cost

Modify `GEMS_PER_HEART_REFILL` in `src/lib/heartsUtils.ts`:
```typescript
export const GEMS_PER_HEART_REFILL = 100; // 100 gems instead of 50
```

### Pro User Detection

Modify `isProUser()` in `src/hooks/useHearts.ts`:
```typescript
function isProUser(user: User | null): boolean {
  // Check subscription status
  return user?.subscription_status === 'active';
}
```

## Animations

The hearts system includes:
- **Pulse animation** when losing a heart
- **Fade animation** for lost hearts
- **Smooth transitions** for all state changes

All animations use Framer Motion for smooth, performant effects.

