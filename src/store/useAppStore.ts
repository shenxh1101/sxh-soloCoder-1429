import { create } from 'zustand';
import {
  Pond,
  Thresholds,
  Species,
  FeedingRecord,
  PondHistory,
  HourlyData,
  DailyStats,
  AlarmEvent,
  MinuteData,
  TimeRange,
  PersistedState,
  STORAGE_KEY,
  SPECIES_NAMES,
} from '@/types';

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

function getDateStr(d: Date = new Date()): string {
  return d.toISOString().split('T')[0];
}

function getTodayStr(): string {
  return getDateStr();
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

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
    currentAlarmId: null,
    lastFeedingTime: null,
    lastFeedingAmount: 0,
    todayFeedingTotal: 0,
    todayFeedingCount: 0,
    feedingRecords: [],
  }));
}

function generateMinuteData(): MinuteData {
  const now = new Date();
  return {
    timestamp: now.getTime(),
    date: getDateStr(now),
    hour: now.getHours(),
    minute: now.getMinutes(),
    temperature: 26 + (Math.random() - 0.5) * 2,
    doValue: 6.5 + (Math.random() - 0.5) * 1,
    ph: 7.2 + (Math.random() - 0.5) * 0.2,
    ammonia: 0.25 + (Math.random() - 0.5) * 0.1,
  };
}

function generateHourlyData(baseTemp: number, baseDO: number, date: string): HourlyData[] {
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

function calculateDailyStatsFromMinute(minuteData: MinuteData[], feedingRecords: FeedingRecord[]): DailyStats {
  const today = getTodayStr();
  const todaysFeedings = feedingRecords.filter(f => f.date === today);

  if (minuteData.length === 0) {
    return {
      avgTemp: 0,
      maxTemp: 0,
      minTemp: 0,
      avgDO: 0,
      maxDO: 0,
      minDO: 0,
      avgPH: 0,
      maxPH: 0,
      minPH: 0,
      avgAmmonia: 0,
      maxAmmonia: 0,
      minAmmonia: 0,
      totalFeedingAmount: todaysFeedings.reduce((sum, f) => sum + f.amount, 0),
      feedingCount: todaysFeedings.length,
    };
  }

  const temps = minuteData.map(d => d.temperature);
  const dos = minuteData.map(d => d.doValue);
  const phs = minuteData.map(d => d.ph);
  const ammonias = minuteData.map(d => d.ammonia);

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
    totalFeedingAmount: todaysFeedings.reduce((sum, f) => sum + f.amount, 0),
    feedingCount: todaysFeedings.length,
  };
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
    totalFeedingAmount: 0,
    feedingCount: 0,
  };
}

function generateInitialHistory(): PondHistory[] {
  const histories: PondHistory[] = [];
  const today = getTodayStr();

  for (let dayOffset = 6; dayOffset >= 0; dayOffset--) {
    const date = new Date();
    date.setDate(date.getDate() - dayOffset);
    const dateStr = getDateStr(date);

    for (let pondId = 1; pondId <= 4; pondId++) {
      const baseTemp = 25 + Math.random() * 3;
      const baseDO = 6 + Math.random() * 2;
      const hourlyData = generateHourlyData(baseTemp, baseDO, dateStr);
      const dailyStats = calculateDailyStats(hourlyData);

      histories.push({
        pondId,
        date: dateStr,
        minuteData: [],
        hourlyData,
        dailyStats,
      });
    }
  }

  return histories;
}

function loadFromStorage(): PersistedState | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data = JSON.parse(stored) as PersistedState;
      const now = Date.now();
      const oneHour = 60 * 60 * 1000;
      if (now - data.lastUpdateAt < oneHour) {
        console.log('[Storage loaded from localStorage');
        return data;
      }
    }
  } catch (e) {
    console.error('Failed to load state from localStorage:', e);
  }
  return null;
}

function saveToStorage(state: Omit<PersistedState, 'lastUpdateAt'>) {
  try {
    const persisted: PersistedState = {
      ...state,
      lastUpdateAt: Date.now(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
  } catch (e) {
    console.error('Failed to save state to localStorage:', e);
  }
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

function getInitialState() {
  const stored = loadFromStorage();
  if (stored) {
    const today = getTodayStr();

    const migratedPonds = stored.ponds.map(pond => {
      const todaysFeedings = pond.feedingRecords.filter(f => f.date === today);
      return {
        ...pond,
        todayFeedingTotal: todaysFeedings.reduce((sum, f) => sum + f.amount, 0),
        todayFeedingCount: todaysFeedings.length,
      };
    });

    return {
      ponds: migratedPonds,
    alarms: stored.alarms || [],
    history: stored.history || generateInitialHistory(),
    species: stored.species || 'tilapia',
    baseFeedingAmount: stored.baseFeedingAmount || 100,
  };
  }

  return {
    ponds: generateInitialPonds(),
    alarms: [],
    history: generateInitialHistory(),
    species: 'tilapia' as Species,
    baseFeedingAmount: 100,
  };
}

interface AppState {
  ponds: Pond[];
  alarms: AlarmEvent[];
  history: PondHistory[];
  selectedPondId: number;
  species: Species;
  baseFeedingAmount: number;
  isReportPanelOpen: boolean;
  selectedReportPondId: number;
  timeRange: TimeRange;
  isAlarmCenterOpen: boolean;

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
  setTimeRange: (range: TimeRange) => void;
  toggleAlarmCenter: () => void;
  acknowledgeAlarm: (alarmId: string) => void;
  getChartData: (pondId: number) => { labels: string[]; tempData: number[]; doData: number[]; feedingPoints: { x: string; y: number }[]; };
  addMinuteData: (pondId: number, data: Omit<MinuteData, 'timestamp' | 'date' | 'hour' | 'minute'>) => void;
  exportCSV: () => string;
  persist: () => void;
}

export const useAppStore = create<AppState>((set, get) => {
  const initial = getInitialState();

  return {
    ponds: initial.ponds,
    alarms: initial.alarms,
    history: initial.history,
    selectedPondId: 1,
    species: initial.species,
    baseFeedingAmount: initial.baseFeedingAmount,
    isReportPanelOpen: false,
    selectedReportPondId: 1,
    timeRange: '24h',
    isAlarmCenterOpen: false,

    updateWaterQuality: (pondId, quality) => {
      set(state => ({
        ponds: state.ponds.map(p =>
          p.id === pondId
            ? { ...p, waterQuality: { ...p.waterQuality, ...quality } }
            : p
        ),
      }));
      get().checkAlarms(pondId);
      get().persist();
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
      get().persist();
    },

    updateAllThresholds: (threshold) => {
      set(state => ({
        ponds: state.ponds.map(p => ({
          ...p,
        thresholds: { ...p.thresholds, ...threshold },
      })),
      }));
      get().ponds.forEach(p => get().checkAlarms(p.id));
      get().persist();
    },

    setSelectedPondId: (id) => set({ selectedPondId: id }),
    setSpecies: (species) => { set({ species }); get().persist(); },
    setBaseFeedingAmount: (amount) => { set({ baseFeedingAmount: amount }); get().persist(); },
    setTimeRange: (timeRange) => set({ timeRange }),
    toggleReportPanel: () => set(state => ({ isReportPanelOpen: !state.isReportPanelOpen })),
    setSelectedReportPondId: (id) => set({ selectedReportPondId: id }),
    toggleAlarmCenter: () => set(state => ({ isAlarmCenterOpen: !state.isAlarmCenterOpen })),

    checkAlarms: (pondId) => {
      const pond = get().ponds.find(p => p.id === pondId);
      if (!pond) return;

      const { waterQuality, thresholds } = pond;
      let isAlarm = false;
      let alarmType: string | null = null;
      let currentValue = 0;
      let thresholdValue = 0;
      let isMinThreshold = false;

      if (waterQuality.dissolvedOxygen < thresholds.minDO) {
        isAlarm = true;
        alarmType = '溶氧量过低';
        currentValue = waterQuality.dissolvedOxygen;
        thresholdValue = thresholds.minDO;
        isMinThreshold = true;
      } else if (waterQuality.temperature > thresholds.maxTemperature) {
        isAlarm = true;
        alarmType = '水温过高';
        currentValue = waterQuality.temperature;
        thresholdValue = thresholds.maxTemperature;
      } else if (waterQuality.ammoniaNitrogen > thresholds.maxAmmonia) {
        isAlarm = true;
        alarmType = '氨氮过高';
        currentValue = waterQuality.ammoniaNitrogen;
        thresholdValue = thresholds.maxAmmonia;
      } else if (waterQuality.ph < thresholds.minPH) {
        isAlarm = true;
        alarmType = 'pH值过低';
        currentValue = waterQuality.ph;
        thresholdValue = thresholds.minPH;
        isMinThreshold = true;
      } else if (waterQuality.ph > thresholds.maxPH) {
        isAlarm = true;
        alarmType = 'pH值过高';
        currentValue = waterQuality.ph;
        thresholdValue = thresholds.maxPH;
      }

      const now = Date.now();
      const nowStr = new Date().toLocaleString('zh-CN');

      set(state => {
        let newAlarms = [...state.alarms];
        let newPonds = state.ponds;
        let newCurrentAlarmId = pond.currentAlarmId;

        if (isAlarm && !pond.isAlarm) {
          const newAlarm: AlarmEvent = {
            id: generateId(),
            pondId: pond.id,
            pondName: pond.name,
            alarmType: alarmType!,
            startTime: nowStr,
            startTimeMs: now,
            endTime: null,
            endTimeMs: null,
            status: 'active',
            maxValue: currentValue,
            minValue: isMinThreshold ? currentValue : null,
            threshold: thresholdValue,
            acknowledgedBy: null,
            acknowledgedAt: null,
          };
          newAlarms = [newAlarm, ...newAlarms];
          newCurrentAlarmId = newAlarm.id;
        } else if (!isAlarm && pond.isAlarm && pond.currentAlarmId) {
          newAlarms = newAlarms.map(a =>
            a.id === pond.currentAlarmId
              ? {
                  ...a,
                  endTime: nowStr,
                  endTimeMs: now,
                  status: 'resolved',
                }
              : a
          );
          newCurrentAlarmId = null;
        } else if (isAlarm && pond.isAlarm && pond.currentAlarmId) {
          newAlarms = newAlarms.map(a => {
            if (a.id === pond.currentAlarmId) {
              return {
                ...a,
                maxValue: isMinThreshold ? Math.min(a.maxValue, currentValue) : Math.max(a.maxValue, currentValue),
                minValue: isMinThreshold ? (a.minValue ? Math.min(a.minValue, currentValue) : currentValue) : a.minValue,
              };
            }
            return a;
          });
        }

        newPonds = newPonds.map(p =>
          p.id === pondId
            ? { ...p, isAlarm, alarmType, currentAlarmId: newCurrentAlarmId }
            : p
        );

        return { alarms: newAlarms, ponds: newPonds };
      });
    },

    addFeedingRecord: (pondId, amount) => {
      const now = new Date();
      const record: FeedingRecord = {
        id: generateId(),
        pondId,
        timestamp: now.toLocaleString('zh-CN'),
        timestampMs: now.getTime(),
        hour: now.getHours(),
        date: getDateStr(now),
        amount,
        species: SPECIES_NAMES[get().species],
      };

      const today = getTodayStr();

      set(state => ({
        ponds: state.ponds.map(p =>
          p.id === pondId
            ? {
                ...p,
                lastFeedingTime: record.timestamp,
                lastFeedingAmount: amount,
                todayFeedingTotal: record.date === today ? p.todayFeedingTotal + amount : p.todayFeedingTotal,
                todayFeedingCount: record.date === today ? p.todayFeedingCount + 1 : p.todayFeedingCount,
                feedingRecords: [record, ...p.feedingRecords].slice(0, 50),
              }
            : p
        ),
      }));

      get().persist();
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

    acknowledgeAlarm: (alarmId) => {
      const nowStr = new Date().toLocaleString('zh-CN');
      set(state => ({
        alarms: state.alarms.map(a =>
          a.id === alarmId
            ? {
                ...a,
                status: 'acknowledged',
                acknowledgedBy: '管理员',
                acknowledgedAt: nowStr,
              }
            : a
        ),
      }));
      get().persist();
    },

    addMinuteData: (pondId, data) => {
      const now = new Date();
      const dateStr = getDateStr(now);
      const minuteData: MinuteData = {
        timestamp: now.getTime(),
        date: dateStr,
        hour: now.getHours(),
        minute: now.getMinutes(),
        ...data,
      };

      set(state => {
        let todaysHistory = state.history.find(h => h.pondId === pondId && h.date === dateStr);
        
        if (!todaysHistory) {
          const newHistoryEntry: PondHistory = {
            pondId,
            date: dateStr,
            minuteData: [minuteData],
            hourlyData: Array.from({ length: 24 }, (_, h) => ({
              hour: h,
              temperature: 25,
              doValue: 6.5,
              ph: 7.2,
              ammonia: 0.25,
            })),
            dailyStats: calculateDailyStatsFromMinute([minuteData], []),
          };
          return {
            history: [...state.history, newHistoryEntry],
          };
        }

        const newMinuteData = [...todaysHistory.minuteData, minuteData].slice(-1440);
        const hourlyData = [...todaysHistory.hourlyData];
        const hourIndex = now.getHours();
        const hourData = newMinuteData.filter(d => d.hour === hourIndex);
        
        if (hourData.length > 0) {
          const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;
          hourlyData[hourIndex] = {
            hour: hourIndex,
            temperature: +avg(hourData.map(d => d.temperature)).toFixed(1),
            doValue: +avg(hourData.map(d => d.doValue)).toFixed(2),
            ph: +avg(hourData.map(d => d.ph)).toFixed(2),
            ammonia: +avg(hourData.map(d => d.ammonia)).toFixed(3),
          };
        }

        const pond = state.ponds.find(p => p.id === pondId);
        const dailyStats = calculateDailyStatsFromMinute(newMinuteData, pond?.feedingRecords || []);

        const newHistory = state.history.map(h =>
          h.pondId === pondId && h.date === dateStr
            ? { ...h, minuteData: newMinuteData, hourlyData, dailyStats }
            : h
        );

        const todayPonds = state.ponds.map(p => {
          if (p.id !== pondId) return p;
          const todaysFeedings = p.feedingRecords.filter(f => f.date === dateStr);
          return {
            ...p,
            todayFeedingTotal: todaysFeedings.reduce((sum, f) => sum + f.amount, 0),
            todayFeedingCount: todaysFeedings.length,
          };
        });

        return { history: newHistory, ponds: todayPonds };
      });

      if (Math.random() < 0.1) {
        get().persist();
      }
    },

    getChartData: (pondId) => {
      const { history, ponds, timeRange } = get();
      const pond = ponds.find(p => p.id === pondId);
      const today = getTodayStr();

      let dataPoints: { time: string; temp: number; do: number }[] = [];
      let feedingPoints: { x: string; y: number }[] = [];

      if (timeRange === '24h') {
        const todayHistory = history.find(h => h.pondId === pondId && h.date === today);
        if (todayHistory && todayHistory.minuteData.length > 0) {
          todayHistory.minuteData.forEach(d => {
            const timeStr = `${String(d.hour).padStart(2, '0')}:${String(d.minute).padStart(2, '0')}`;
            dataPoints.push({ time: timeStr, temp: d.temperature, do: d.doValue });
          });
        } else {
          const fallback = todayHistory || history.find(h => h.pondId === pondId && h.date === today);
          if (fallback) {
            fallback.hourlyData.forEach(d => {
              const timeStr = `${String(d.hour).padStart(2, '0')}:00`;
              dataPoints.push({ time: timeStr, temp: d.temperature, do: d.doValue });
            });
          }
        }

        if (pond) {
          pond.feedingRecords
            .filter(f => f.date === today)
            .forEach(f => {
              const minutes = Math.floor((f.timestampMs % 3600000) / 60000);
              const timeStr = `${String(f.hour).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
              const point = dataPoints.find(d => d.time >= timeStr);
              const yVal = point ? point.do : pond.waterQuality.dissolvedOxygen;
              feedingPoints.push({ x: timeStr, y: yVal });
            });
        }
      } else {
        const sevenDays = history
          .filter(h => h.pondId === pondId)
          .sort((a, b) => a.date.localeCompare(b.date));

        sevenDays.forEach(day => {
          day.hourlyData.forEach(h => {
            const timeStr = `${day.date.slice(5)} ${String(h.hour).padStart(2, '0')}:00`;
            dataPoints.push({ time: timeStr, temp: h.temperature, do: h.doValue });
          });
        });

        if (pond) {
          const sevenDaysAgo = new Date();
          sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
          pond.feedingRecords
            .filter(f => new Date(f.date) >= sevenDaysAgo)
            .forEach(f => {
              const timeStr = `${f.date.slice(5)} ${String(f.hour).padStart(2, '0')}:00`;
              feedingPoints.push({ x: timeStr, y: 6 });
            });
        }
      }

      const step = Math.max(1, Math.floor(dataPoints.length / 100));
      const sampledData = dataPoints.filter((_, i) => i % step === 0);

      return {
        labels: sampledData.map(d => d.time),
        tempData: sampledData.map(d => d.temp),
        doData: sampledData.map(d => d.do),
        feedingPoints,
      };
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

    persist: () => {
      const { ponds, alarms, history, species, baseFeedingAmount } = get();
      saveToStorage({ ponds, alarms, history, species, baseFeedingAmount });
    },
  };
});
