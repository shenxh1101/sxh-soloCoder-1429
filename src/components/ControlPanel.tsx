import { useAppStore } from '@/store/useAppStore';
import { SPECIES_NAMES, Species } from '@/types';
import { Settings, Thermometer, Droplets, Beaker, Fish } from 'lucide-react';

interface ThresholdSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (value: number) => void;
  icon: React.ReactNode;
}

function ThresholdSlider({ label, value, min, max, step, unit, onChange, icon }: ThresholdSliderProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 text-gray-300">
          {icon}
          <span>{label}</span>
        </div>
        <span className="font-mono font-bold text-aqua-glow">
          {value.toFixed(step < 1 ? (step < 0.1 ? 3 : 2) : 0)} {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 bg-deep-sea-light rounded-lg appearance-none cursor-pointer accent-aqua-glow"
      />
      <div className="flex justify-between text-xs text-gray-500">
        <span>{min} {unit}</span>
        <span>{max} {unit}</span>
      </div>
    </div>
  );
}

export function ControlPanel() {
  const selectedPondId = useAppStore(state => state.selectedPondId);
  const ponds = useAppStore(state => state.ponds);
  const updateThreshold = useAppStore(state => state.updateThreshold);
  const updateAllThresholds = useAppStore(state => state.updateAllThresholds);
  const species = useAppStore(state => state.species);
  const setSpecies = useAppStore(state => state.setSpecies);
  const baseFeedingAmount = useAppStore(state => state.baseFeedingAmount);
  const setBaseFeedingAmount = useAppStore(state => state.setBaseFeedingAmount);
  const calculateFeedingAmount = useAppStore(state => state.calculateFeedingAmount);

  const selectedPond = ponds.find(p => p.id === selectedPondId);
  const suggestedAmount = calculateFeedingAmount(selectedPondId);

  if (!selectedPond) return null;

  const handleThresholdChange = (key: keyof typeof selectedPond.thresholds, value: number) => {
    updateThreshold(selectedPondId, { [key]: value });
  };

  const handleApplyToAll = () => {
    updateAllThresholds(selectedPond.thresholds);
  };

  return (
    <div className="absolute left-4 top-4 bottom-4 w-72 flex flex-col gap-3 z-10">
      <div className="glass-bg border border-glass-border rounded-xl p-4 backdrop-blur-md shadow-glow">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-glass-border">
          <Settings className="w-5 h-5 text-aqua-glow" />
          <h2 className="font-tech text-lg font-bold text-white">阈值设置</h2>
        </div>

        <div className="mb-4">
          <label className="text-xs text-gray-400 mb-2 block">选择养殖池</label>
          <div className="grid grid-cols-4 gap-2">
            {ponds.map(pond => (
              <button
                key={pond.id}
                onClick={() => useAppStore.getState().setSelectedPondId(pond.id)}
                className={`py-2 px-2 rounded-lg text-xs font-bold transition-all ${
                  selectedPondId === pond.id
                    ? 'bg-aqua-glow text-deep-sea shadow-glow'
                    : 'bg-deep-sea-light text-gray-300 hover:bg-aqua-glow/20 hover:text-aqua-glow'
                } ${pond.isAlarm ? 'ring-2 ring-alarm-red' : ''}`}
              >
                {pond.id}#
                {pond.isAlarm && <span className="block text-[10px]">报警</span>}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <ThresholdSlider
            label="最低溶氧量"
            value={selectedPond.thresholds.minDO}
            min={2}
            max={8}
            step={0.1}
            unit="mg/L"
            onChange={(v) => handleThresholdChange('minDO', v)}
            icon={<Droplets className="w-4 h-4" />}
          />

          <ThresholdSlider
            label="最高水温"
            value={selectedPond.thresholds.maxTemperature}
            min={20}
            max={35}
            step={0.5}
            unit="°C"
            onChange={(v) => handleThresholdChange('maxTemperature', v)}
            icon={<Thermometer className="w-4 h-4" />}
          />

          <ThresholdSlider
            label="最高氨氮"
            value={selectedPond.thresholds.maxAmmonia}
            min={0.1}
            max={1.0}
            step={0.05}
            unit="mg/L"
            onChange={(v) => handleThresholdChange('maxAmmonia', v)}
            icon={<Beaker className="w-4 h-4" />}
          />

          <div className="grid grid-cols-2 gap-3">
            <ThresholdSlider
              label="最低pH"
              value={selectedPond.thresholds.minPH}
              min={5.5}
              max={7.5}
              step={0.1}
              unit=""
              onChange={(v) => handleThresholdChange('minPH', v)}
              icon={<span className="text-xs font-bold">pH</span>}
            />
            <ThresholdSlider
              label="最高pH"
              value={selectedPond.thresholds.maxPH}
              min={7.5}
              max={9.5}
              step={0.1}
              unit=""
              onChange={(v) => handleThresholdChange('maxPH', v)}
              icon={<span className="text-xs font-bold">pH</span>}
            />
          </div>
        </div>

        <button
          onClick={handleApplyToAll}
          className="w-full mt-4 py-2 px-4 bg-deep-sea-light hover:bg-aqua-glow/20 text-aqua-glow rounded-lg text-sm transition-all border border-glass-border hover:border-aqua-glow/50"
        >
          应用到所有养殖池
        </button>
      </div>

      <div className="glass-bg border border-glass-border rounded-xl p-4 backdrop-blur-md shadow-glow">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-glass-border">
          <Fish className="w-5 h-5 text-aqua-glow" />
          <h2 className="font-tech text-lg font-bold text-white">投喂设置</h2>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs text-gray-400 mb-2 block">养殖品种</label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(SPECIES_NAMES) as Species[]).map((sp) => (
                <button
                  key={sp}
                  onClick={() => setSpecies(sp)}
                  className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                    species === sp
                      ? 'bg-warning-yellow text-deep-sea shadow-lg'
                      : 'bg-deep-sea-light text-gray-300 hover:bg-warning-yellow/20 hover:text-warning-yellow'
                  }`}
                >
                  {SPECIES_NAMES[sp]}
                </button>
              ))}
            </div>
          </div>

          <ThresholdSlider
            label="基础投喂量"
            value={baseFeedingAmount}
            min={50}
            max={300}
            step={10}
            unit="g"
            onChange={setBaseFeedingAmount}
            icon={<span className="text-sm">🍽️</span>}
          />

          <div className="bg-deep-sea-light rounded-lg p-3 border border-warning-yellow/30">
            <div className="text-xs text-gray-400 mb-1">当前池建议投喂量</div>
            <div className="flex items-baseline gap-2">
              <span className="font-tech text-3xl font-bold text-warning-yellow">
                {suggestedAmount}
              </span>
              <span className="text-sm text-gray-400">克 / 次</span>
            </div>
            {suggestedAmount === 0 && (
              <div className="text-xs text-alarm-red mt-1">溶氧量过低，不建议投喂</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
