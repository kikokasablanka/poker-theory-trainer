// Type definitions for the Poker Theory Trainer app

export interface Card {
  suit: 'hearts' | 'diamonds' | 'clubs' | 'spades';
  rank: string;
}

export interface Hand {
  cards: Card[];
}

// Add more type definitions as needed

