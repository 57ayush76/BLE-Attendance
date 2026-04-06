import * as FileSystem from 'expo-file-system';
import { Coin, CoinRedemption, CanteenItem } from '../types';
import { audioManager } from './audioManager';

/**
 * CoinManager handles all coin-related operations
 * Stores coin transactions in local SQLite (to be integrated later)
 * For now, uses in-memory tracking with persistence via AsyncStorage
 */

class CoinManager {
  private coins: Map<string, Coin[]> = new Map(); // userId -> []
  private redemptions: Map<string, CoinRedemption[]> = new Map(); // userId -> []
  private mockCanteenItems: CanteenItem[] = [
    {
      id: '1',
      name: 'Coffee',
      description: 'Hot espresso coffee',
      cost: 2,
      category: 'beverage',
    },
    {
      id: '2',
      name: 'Sandwich',
      description: 'Fresh sandwich with vegetables',
      cost: 5,
      category: 'food',
    },
    {
      id: '3',
      name: 'Chips',
      description: 'Crispy potato chips',
      cost: 1,
      category: 'snack',
    },
    {
      id: '4',
      name: 'Juice',
      description: 'Fresh orange juice',
      cost: 3,
      category: 'beverage',
    },
    {
      id: '5',
      name: 'Donut',
      description: 'Glazed donut',
      cost: 2,
      category: 'snack',
    },
    {
      id: '6',
      name: 'Salad',
      description: 'Healthy garden salad',
      cost: 4,
      category: 'food',
    },
  ];

  constructor() {
    this.initializeUserCoins();
  }

  /**
   * Initialize coin tracking for a user
   */
  private initializeUserCoins(userId?: string): void {
    if (userId && !this.coins.has(userId)) {
      this.coins.set(userId, []);
      this.redemptions.set(userId, []);
    }
  }

  /**
   * Award a coin to a user for attending a class
   * Returns the coin record created
   */
  awardCoin(userId: string, sessionId: string): Coin {
    this.initializeUserCoins(userId);

    const newCoin: Coin = {
      id: `coin_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      amount: 1,
      earnedAt: Date.now(),
      sessionId,
      source: 'attendance',
    };

    const userCoins = this.coins.get(userId) || [];
    userCoins.push(newCoin);
    this.coins.set(userId, userCoins);

    console.log(`[CoinManager] Awarded 1 coin to user ${userId} for session ${sessionId}`);
    return newCoin;
  }

  /**
   * Get total coin balance for a user
   */
  getUserCoins(userId: string): number {
    this.initializeUserCoins(userId);
    const userCoins = this.coins.get(userId) || [];
    return userCoins.reduce((total, coin) => total + coin.amount, 0);
  }

  /**
   * Get all coin transactions for a user (paginated)
   */
  getCoinHistory(userId: string, limit = 50, offset = 0): Coin[] {
    this.initializeUserCoins(userId);
    const userCoins = this.coins.get(userId) || [];
    // Sort by most recent first
    return userCoins
      .sort((a, b) => b.earnedAt - a.earnedAt)
      .slice(offset, offset + limit);
  }

  /**
   * Redeem coins for a canteen item (mock implementation)
   * In a real app, this would sync to backend
   */
  redeemCoins(
    userId: string,
    coinsToSpend: number,
    itemId: string,
    itemName: string
  ): { success: boolean; message: string; redemption?: CoinRedemption } {
    this.initializeUserCoins(userId);

    const currentBalance = this.getUserCoins(userId);
    if (currentBalance < coinsToSpend) {
      return {
        success: false,
        message: `Insufficient coins. You have ${currentBalance} but need ${coinsToSpend}`,
      };
    }

    // Record redemption
    const redemption: CoinRedemption = {
      id: `redemption_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      coinsSpent: coinsToSpend,
      item: itemName,
      redeemedAt: Date.now(),
      status: 'pending', // Would be updated after backend sync
    };

    const userRedemptions = this.redemptions.get(userId) || [];
    userRedemptions.push(redemption);
    this.redemptions.set(userId, userRedemptions);

    // Create a "deduction" coin record to subtract from balance
    const deductionCoin: Coin = {
      id: `coin_deduction_${Date.now()}`,
      userId,
      amount: -coinsToSpend,
      earnedAt: Date.now(),
      source: 'other',
    };

    const userCoins = this.coins.get(userId) || [];
    userCoins.push(deductionCoin);
    this.coins.set(userId, userCoins);

    console.log(`[CoinManager] User ${userId} redeemed ${coinsToSpend} coins for ${itemName}`);

    // Play coin redeem sound
    try {
      audioManager.playCoinRedeem();
    } catch (error) {
      console.warn('[CoinManager] Failed to play redeem sound:', error);
    }

    return {
      success: true,
      message: `Successfully redeemed ${coinsToSpend} coins for ${itemName}!`,
      redemption,
    };
  }

  /**
   * Get all canteen items available for purchase
   */
  getCanteenItems(): CanteenItem[] {
    return this.mockCanteenItems;
  }

  /**
   * Get canteen items filtered by category
   */
  getCanteenItemsByCategory(category: string): CanteenItem[] {
    return this.mockCanteenItems.filter(item => item.category === category);
  }

  /**
   * Get redemption history for a user
   */
  getRedemptionHistory(userId: string): CoinRedemption[] {
    this.initializeUserCoins(userId);
    const userRedemptions = this.redemptions.get(userId) || [];
    return userRedemptions.sort((a, b) => b.redeemedAt - a.redeemedAt);
  }

  /**
   * Reset all coins for a user (testing purposes)
   */
  resetUserCoins(userId: string): void {
    this.coins.set(userId, []);
    this.redemptions.set(userId, []);
    console.log(`[CoinManager] Reset coins for user ${userId}`);
  }

  /**
   * Clear all in-memory coin data (logout)
   */
  clearAllData(): void {
    this.coins.clear();
    this.redemptions.clear();
  }
}

// Export singleton instance
export const coinManager = new CoinManager();
export default CoinManager;
