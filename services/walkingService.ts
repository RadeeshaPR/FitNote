import { API_BASE_URL } from './config';

export interface WalkingRecord {
  id: number;
  userId: string;
  distance: number;
  timestamp: string;
  duration?: number;
  caloriesBurned?: number;
  createdAt: string;
}

export interface StepBasedWalkingRecord {
  id: number;
  userId: string;
  steps: number;
  distance: number;
  timestamp: string;
  createdAt: string;
}

export interface WalkingResponse {
  success: boolean;
  data: WalkingRecord;
  message: string;
}

export interface StepWalkingResponse {
  success: boolean;
  data: StepBasedWalkingRecord;
  message: string;
}

export interface WalkingListResponse {
  success: boolean;
  data: WalkingRecord[];
  stats: {
    totalDistance: number;
    totalRecords: number;
    averageDistance: number;
    totalCalories: number;
  };
  count: number;
}

export interface StepWalkingListResponse {
  success: boolean;
  data: StepBasedWalkingRecord[];
  stats: {
    totalSteps: number;
    totalDistance: number;
    totalRecords: number;
    averageSteps: number;
    averageDistance: number;
  };
  count: number;
}

export interface WalkingStatsResponse {
  success: boolean;
  stats: {
    totalDistance: number;
    totalRecords: number;
    averageDistance: number;
    totalCalories: number;
    maxDistance: number;
    minDistance: number;
  };
  message: string;
}

export interface StepWalkingStatsResponse {
  success: boolean;
  stats: {
    totalSteps: number;
    totalDistance: number;
    totalRecords: number;
    averageSteps: number;
    averageDistance: number;
    maxSteps: number;
    minSteps: number;
    maxDistance: number;
    minDistance: number;
  };
  message: string;
}

class WalkingService {
  /**
   * Save a new walking record
   */
  async saveWalking(
    distance: number,
    userId: string = 'default',
    duration?: number,
    weight?: number
  ): Promise<WalkingResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/walking`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ distance, userId, duration, weight }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to save walking record');
      }

      return await response.json();
    } catch (error) {
      console.error('Error saving walking record:', error);
      throw error;
    }
  }

  /**
   * Get all walking records for a user
   */
  async getAllWalking(userId: string = 'default'): Promise<WalkingListResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/walking?userId=${userId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch walking records');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching walking records:', error);
      throw error;
    }
  }

  /**
   * Get the latest walking record
   */
  async getLatestWalking(userId: string = 'default'): Promise<WalkingResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/walking/latest?userId=${userId}`);

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('No walking records found');
        }
        throw new Error('Failed to fetch latest walking record');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching latest walking record:', error);
      throw error;
    }
  }

  /**
   * Get walking statistics
   */
  async getWalkingStats(userId: string = 'default'): Promise<WalkingStatsResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/walking/stats?userId=${userId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch walking statistics');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching walking stats:', error);
      throw error;
    }
  }

  /**
   * Delete all walking records (for testing)
   */
  async deleteAllWalking(userId: string = 'default'): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/walking/all?userId=${userId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete walking records');
      }

      return await response.json();
    } catch (error) {
      console.error('Error deleting walking records:', error);
      throw error;
    }
  }

  /**
   * Save walking record from steps (auto-calculates distance)
   */
  async saveWalkingFromSteps(
    steps: number,
    userId: string = 'default'
  ): Promise<StepWalkingResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/walking/steps/save`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ steps, userId }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to save walking record from steps');
      }

      return await response.json();
    } catch (error) {
      console.error('Error saving walking record from steps:', error);
      throw error;
    }
  }

  /**
   * Get all step-based walking records
   */
  async getAllStepWalking(userId: string = 'default'): Promise<StepWalkingListResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/walking/steps?userId=${userId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch step-based walking records');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching step-based walking records:', error);
      throw error;
    }
  }

  /**
   * Get step-based walking statistics
   */
  async getStepWalkingStats(userId: string = 'default'): Promise<StepWalkingStatsResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/walking/steps/stats?userId=${userId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch step-based walking statistics');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching step-based walking stats:', error);
      throw error;
    }
  }

  /**
   * Delete all step-based walking records
   */
  async deleteAllStepWalking(userId: string = 'default'): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/walking/steps/all?userId=${userId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete step-based walking records');
      }

      return await response.json();
    } catch (error) {
      console.error('Error deleting step-based walking records:', error);
      throw error;
    }
  }
}

export default new WalkingService();
