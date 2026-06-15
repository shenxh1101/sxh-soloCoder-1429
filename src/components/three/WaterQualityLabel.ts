interface WaterQualityLabelProps {
  pondName: string;
  temperature: number;
  dissolvedOxygen: number;
  ph: number;
  ammonia: number;
  isAlarm: boolean;
  alarmType: string | null;
  suggestedAmount: number;
}

export function WaterQualityLabel({
  pondName,
  temperature,
  dissolvedOxygen,
  ph,
  ammonia,
  isAlarm,
  alarmType,
  suggestedAmount,
}: WaterQualityLabelProps): string {
  const alarmBorder = isAlarm ? 'border-alarm-red shadow-alarm-glow' : 'border-glass-border shadow-glow';
  const alarmBg = isAlarm ? 'bg-red-900/80' : 'bg-deep-sea/90';

  return `
    <div class="min-w-[180px] rounded-lg border ${alarmBorder} ${alarmBg} backdrop-blur-md p-3 text-white text-xs font-body transition-all duration-300 ${isAlarm ? 'animate-alarm-blink' : ''}">
      <div class="font-tech text-sm font-bold text-aqua-glow mb-2 border-b border-aqua-glow/30 pb-1 flex items-center gap-2">
        <span class="w-2 h-2 rounded-full ${isAlarm ? 'bg-alarm-red animate-pulse' : 'bg-normal-green'}"></span>
        ${pondName}
      </div>
      ${isAlarm && alarmType ? `
        <div class="bg-alarm-red/30 text-alarm-red text-center py-1 px-2 rounded mb-2 text-xs font-bold">
          ⚠ ${alarmType}
        </div>
      ` : ''}
      <div class="space-y-1.5">
        <div class="flex justify-between items-center">
          <span class="text-gray-400 flex items-center gap-1">
            🌡️ 水温
          </span>
          <span class="font-mono font-bold ${temperature > 30 ? 'text-alarm-red' : 'text-white'}">${temperature.toFixed(1)}°C</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-gray-400 flex items-center gap-1">
            💧 溶氧
          </span>
          <span class="font-mono font-bold ${dissolvedOxygen < 5 ? 'text-alarm-red' : 'text-normal-green'}">${dissolvedOxygen.toFixed(2)} mg/L</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-gray-400 flex items-center gap-1">
            ⚗️ pH
          </span>
          <span class="font-mono font-bold ${ph < 6.5 || ph > 8.5 ? 'text-alarm-red' : 'text-white'}">${ph.toFixed(2)}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-gray-400 flex items-center gap-1">
            🧪 氨氮
          </span>
          <span class="font-mono font-bold ${ammonia > 0.5 ? 'text-alarm-red' : 'text-white'}">${ammonia.toFixed(3)} mg/L</span>
        </div>
      </div>
      <div class="mt-2 pt-2 border-t border-aqua-glow/20">
        <div class="flex justify-between items-center">
          <span class="text-warning-yellow text-xs">建议投喂</span>
          <span class="font-tech font-bold text-warning-yellow">${suggestedAmount} g</span>
        </div>
      </div>
    </div>
  `;
}
