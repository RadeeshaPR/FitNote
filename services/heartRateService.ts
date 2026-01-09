import { API_BASE_URL } from './config';

export interface HeartRateAnalysis {
  status: 'good' | 'bad' | 'neutral';
  category: string;
  message: string;
  bpm: number;
  timestamp: string;
}

export interface HeartRateRecord {
  id: number;
  userId: string;
  bpm: number;
  analysis: HeartRateAnalysis;
  createdAt: string;
}

export interface HeartRateResponse {
  success: boolean;
  data: HeartRateRecord;
  message: string;
}

export interface HeartRateListResponse {
  success: boolean;
  data: HeartRateRecord[];
  count: number;
}

class HeartRateService {
  /**
   * Save a new heart rate reading and get analysis
   */
  async saveHeartRate(bpm: number, userId: string = 'default', age?: number): Promise<HeartRateResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/heart-rate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bpm, userId, age }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to save heart rate');
      }

      return await response.json();
    } catch (error) {
      console.error('Error saving heart rate:', error);
      throw error;
    }
  }

  /**
   * Get all heart rate records for a user
   */
  async getAllHeartRates(userId: string = 'default'): Promise<HeartRateListResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/heart-rate?userId=${userId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch heart rate records');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching heart rates:', error);
      throw error;
    }
  }

  /**
   * Get the latest heart rate reading
   */
  async getLatestHeartRate(userId: string = 'default'): Promise<HeartRateResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/heart-rate/latest?userId=${userId}`);

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('No heart rate records found');
        }
        throw new Error('Failed to fetch latest heart rate');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching latest heart rate:', error);
      throw error;
    }
  }

  /**
   * Delete all heart rate records (for testing)
   */
  async deleteAllHeartRates(userId: string = 'default'): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/heart-rate/all?userId=${userId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete heart rate records');
      }

      return await response.json();
    } catch (error) {
      console.error('Error deleting heart rates:', error);
      throw error;
    }
  }
}

export default new HeartRateService();
