/**
 * Notification Scheduler Tests
 * Tests for scheduling, canceling, and managing daily challenge notifications
 */

import { cancelDailyNotification } from '../scheduler';
import { NOTIFICATION_IDS } from '../types';

// Mock the platform utility
vi.mock('../../platform', () => ({
  isNative: vi.fn(),
}));

// Mock permissions
vi.mock('../permissions', () => ({
  canScheduleNotifications: vi.fn(),
}));

import { isNative } from '../../platform';
import { canScheduleNotifications } from '../permissions';

const mockIsNative = isNative as any;
const mockCanSchedule = canScheduleNotifications as any;

// Mock functions for LocalNotifications
const mockSchedule = vi.fn();
const mockCancel = vi.fn();
const mockGetPending = vi.fn();

describe('Notification Scheduler', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Set up globalThis.Capacitor with LocalNotifications plugin
    (globalThis as any).Capacitor = {
      isNativePlatform: () => true,
      Plugins: {
        LocalNotifications: {
          schedule: mockSchedule,
          cancel: mockCancel,
          getPending: mockGetPending,
        },
      },
    };
    // Reset localStorage mock
    const localStorageMock = {
      getItem: vi.fn(),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    };
    Object.defineProperty(global, 'localStorage', {
      value: localStorageMock,
      writable: true,
    });
  });

  afterEach(() => {
    delete (globalThis as any).Capacitor;
  });

  describe('cancelDailyNotification', () => {
    it('should cancel the daily notification on native', async () => {
      // GIVEN - Running on native
      mockIsNative.mockReturnValue(true);
      mockCancel.mockResolvedValue(undefined);

      // WHEN - Canceling notification
      await cancelDailyNotification();

      // THEN - Should call cancel with correct ID
      expect(mockCancel).toHaveBeenCalledWith({
        notifications: [{ id: NOTIFICATION_IDS.DAILY_CHALLENGE }],
      });
    });

    it('should not throw on web platform', async () => {
      // GIVEN - Running on web
      mockIsNative.mockReturnValue(false);

      // WHEN - Canceling notification
      await expect(cancelDailyNotification()).resolves.not.toThrow();

      // THEN - Should not call cancel API
      expect(mockCancel).not.toHaveBeenCalled();
    });

    it('should handle cancel errors gracefully', async () => {
      // GIVEN - Running on native but cancel fails
      mockIsNative.mockReturnValue(true);
      mockCancel.mockRejectedValue(new Error('Cancel failed'));

      // WHEN - Attempting to cancel
      await expect(cancelDailyNotification()).resolves.not.toThrow();
    });
  });

});
