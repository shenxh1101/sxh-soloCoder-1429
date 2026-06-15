import { useAppStore } from '@/store/useAppStore';
import { SPECIES_NAMES } from '@/types';
import { Utensils, Clock, Scale, History, TrendingUp } from 'lucide-react';

export function FeedingPanel() {
  const ponds = useAppStore(state => state.ponds);
  const selectedPondId = useAppStore(state => state.selectedPondId);
  const setSelectedPondId = useAppStore(state => state.setSelectedPondId);
  const addFeedingRecord = useAppStore(state => state.addFeedingRecord);
  const calculateFeedingAmount = useAppStore(state => state.calculateFeedingAmount);
  const species = useAppStore(state => state.species);

  const selectedPond = ponds.find(p => p.id === selectedPondId);
  const suggestedAmount = calculateFeedingAmount(selectedPondId);

  const handleFeed = () => {
    if (suggestedAmount <= 0) return;
    
    addFeedingRecord(selectedPondId, suggestedAmount);
    
    const win = window as unknown as { triggerFeeding?: (id: number) => void };
    if (win.triggerFeeding) {
      win.triggerFeeding(selectedPondId);
    }
  };

  return (
    <div className="absolute right-4 top-4 bottom-4 w-72 flex flex-col gap-3 z-10">
      <div className="glass-bg border border-glass-border rounded-xl p-4 backdrop-blur-md shadow-glow">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-glass-border">
          <Utensils className="w-5 h-5 text-warning-yellow" />
          <h2 className="font-tech text-lg font-bold text-white">手动投喂</h2>
        </div>

        <div className="mb-4">
          <label className="text-xs text-gray-400 mb-2 block">选择养殖池</label>
          <div className="grid grid-cols-2 gap-2">
            {ponds.map(pond => (
              <button
                key={pond.id}
                onClick={() => setSelectedPondId(pond.id)}
                className={`py-3 px-3 rounded-lg text-sm font-medium transition-all ${
                  selectedPondId === pond.id
                    ? 'bg-aqua-glow text-deep-sea shadow-glow'
                    : 'bg-deep-sea-light text-gray-300 hover:bg-aqua-glow/20 hover:text-aqua-glow'
                } ${pond.isAlarm ? 'ring-2 ring-alarm-red' : ''}`}
              >
                <div className="font-bold">{pond.name}</div>
                {pond.isAlarm && (
                  <div className="text-[10px] text-alarm-red">⚠ 报警中</div>
                )}
              </button>
            ))}
          </div>
        </div>

        {selectedPond && (
          <div className="space-y-3 mb-4">
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-deep-sea-light rounded-lg p-3">
                <div className="flex items-center gap-2 text-gray-400 text-xs mb-1">
                  <Clock className="w-3 h-3" />
                  上次投喂
                </div>
                <div className="text-xs text-white truncate">
                  {selectedPond.lastFeedingTime ? selectedPond.lastFeedingTime.split(' ')[1] : '暂无'}
                </div>
                {selectedPond.lastFeedingAmount > 0 && (
                  <div className="text-xs text-aqua-glow mt-0.5">
                    {selectedPond.lastFeedingAmount}g
                  </div>
                )}
              </div>

              <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-3">
                <div className="flex items-center gap-2 text-purple-400 text-xs mb-1">
                  <TrendingUp className="w-3 h-3" />
                  今日累计
                </div>
                <div className="text-xl font-bold text-purple-400">
                  {selectedPond.todayFeedingTotal}g
                </div>
                <div className="text-xs text-gray-400 mt-0.5">
                  {selectedPond.todayFeedingCount} 次
                </div>
              </div>
            </div>

            <div className="bg-warning-yellow/10 border border-warning-yellow/30 rounded-lg p-3">
              <div className="flex items-center gap-2 text-warning-yellow text-xs mb-2">
                <Scale className="w-3 h-3" />
                建议投喂量
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-tech text-3xl font-bold text-warning-yellow">
                  {suggestedAmount}
                </span>
                <span className="text-sm text-gray-400">克</span>
                <span className="text-xs text-gray-500 ml-auto">{SPECIES_NAMES[species]}</span>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={handleFeed}
          disabled={suggestedAmount <= 0}
          className={`w-full py-4 rounded-lg font-bold text-lg transition-all ${
            suggestedAmount > 0
              ? 'bg-gradient-to-r from-warning-yellow to-orange-500 text-deep-sea hover:shadow-lg hover:shadow-warning-yellow/30 active:scale-95 animate-pulse-glow'
              : 'bg-gray-600 text-gray-400 cursor-not-allowed'
          }`}
        >
          🐟 立即投喂
        </button>
      </div>

      <div className="flex-1 glass-bg border border-glass-border rounded-xl p-4 backdrop-blur-md shadow-glow overflow-hidden flex flex-col">
        <div className="flex items-center gap-2 mb-3 pb-3 border-b border-glass-border">
          <History className="w-5 h-5 text-aqua-glow" />
          <h2 className="font-tech text-base font-bold text-white">投喂记录</h2>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {selectedPond && selectedPond.feedingRecords.length > 0 ? (
            selectedPond.feedingRecords.map(record => (
              <div
                key={record.id}
                className="bg-deep-sea-light rounded-lg p-3 text-sm"
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="text-aqua-glow font-medium">{record.amount}g</span>
                  <span className="text-xs text-gray-500">{record.species}</span>
                </div>
                <div className="text-xs text-gray-400">
                  {record.timestamp}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center text-gray-500 text-sm py-8">
              暂无投喂记录
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
