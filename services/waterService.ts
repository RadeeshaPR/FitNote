import { API_BASE_URL } from './config';

export interface WaterIntakeRecord {
  id: number;
  userId: string;
  amountMl: number;
  createdAt: string;
}

export interface WaterTotals {
  totalMl: number;
  totalLiters: number;
  count: number;
}

export interface WaterSaveResponse {
  success: boolean;
  data: WaterIntakeRecord;
  totals: WaterTotals;
  message: string;
}

export interface WaterTodayResponse {
  success: boolean;
  data: WaterIntakeRecord[];
  totals: WaterTotals;
  message: string;
}

export interface WaterListResponse {
  success: boolean;
  data: WaterIntakeRecord[];
  count: number;
}

class WaterService {
  async saveWater(amountMl: number, userId: string = 'default'): Promise<WaterSaveResponse> {
    console.log('waterService.saveWater called with:', { amountMl, userId, apiUrl: API_BASE_URL });
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
      
      const response = await fetch(`${API_BASE_URL}/water`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amountMl, userId }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        console.error('waterService.saveWater: Response not ok, status:', response.status);
        const error = await response.json().catch(() => ({ error: `HTTP ${response.status}` }));
        throw new Error(error.error || `Failed to save water intake: ${response.status}`);
      }

      const data = await response.json();
      console.log('waterService.saveWater: Success response:', data);
      return data;
    } catch (error: any) {
      console.error('waterService.saveWater: Network/Parse error:', error.message);
      throw error;
    }
  }

  async getTodayWater(userId: string = 'default'): Promise<WaterTodayResponse> {
    const response = await fetch(`${API_BASE_URL}/water/today?userId=${encodeURIComponent(userId)}`);

    if (!response.ok) {
      throw new Error('Failed to fetch today\'s water intake');
    }

    return response.json();
  }

  async getAllWater(userId: string = 'default'): Promise<WaterListResponse> {
    const response = await fetch(`${API_BASE_URL}/water?userId=${encodeURIComponent(userId)}`);

    if (!response.ok) {
      throw new Error('Failed to fetch water intake history');
    }

    return response.json();
  }

  async deleteAllWater(userId: string = 'default') {
    const response = await fetch(`${API_BASE_URL}/water/all?userId=${encodeURIComponent(userId)}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error('Failed to delete water intake records');
    }

    return response.json();
  }
}

export default new WaterService();
