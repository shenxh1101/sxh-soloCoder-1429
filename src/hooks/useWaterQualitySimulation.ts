import { useEffect, useRef } from 'react';
import { useAppStore } from '@/store/useAppStore';

interface DriftState {
  tempDrift: number;
  doDrift: number;
  phDrift: number;
  ammoniaDrift: number;
  tempTarget: number;
  doTarget: number;
  phTarget: number;
  ammoniaTarget: number;
  stepsToTarget: number;
}

function createDriftState(): DriftState {
  return {
    tempDrift: 0,
    doDrift: 0,
    phDrift: 0,
    ammoniaDrift: 0,
    tempTarget: 0,
    doTarget: 0,
    phTarget: 0,
    ammoniaTarget: 0,
    stepsToTarget: 0,
  };
}

export function useWaterQualitySimulation() {
  const updateWaterQuality = useAppStore(state => state.updateWaterQuality);
  const updateHistoryData = useAppStore(state => state.updateHistoryData);
  const ponds = useAppStore(state => state.ponds);
  const driftStatesRef = useRef<DriftState[]>([]);

  useEffect(() => {
    driftStatesRef.current = ponds.map(() => createDriftState());
  }, [ponds.length]);

  useEffect(() => {
    let lastHistoryUpdate = 0;

    const interval = setInterval(() => {
      ponds.forEach((pond, index) => {
        const drift = driftStatesRef.current[index];
        if (!drift) return;

        if (drift.stepsToTarget <= 0) {
          drift.tempTarget = (Math.random() - 0.5) * 2;
          drift.doTarget = (Math.random() - 0.5) * 1;
          drift.phTarget = (Math.random() - 0.5) * 0.2;
          drift.ammoniaTarget = (Math.random() - 0.5) * 0.05;
          drift.stepsToTarget = 20 + Math.floor(Math.random() * 40);
        }

        const stepFactor = 1 / drift.stepsToTarget;

        drift.tempDrift += (drift.tempTarget - drift.tempDrift) * stepFactor;
        drift.doDrift += (drift.doTarget - drift.doDrift) * stepFactor;
        drift.phDrift += (drift.phTarget - drift.phDrift) * stepFactor;
        drift.ammoniaDrift += (drift.ammoniaTarget - drift.ammoniaDrift) * stepFactor;

        drift.stepsToTarget--;

        const baseTemp = 26;
        const baseDO = 6.5;
        const basePH = 7.2;
        const baseAmmonia = 0.25;

        const noiseFactor = 0.02;
        const tempNoise = (Math.random() - 0.5) * noiseFactor * 10;
        const doNoise = (Math.random() - 0.5) * noiseFactor * 5;
        const phNoise = (Math.random() - 0.5) * noiseFactor;
        const ammoniaNoise = (Math.random() - 0.5) * noiseFactor * 2;

        const newTemp = Math.max(18, Math.min(35, baseTemp + drift.tempDrift * 3 + tempNoise));
        const newDO = Math.max(3, Math.min(10, baseDO + drift.doDrift * 2 + doNoise));
        const newPH = Math.max(6, Math.min(9, basePH + drift.phDrift + phNoise));
        const newAmmonia = Math.max(0.05, Math.min(1.0, baseAmmonia + drift.ammoniaDrift * 0.5 + ammoniaNoise));

        updateWaterQuality(pond.id, {
          temperature: +newTemp.toFixed(1),
          dissolvedOxygen: +newDO.toFixed(2),
          ph: +newPH.toFixed(2),
          ammoniaNitrogen: +newAmmonia.toFixed(3),
        });
      });

      lastHistoryUpdate++;
      if (lastHistoryUpdate >= 30) {
        lastHistoryUpdate = 0;
        const currentHour = new Date().getHours();
        ponds.forEach(pond => {
          updateHistoryData(pond.id, currentHour, {
            temperature: pond.waterQuality.temperature,
            doValue: pond.waterQuality.dissolvedOxygen,
            ph: pond.waterQuality.ph,
            ammonia: pond.waterQuality.ammoniaNitrogen,
          });
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [ponds, updateWaterQuality, updateHistoryData]);
}
