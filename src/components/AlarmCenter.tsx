import { X, AlertTriangle, CheckCircle, Clock, ChevronRight } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { AlarmEvent } from '@/types';

const STATUS_CONFIG = {
  active: {
    label: '进行中',
    color: 'text-red-400',
    bgColor: 'bg-red-500/20',
    borderColor: 'border-red-500/50',
    icon: AlertTriangle,
  },
  acknowledged: {
    label: '已确认',
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-500/20',
    borderColor: 'border-yellow-500/50',
    icon: Clock,
  },
  resolved: {
    label: '已恢复',
    color: 'text-green-400',
    bgColor: 'bg-green-500/20',
    borderColor: 'border-green-500/50',
    icon: CheckCircle,
  },
};

function AlarmItem({ alarm }: { alarm: AlarmEvent }) {
  const acknowledgeAlarm = useAppStore(state => state.acknowledgeAlarm);
  const config = STATUS_CONFIG[alarm.status];
  const StatusIcon = config.icon;

  const duration = alarm.endTimeMs
    ? Math.round((alarm.endTimeMs - alarm.startTimeMs) / 1000 / 60)
    : Math.round((Date.now() - alarm.startTimeMs) / 1000 / 60);

  const durationStr = duration < 60 ? `${duration}分钟` : `${Math.floor(duration / 60)}小时${duration % 60}分钟`;

  return (
    <div
      className={`p-4 rounded-lg border ${config.borderColor} ${config.bgColor} backdrop-blur-sm transition-all hover:scale-[1.02]`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <StatusIcon className={`w-4 h-4 ${config.color} flex-shrink-0`} />
            <span className={`text-sm font-semibold ${config.color}`}>{alarm.pondName}</span>
            <span className={`px-2 py-0.5 rounded-full text-xs ${config.bgColor} ${config.color} border ${config.borderColor}`}>
              {config.label}
            </span>
          </div>

          <h4 className="text-white font-medium mb-2">{alarm.alarmType}</h4>

          <div className="grid grid-cols-2 gap-2 text-xs text-gray-400">
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>开始: {alarm.startTime}</span>
            </div>
            {alarm.endTime && (
              <div className="flex items-center gap-1">
                <CheckCircle className="w-3 h-3 text-green-400" />
                <span>恢复: {alarm.endTime}</span>
              </div>
            )}
            <div>
              <span className="text-gray-500">持续: </span>
              <span className="text-cyan-400">{durationStr}</span>
            </div>
            <div>
              <span className="text-gray-500">阈值: </span>
              <span className="text-orange-400">{alarm.threshold}</span>
            </div>
            <div>
              <span className="text-gray-500">峰值: </span>
              <span className="text-red-400 font-medium">
                {alarm.minValue !== null ? alarm.minValue : alarm.maxValue}
              </span>
            </div>
            {alarm.acknowledgedAt && (
              <div>
                <span className="text-gray-500">确认: </span>
                <span className="text-purple-400">{alarm.acknowledgedBy}</span>
              </div>
            )}
          </div>
        </div>

        {alarm.status === 'active' && (
          <button
            onClick={() => acknowledgeAlarm(alarm.id)}
            className="flex-shrink-0 px-3 py-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/50 rounded-lg text-cyan-400 text-xs font-medium transition-all hover:scale-105"
          >
            确认
          </button>
        )}
      </div>
    </div>
  );
}

export default function AlarmCenter() {
  const isAlarmCenterOpen = useAppStore(state => state.isAlarmCenterOpen);
  const toggleAlarmCenter = useAppStore(state => state.toggleAlarmCenter);
  const alarms = useAppStore(state => state.alarms);
  const ponds = useAppStore(state => state.ponds);

  const activeCount = ponds.filter(p => p.isAlarm).length;
  const activeAlarms = alarms.filter(a => a.status === 'active');
  const acknowledgedAlarms = alarms.filter(a => a.status === 'acknowledged');
  const resolvedAlarms = alarms.filter(a => a.status === 'resolved');

  if (!isAlarmCenterOpen) {
    return (
      <button
        onClick={toggleAlarmCenter}
        className="fixed top-24 right-4 z-50 flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-red-600/80 to-orange-600/80 hover:from-red-600 hover:to-orange-600 backdrop-blur-md rounded-lg border border-red-500/50 text-white font-medium shadow-lg shadow-red-500/20 transition-all hover:scale-105"
      >
        <div className="relative">
          <AlertTriangle className="w-5 h-5" />
          {activeCount > 0 && (
            <span className="absolute -top-2 -right-2 w-5 h-5 bg-white text-red-600 rounded-full text-xs font-bold flex items-center justify-center animate-pulse">
              {activeCount}
            </span>
          )}
        </div>
        <span>报警中心</span>
        <ChevronRight className="w-4 h-4" />
      </button>
    );
  }

  return (
    <div className="fixed top-0 right-0 h-full w-96 z-50 bg-slate-900/95 backdrop-blur-xl border-l border-cyan-500/30 shadow-2xl flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-cyan-500/30 bg-gradient-to-r from-red-900/30 to-transparent">
        <div className="flex items-center gap-3">
          <div className="relative">
            <AlertTriangle className="w-6 h-6 text-red-400" />
            {activeCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full text-xs font-bold flex items-center justify-center animate-pulse">
                {activeCount}
              </span>
            )}
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">报警中心</h2>
            <p className="text-xs text-gray-400">共 {alarms.length} 条记录</p>
          </div>
        </div>
        <button
          onClick={toggleAlarmCenter}
          className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
        >
          <X className="w-5 h-5 text-gray-400" />
        </button>
      </div>

      <div className="flex gap-2 p-3 border-b border-white/10">
        <div className="flex-1 text-center py-1.5 bg-red-500/20 border border-red-500/50 rounded-lg">
          <div className="text-lg font-bold text-red-400">{activeAlarms.length}</div>
          <div className="text-xs text-gray-400">进行中</div>
        </div>
        <div className="flex-1 text-center py-1.5 bg-yellow-500/20 border border-yellow-500/50 rounded-lg">
          <div className="text-lg font-bold text-yellow-400">{acknowledgedAlarms.length}</div>
          <div className="text-xs text-gray-400">已确认</div>
        </div>
        <div className="flex-1 text-center py-1.5 bg-green-500/20 border border-green-500/50 rounded-lg">
          <div className="text-lg font-bold text-green-400">{resolvedAlarms.length}</div>
          <div className="text-xs text-gray-400">已恢复</div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3 scrollbar-thin">
        {alarms.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>暂无报警记录</p>
            <p className="text-xs mt-1">系统运行正常</p>
          </div>
        ) : (
          alarms.map(alarm => (
            <AlarmItem key={alarm.id} alarm={alarm} />
          ))
        )}
      </div>
    </div>
  );
}
