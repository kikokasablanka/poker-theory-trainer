# Gems System Usage Guide

## Overview

The gems system is a virtual currency that allows users to purchase power-ups, refills, and unlocks. Gems can be earned through various activities or purchased.

## Components

### 1. GemsDisplay Component

Displays gem count in header with sparkle animation when gems are earned.

```tsx
import GemsDisplay from './components/gamification/GemsDisplay';

<GemsDisplay showLabel={false} size="small" />
```

**Props:**
- `showLabel?: boolean` - Show/hide label (default: false)
- `size?: 'small' | 'medium' | 'large'` - Size of display (default: 'medium')

**Features:**
- Click to open Gems Shop
- Sparkle animation when gems earned
- Rotating gem icon
- Gold color (#FFD700) styling

### 2. GemsShop Component

Modal with purchasable items and earning methods.

```tsx
import GemsShop from './components/gamification/GemsShop';

<GemsShop isOpen={showShop} onClose={() => setShowShop(false)} />
```

**Props:**
- `isOpen: boolean` - Whether modal is open
- `onClose: () => void` - Close handler

**Shop Items:**
- **Streak Freeze**: 200 gems - Protect streak for 1 missed day
- **Heart Refill**: 50 gems - Instantly refill all 5 hearts
- **2x XP Boost**: 100 gems - Double XP for 15 minutes
- **Unlock Lesson Early**: 500 gems - Unlock any locked lesson

### 3. useGems Hook

Hook for managing gems state and operations.

```tsx
import { useGems } from './hooks/useGems';
import { useAuth } from './hooks/useAuth';

function MyComponent() {
  const { profile } = useAuth();
  const { gemStatus, addGems, spendGems, canAfford } = useGems(profile);

  const handlePerfectLesson = async () => {
    await addGems(0, 'perfect_lesson'); // Amount 0 uses default for reason
  };

  const handlePurchase = async () => {
    const result = await spendGems(50, 'heart_refill');
    if (result.success) {
      console.log('Purchase successful!');
    }
  };

  return (
    <div>
      <p>Gems: {gemStatus.currentGems}</p>
      {canAfford(50) && <button onClick={handlePurchase}>Buy Item</button>}
    </div>
  );
}
```

**Returns:**
- `gemStatus` - Current gem status (currentGems, totalEarned, totalSpent)
- `getCurrentGems()` - Get current gem count
- `addGems(amount, reason, metadata?)` - Add gems with reason
- `spendGems(amount, item)` - Spend gems on item
- `canAfford(price)` - Check if user can afford price
- `isLoading` - Loading state
- `error` - Error message if any
- `recentEarning` - Most recent gem earning (for animations)

## Gem Earning

### Automatic Earnings

Gems are automatically awarded for:

- **Daily login**: +5 gems
- **Perfect lesson**: +10 gems
- **League top 3**: +50 gems
- **League top 2**: +100 gems
- **League top 1**: +200 gems
- **Achievements**: +25-100 gems (varies by achievement)
- **Streak milestones**:
  - 7 days: +50 gems
  - 30 days: +100 gems
  - 100 days: +250 gems
  - 365 days: +500 gems

### Manual Earnings

```tsx
// Add gems manually
await addGems(10, 'perfect_lesson');

// Add gems with custom amount
await addGems(25, 'bonus');

// Add achievement gems (uses achievement-specific amount)
await addGems(0, 'achievement', { achievementType: 'perfect_week' });
```

## Integration Examples

### Award Gems for Perfect Lesson

```tsx
import { useGems } from './hooks/useGems';
import { useAuth } from './hooks/useAuth';

function LessonPage() {
  const { profile } = useAuth();
  const { addGems } = useGems(profile);

  const handleLessonComplete = async (score: number, perfect: boolean) => {
    if (perfect) {
      await addGems(0, 'perfect_lesson'); // Automatically awards 10 gems
    }
  };

  return <div>...</div>;
}
```

### Award Gems for Streak Milestone

```tsx
import { useGems } from './hooks/useGems';
import { useAuth } from './hooks/useAuth';

function StreakComponent() {
  const { profile } = useAuth();
  const { addGems } = useGems(profile);

  const handleStreakMilestone = async (streakDays: number) => {
    if (streakDays === 7) {
      await addGems(0, 'streak_milestone_7'); // Awards 50 gems
    } else if (streakDays === 30) {
      await addGems(0, 'streak_milestone_30'); // Awards 100 gems
    }
    // etc.
  };

  return <div>...</div>;
}
```

### Purchase Item

```tsx
import { useGems } from './hooks/useGems';
import { useAuth } from './hooks/useAuth';

function ShopPage() {
  const { profile } = useAuth();
  const { spendGems, canAfford } = useGems(profile);

  const handlePurchase = async (itemId: 'heart_refill' | 'streak_freeze') => {
    const prices = {
      heart_refill: 50,
      streak_freeze: 200,
    };

    if (!canAfford(prices[itemId])) {
      alert('Insufficient gems!');
      return;
    }

    const result = await spendGems(prices[itemId], itemId);
    if (result.success) {
      // Apply item effect
      if (itemId === 'heart_refill') {
        // Refill hearts logic
      }
    }
  };

  return <div>...</div>;
}
```

## Database Schema

Gems are stored in:
- `users.gems` - Current gem count
- `gem_transactions` - Audit trail of all transactions

### gem_transactions Table

```sql
CREATE TABLE gem_transactions (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  amount INTEGER, -- Positive for earned, negative for spent
  reason TEXT,
  item_id TEXT, -- Item purchased (if spending)
  created_at TIMESTAMP
);
```

## Constants

```typescript
GEM_COLORS = {
  primary: '#FFD700',    // Gold
  secondary: '#FFA500',  // Orange gold
  accent: '#FFE135',     // Light gold
}
```

## Best Practices

1. **Award gems immediately** after achievement
   ```tsx
   if (perfect) {
     await addGems(0, 'perfect_lesson');
   }
   ```

2. **Check affordability** before showing purchase button
   ```tsx
   {canAfford(item.price) && <button>Buy</button>}
   ```

3. **Show earning animations** - automatically handled by GemsDisplay
4. **Record all transactions** - automatically handled by useGems hook
5. **Provide earning methods** - show users how to earn more gems

## Customization

### Gem Earning Amounts

Modify `getGemEarningAmount()` in `src/lib/gemsUtils.ts`:

```typescript
export function getGemEarningAmount(reason: GemEarningReason): number {
  switch (reason) {
    case 'daily_login':
      return 10; // Changed from 5
    // ...
  }
}
```

### Shop Items

Modify `GEM_SHOP_ITEMS` in `src/lib/gemsUtils.ts`:

```typescript
export const GEM_SHOP_ITEMS: GemShopItem[] = [
  {
    id: 'custom_item',
    name: 'Custom Item',
    description: 'Description here',
    price: 150,
    icon: '🎁',
    category: 'powerup',
  },
  // ...
];
```

### Achievement Gem Amounts

Modify `getAchievementGemAmount()` in `src/lib/gemsUtils.ts`:

```typescript
export function getAchievementGemAmount(achievementType: string): number {
  const amounts: Record<string, number> = {
    first_lesson: 50, // Changed from 25
    // ...
  };
  return amounts[achievementType] || 25;
}
```

## Animations

The gems system includes:
- **Sparkle animation** when gems are earned
- **Floating "+X gems" text** animation
- **Rotating gem icon** in display
- **Hover effects** in shop

All animations use Framer Motion for smooth, performant effects.

