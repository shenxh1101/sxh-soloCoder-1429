import { create } from 'zustand';
import { Pond, Thresholds, Species, FeedingRecord, PondHistory, HourlyData, DailyStats } from '@/types';

const DEFAULT_THRESHOLDS: Thresholds = {
  minDO: 5.0,
  maxTemperature: 30.0,
  maxAmmonia: 0.5,
  minPH: 6.5,
  maxPH: 8.5,
};

const POND_POSITIONS = [
  { x: -18, z: -18 },
  { x: 18, z: -18 },
  { x: -18, z: 18 },
  { x: 18, z: 18 },
];

function generateInitialPonds(): Pond[] {
  return Array.from({ length: 4 }, (_, i) => ({
    id: i + 1,
    name: `${i + 1}号养殖池`,
    position: POND_POSITIONS[i],
    waterQuality: {
      temperature: 25 + Math.random() * 3,
      dissolvedOxygen: 6 + Math.random() * 2,
      ph: 7.0 + Math.random() * 0.6,
      ammoniaNitrogen: 0.2 + Math.random() * 0.15,
    },
    thresholds: { ...DEFAULT_THRESHOLDS },
    isAlarm: false,
    alarmType: null,
    lastFeedingTime: null,
    lastFeedingAmount: 0,
    feedingRecords: [],
  }));
}

function generateHourlyData(baseTemp: number, baseDO: number): HourlyData[] {
  const data: HourlyData[] = [];
  for (let h = 0; h < 24; h++) {
    const tempVariation = Math.sin((h - 6) * Math.PI / 12) * 2;
    const doVariation = Math.sin((h - 12) * Math.PI / 12) * 1.5;
    data.push({
      hour: h,
      temperature: +(baseTemp + tempVariation + (Math.random() - 0.5) * 0.5).toFixed(1),
      doValue: +(baseDO + doVariation + (Math.random() - 0.5) * 0.3).toFixed(2),
      ph: +(7.2 + (Math.random() - 0.5) * 0.3).toFixed(2),
      ammonia: +(0.25 + Math.random() * 0.15).toFixed(3),
    });
  }
  return data;
}

function calculateDailyStats(hourlyData: HourlyData[]): DailyStats {
  const temps = hourlyData.map(d => d.temperature);
  const dos = hourlyData.map(d => d.doValue);
  const phs = hourlyData.map(d => d.ph);
  const ammonias = hourlyData.map(d => d.ammonia);

  const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;

  return {
    avgTemp: +avg(temps).toFixed(1),
    maxTemp: Math.max(...temps),
    minTemp: Math.min(...temps),
    avgDO: +avg(dos).toFixed(2),
    maxDO: Math.max(...dos),
    minDO: Math.min(...dos),
    avgPH: +avg(phs).toFixed(2),
    maxPH: Math.max(...phs),
    minPH: Math.min(...phs),
    avgAmmonia: +avg(ammonias).toFixed(3),
    maxAmmonia: Math.max(...ammonias),
    minAmmonia: Math.min(...ammonias),
  };
}

function generateInitialHistory(): PondHistory[] {
  return Array.from({ length: 4 }, (_, i) => {
    const baseTemp = 25 + Math.random() * 3;
    const baseDO = 6 + Math.random() * 2;
    const hourlyData = generateHourlyData(baseTemp, baseDO);
    return {
      pondId: i + 1,
      date: new Date().toISOString().split('T')[0],
      hourlyData,
      dailyStats: calculateDailyStats(hourlyData),
    };
  });
}

interface AppState {
  ponds: Pond[];
  history: PondHistory[];
  selectedPondId: number;
  species: Species;
  baseFeedingAmount: number;
  isReportPanelOpen: boolean;
  selectedReportPondId: number;

  updateWaterQuality: (pondId: number, quality: Partial<Pond['waterQuality']>) => void;
  updateThreshold: (pondId: number, threshold: Partial<Thresholds>) => void;
  updateAllThresholds: (threshold: Partial<Thresholds>) => void;
  setSelectedPondId: (id: number) => void;
  setSpecies: (species: Species) => void;
  setBaseFeedingAmount: (amount: number) => void;
  checkAlarms: (pondId: number) => void;
  addFeedingRecord: (pondId: number, amount: number) => void;
  calculateFeedingAmount: (pondId: number) => number;
  toggleReportPanel: () => void;
  setSelectedReportPondId: (id: number) => void;
  updateHistoryData: (pondId: number, hour: number, data: Partial<HourlyData>) => void;
  exportCSV: () => string;
}

function calculateTemperatureCoef(temp: number, species: Species): number {
  if (species === 'tilapia') {
    const optimalMin = 20;
    const optimalMax = 30;
    if (temp >= optimalMin && temp <= optimalMax) return 1.0;
    if (temp < optimalMin) return Math.max(0.3, 1 - (optimalMin - temp) * 0.05);
    return Math.max(0.3, 1 - (temp - optimalMax) * 0.05);
  } else {
    const optimalMin = 25;
    const optimalMax = 32;
    if (temp >= optimalMin && temp <= optimalMax) return 1.0;
    if (temp < optimalMin) return Math.max(0.3, 1 - (optimalMin - temp) * 0.08);
    return Math.max(0.3, 1 - (temp - optimalMax) * 0.08);
  }
}

function calculateDOCoef(dissolvedOxygen: number): number {
  if (dissolvedOxygen >= 6) return 1.0;
  if (dissolvedOxygen >= 5) return 0.8;
  if (dissolvedOxygen >= 4) return 0.5;
  return 0;
}

function calculateSpeciesCoef(species: Species): number {
  return species === 'tilapia' ? 1.0 : 0.7;
}

export const useAppStore = create<AppState>((set, get) => ({
  ponds: generateInitialPonds(),
  history: generateInitialHistory(),
  selectedPondId: 1,
  species: 'tilapia',
  baseFeedingAmount: 100,
  isReportPanelOpen: false,
  selectedReportPondId: 1,

  updateWaterQuality: (pondId, quality) => {
    set(state => ({
      ponds: state.ponds.map(p =>
        p.id === pondId
          ? { ...p, waterQuality: { ...p.waterQuality, ...quality } }
          : p
      ),
    }));
    get().checkAlarms(pondId);
  },

  updateThreshold: (pondId, threshold) => {
    set(state => ({
      ponds: state.ponds.map(p =>
        p.id === pondId
          ? { ...p, thresholds: { ...p.thresholds, ...threshold } }
          : p
      ),
    }));
    get().checkAlarms(pondId);
  },

  updateAllThresholds: (threshold) => {
    set(state => ({
      ponds: state.ponds.map(p => ({
        ...p,
        thresholds: { ...p.thresholds, ...threshold },
      })),
    }));
    get().ponds.forEach(p => get().checkAlarms(p.id));
  },

  setSelectedPondId: (id) => set({ selectedPondId: id }),
  setSpecies: (species) => set({ species }),
  setBaseFeedingAmount: (amount) => set({ baseFeedingAmount: amount }),

  checkAlarms: (pondId) => {
    const pond = get().ponds.find(p => p.id === pondId);
    if (!pond) return;

    const { waterQuality, thresholds } = pond;
    let isAlarm = false;
    let alarmType: string | null = null;

    if (waterQuality.dissolvedOxygen < thresholds.minDO) {
      isAlarm = true;
      alarmType = '溶氧量过低';
    } else if (waterQuality.temperature > thresholds.maxTemperature) {
      isAlarm = true;
      alarmType = '水温过高';
    } else if (waterQuality.ammoniaNitrogen > thresholds.maxAmmonia) {
      isAlarm = true;
      alarmType = '氨氮过高';
    } else if (waterQuality.ph < thresholds.minPH || waterQuality.ph > thresholds.maxPH) {
      isAlarm = true;
      alarmType = 'pH值异常';
    }

    if (pond.isAlarm !== isAlarm || pond.alarmType !== alarmType) {
      set(state => ({
        ponds: state.ponds.map(p =>
          p.id === pondId ? { ...p, isAlarm, alarmType } : p
        ),
      }));
    }
  },

  addFeedingRecord: (pondId, amount) => {
    const record: FeedingRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      pondId,
      timestamp: new Date().toLocaleString('zh-CN'),
      amount,
      species: get().species,
    };

    set(state => ({
      ponds: state.ponds.map(p =>
        p.id === pondId
          ? {
              ...p,
              lastFeedingTime: record.timestamp,
              lastFeedingAmount: amount,
              feedingRecords: [record, ...p.feedingRecords].slice(0, 20),
            }
          : p
      ),
    }));
  },

  calculateFeedingAmount: (pondId) => {
    const pond = get().ponds.find(p => p.id === pondId);
    if (!pond) return 0;

    const { baseFeedingAmount, species } = get();
    const { temperature, dissolvedOxygen } = pond.waterQuality;

    const tempCoef = calculateTemperatureCoef(temperature, species);
    const doCoef = calculateDOCoef(dissolvedOxygen);
    const speciesCoef = calculateSpeciesCoef(species);

    return Math.round(baseFeedingAmount * tempCoef * doCoef * speciesCoef);
  },

  toggleReportPanel: () => set(state => ({ isReportPanelOpen: !state.isReportPanelOpen })),
  setSelectedReportPondId: (id) => set({ selectedReportPondId: id }),

  updateHistoryData: (pondId, hour, data) => {
    set(state => ({
      history: state.history.map(h => {
        if (h.pondId !== pondId) return h;
        const newHourlyData = [...h.hourlyData];
        newHourlyData[hour] = { ...newHourlyData[hour], ...data };
        return {
          ...h,
          hourlyData: newHourlyData,
          dailyStats: calculateDailyStats(newHourlyData),
        };
      }),
    }));
  },

  exportCSV: () => {
    const { history } = get();
    const header = '养殖池,日期,时间,水温(°C),溶氧量(mg/L),pH值,氨氮(mg/L)\n';
    const rows = history.flatMap(h =>
      h.hourlyData.map(d =>
        `${h.pondId}号养殖池,${h.date},${String(d.hour).padStart(2, '0')}:00,${d.temperature},${d.doValue},${d.ph},${d.ammonia}`
      ).join('\n')
    ).join('\n');
    return header + rows;
  },
}));
