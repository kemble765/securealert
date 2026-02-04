export interface Notification {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  expiryDate: number;
  viewCount: number;
  duration?: number;
}

export type ViewState = 'locked' | 'counting' | 'critical' | 'expired';

export const DEFAULT_ALERT_DURATION = 15;
export const CRITICAL_THRESHOLD = 5;
