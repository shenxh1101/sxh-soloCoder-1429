export interface WaterQuality {
  temperature: number;
  dissolvedOxygen: number;
  ph: number;
  ammoniaNitrogen: number;
}

export interface Thresholds {
  minDO: number;
  maxTemperature: number;
  maxAmmonia: number;
  minPH: number;
  maxPH: number;
}

export interface FeedingRecord {
  id: string;
  pondId: number;
  timestamp: string;
  timestampMs: number;
  hour: number;
  date: string;
  amount: number;
  species: string;
}

export interface AlarmEvent {
  id: string;
  pondId: number;
  pondName: string;
  alarmType: string;
  startTime: string;
  startTimeMs: number;
  endTime: string | null;
  endTimeMs: number | null;
  status: 'active' | 'resolved' | 'acknowledged';
  maxValue: number;
  minValue: number | null;
  threshold: number;
  acknowledgedBy: string | null;
  acknowledgedAt: string | null;
}

export interface MinuteData {
  timestamp: number;
  date: string;
  hour: number;
  minute: number;
  temperature: number;
  doValue: number;
  ph: number;
  ammonia: number;
}

export interface DailyStats {
  avgTemp: number;
  maxTemp: number;
  minTemp: number;
  avgDO: number;
  maxDO: number;
  minDO: number;
  avgPH: number;
  maxPH: number;
  minPH: number;
  avgAmmonia: number;
  maxAmmonia: number;
  minAmmonia: number;
  totalFeedingAmount: number;
  feedingCount: number;
}

export interface PondHistory {
  pondId: number;
  date: string;
  minuteData: MinuteData[];
  hourlyData: HourlyData[];
  dailyStats: DailyStats;
}

export interface HourlyData {
  hour: number;
  temperature: number;
  doValue: number;
  ph: number;
  ammonia: number;
}

export interface Pond {
  id: number;
  name: string;
  position: { x: number; z: number };
  waterQuality: WaterQuality;
  thresholds: Thresholds;
  isAlarm: boolean;
  alarmType: string | null;
  currentAlarmId: string | null;
  lastFeedingTime: string | null;
  lastFeedingAmount: number;
  todayFeedingTotal: number;
  todayFeedingCount: number;
  feedingRecords: FeedingRecord[];
}

export type TimeRange = '24h' | '7d';

export type Species = 'tilapia' | 'shrimp';

export const SPECIES_NAMES: Record<Species, string> = {
  tilapia: '罗非鱼',
  shrimp: '对虾',
};

export const TIME_RANGE_LABELS: Record<TimeRange, string> = {
  '24h': '最近24小时',
  '7d': '最近7天',
};

export interface PersistedState {
  ponds: Pond[];
  alarms: AlarmEvent[];
  history: PondHistory[];
  species: Species;
  baseFeedingAmount: number;
  lastUpdateAt: number;
}

export const STORAGE_KEY = 'aquaculture-monitor-state';
