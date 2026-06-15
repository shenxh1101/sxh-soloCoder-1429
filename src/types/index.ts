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
  amount: number;
  species: string;
}

export interface Pond {
  id: number;
  name: string;
  position: { x: number; z: number };
  waterQuality: WaterQuality;
  thresholds: Thresholds;
  isAlarm: boolean;
  alarmType: string | null;
  lastFeedingTime: string | null;
  lastFeedingAmount: number;
  feedingRecords: FeedingRecord[];
}

export interface HourlyData {
  hour: number;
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
}

export interface PondHistory {
  pondId: number;
  date: string;
  hourlyData: HourlyData[];
  dailyStats: DailyStats;
}

export type Species = 'tilapia' | 'shrimp';

export const SPECIES_NAMES: Record<Species, string> = {
  tilapia: '罗非鱼',
  shrimp: '对虾',
};
