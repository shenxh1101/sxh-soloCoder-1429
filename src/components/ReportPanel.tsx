import { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useAppStore } from '@/store/useAppStore';
import { TIME_RANGE_LABELS, TimeRange } from '@/types';
import {
  BarChart3,
  ChevronUp,
  ChevronDown,
  Download,
  Thermometer,
  Droplets,
  Beaker,
  Activity,
  Clock,
  Utensils,
  Calendar,
} from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export function ReportPanel() {
  const isOpen = useAppStore(state => state.isReportPanelOpen);
  const togglePanel = useAppStore(state => state.toggleReportPanel);
  const history = useAppStore(state => state.history);
  const selectedReportPondId = useAppStore(state => state.selectedReportPondId);
  const setSelectedReportPondId = useAppStore(state => state.setSelectedReportPondId);
  const exportCSV = useAppStore(state => state.exportCSV);
  const getChartData = useAppStore(state => state.getChartData);
  const timeRange = useAppStore(state => state.timeRange);
  const setTimeRange = useAppStore(state => state.setTimeRange);
  const ponds = useAppStore(state => state.ponds);

  const selectedPond = ponds.find(p => p.id === selectedReportPondId);
  const todayStr = new Date().toISOString().split('T')[0];
  const pondHistory = history.find(h => h.pondId === selectedReportPondId && h.date === todayStr);
  const chartDataResult = getChartData(selectedReportPondId);

  const chartData = useMemo(() => {
    const datasets: any[] = [
      {
        label: '溶氧量 (mg/L)',
        data: chartDataResult.doData,
        borderColor: '#00d4aa',
        backgroundColor: 'rgba(0, 212, 170, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 5,
        yAxisID: 'y',
      },
      {
        label: '水温 (°C)',
        data: chartDataResult.tempData,
        borderColor: '#ffa502',
        backgroundColor: 'rgba(255, 165, 2, 0.1)',
        fill: false,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 5,
        yAxisID: 'y1',
      },
    ];

    if (chartDataResult.feedingPoints.length > 0) {
      const feedingXIndices = chartDataResult.feedingPoints.map(fp => {
        const idx = chartDataResult.labels.findIndex(l => l >= fp.x);
        return idx >= 0 ? idx : chartDataResult.labels.length - 1;
      });

      const feedingDOData = chartDataResult.doData.map((_, i) =>
        feedingXIndices.includes(i) ? chartDataResult.doData[i] : null
      );

      datasets.push({
        label: '投喂时间',
        data: feedingDOData,
        borderColor: 'transparent',
        backgroundColor: '#ff6b9d',
        pointBackgroundColor: '#ff6b9d',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 8,
        pointHoverRadius: 10,
        pointStyle: 'circle',
        showLine: false,
        yAxisID: 'y',
        order: 0,
      });
    }

    return {
      labels: chartDataResult.labels,
      datasets,
    };
  }, [chartDataResult]);

  const chartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 300,
    },
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#a0aec0',
          font: { size: 11 },
          usePointStyle: true,
          filter: (item: any) => item.datasetIndex !== 2 || item.text !== '投喂时间' || chartDataResult.feedingPoints.length > 0,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(10, 22, 40, 0.95)',
        titleColor: '#00d4aa',
        bodyColor: '#fff',
        borderColor: 'rgba(0, 212, 170, 0.3)',
        borderWidth: 1,
        padding: 12,
        callbacks: {
          label: function(context: any) {
            if (context.dataset.label === '投喂时间') {
              const feedingPoint = chartDataResult.feedingPoints.find((_, i) => {
                const idx = chartDataResult.labels.findIndex(l => l >= chartDataResult.feedingPoints[i].x);
                return idx === context.dataIndex;
              });
              if (feedingPoint) {
                const pond = ponds.find(p => p.id === selectedReportPondId);
                const feeding = pond?.feedingRecords.find(f => {
                  const minutes = Math.floor((f.timestampMs % 3600000) / 60000);
                  const timeStr = `${String(f.hour).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
                  return timeStr === feedingPoint.x;
                });
                if (feeding) {
                  return `🍽 投喂: ${feeding.amount}g (${feeding.species})`;
                }
              }
              return '🍽 投喂事件';
            }
            return `${context.dataset.label}: ${context.parsed.y}`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(255, 255, 255, 0.05)',
        },
        ticks: {
          color: '#718096',
          font: { size: 10 },
          maxTicksLimit: 12,
        },
      },
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        grid: {
          color: 'rgba(255, 255, 255, 0.05)',
        },
        ticks: {
          color: '#00d4aa',
          font: { size: 10 },
        },
        title: {
          display: true,
          text: '溶氧量 (mg/L)',
          color: '#00d4aa',
          font: { size: 11 },
        },
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        grid: {
          drawOnChartArea: false,
        },
        ticks: {
          color: '#ffa502',
          font: { size: 10 },
        },
        title: {
          display: true,
          text: '水温 (°C)',
          color: '#ffa502',
          font: { size: 11 },
        },
      },
    },
  }), [chartDataResult, selectedReportPondId, ponds]);

  const handleExportCSV = () => {
    const csv = exportCSV();
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `水质数据_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const stats = pondHistory?.dailyStats;

  return (
    <div
      className={`absolute left-1/2 -translate-x-1/2 bottom-0 z-10 transition-all duration-300 ${
        isOpen ? 'translate-y-0' : 'translate-y-[calc(100%-48px)]'
      }`}
      style={{ width: 'calc(100% - 420px)', minWidth: '600px' }}
    >
      <div
        className="glass-bg border border-glass-border backdrop-blur-md shadow-glow rounded-t-xl overflow-hidden"
      >
        <div
          className="flex items-center justify-between px-5 py-3 cursor-pointer hover:bg-aqua-glow/5 transition-colors"
          onClick={togglePanel}
        >
          <div className="flex items-center gap-3">
            <BarChart3 className="w-5 h-5 text-aqua-glow" />
            <h2 className="font-tech text-base font-bold text-white">水质日报</h2>
            <span className="text-xs text-gray-500">
              {new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
            {stats && (
              <span className="text-xs text-purple-400 bg-purple-500/20 px-2 py-0.5 rounded-full">
                今日投喂 {stats.feedingCount} 次 · 累计 {stats.totalFeedingAmount}g
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={(e) => { e.stopPropagation(); handleExportCSV(); }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-deep-sea-light hover:bg-aqua-glow/20 text-aqua-glow rounded-lg text-xs transition-all border border-glass-border hover:border-aqua-glow/50"
            >
              <Download className="w-3.5 h-3.5" />
              导出CSV
            </button>
            {isOpen ? (
              <ChevronDown className="w-5 h-5 text-gray-400" />
            ) : (
              <ChevronUp className="w-5 h-5 text-gray-400" />
            )}
          </div>
        </div>

        {isOpen && (
          <div className="px-5 pb-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex gap-2">
                {ponds.map(pond => (
                  <button
                    key={pond.id}
                    onClick={() => setSelectedReportPondId(pond.id)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      selectedReportPondId === pond.id
                        ? 'bg-aqua-glow text-deep-sea'
                        : 'bg-deep-sea-light text-gray-300 hover:bg-aqua-glow/20 hover:text-aqua-glow'
                    } ${pond.isAlarm ? 'ring-2 ring-alarm-red' : ''}`}
                  >
                    {pond.name}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                {(['24h', '7d'] as TimeRange[]).map(range => (
                  <button
                    key={range}
                    onClick={() => setTimeRange(range)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      timeRange === range
                        ? 'bg-purple-500/30 text-purple-300 border border-purple-500/50'
                        : 'bg-deep-sea-light text-gray-400 hover:bg-purple-500/10 hover:text-purple-300'
                    }`}
                  >
                    {range === '24h' ? <Clock className="w-3.5 h-3.5" /> : <Calendar className="w-3.5 h-3.5" />}
                    {TIME_RANGE_LABELS[range]}
                  </button>
                ))}
              </div>
            </div>

            {stats && (
              <div className="grid grid-cols-5 gap-3 mb-4">
                <div className="bg-deep-sea-light rounded-lg p-3 border border-glass-border">
                  <div className="flex items-center gap-2 text-gray-400 text-xs mb-2">
                    <Thermometer className="w-4 h-4" />
                    水温
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">平均</span>
                      <span className="text-white font-mono">{stats.avgTemp}°C</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">最高</span>
                      <span className="text-warning-yellow font-mono">{stats.maxTemp}°C</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">最低</span>
                      <span className="text-blue-400 font-mono">{stats.minTemp}°C</span>
                    </div>
                  </div>
                </div>

                <div className="bg-deep-sea-light rounded-lg p-3 border border-glass-border">
                  <div className="flex items-center gap-2 text-gray-400 text-xs mb-2">
                    <Droplets className="w-4 h-4" />
                    溶氧量
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">平均</span>
                      <span className="text-white font-mono">{stats.avgDO} mg/L</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">最高</span>
                      <span className="text-normal-green font-mono">{stats.maxDO} mg/L</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">最低</span>
                      <span className="text-alarm-red font-mono">{stats.minDO} mg/L</span>
                    </div>
                  </div>
                </div>

                <div className="bg-deep-sea-light rounded-lg p-3 border border-glass-border">
                  <div className="flex items-center gap-2 text-gray-400 text-xs mb-2">
                    <Activity className="w-4 h-4" />
                    pH值
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">平均</span>
                      <span className="text-white font-mono">{stats.avgPH}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">最高</span>
                      <span className="text-warning-yellow font-mono">{stats.maxPH}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">最低</span>
                      <span className="text-blue-400 font-mono">{stats.minPH}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-deep-sea-light rounded-lg p-3 border border-glass-border">
                  <div className="flex items-center gap-2 text-gray-400 text-xs mb-2">
                    <Beaker className="w-4 h-4" />
                    氨氮
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">平均</span>
                      <span className="text-white font-mono">{stats.avgAmmonia} mg/L</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">最高</span>
                      <span className="text-alarm-red font-mono">{stats.maxAmmonia} mg/L</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">最低</span>
                      <span className="text-normal-green font-mono">{stats.minAmmonia} mg/L</span>
                    </div>
                  </div>
                </div>

                <div className="bg-purple-500/10 rounded-lg p-3 border border-purple-500/30">
                  <div className="flex items-center gap-2 text-purple-400 text-xs mb-2">
                    <Utensils className="w-4 h-4" />
                    投喂统计
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">累计投喂</span>
                      <span className="text-purple-300 font-mono font-bold">{stats.totalFeedingAmount}g</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">投喂次数</span>
                      <span className="text-purple-300 font-mono">{stats.feedingCount} 次</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">次均投喂</span>
                      <span className="text-purple-400 font-mono">
                        {stats.feedingCount > 0 ? Math.round(stats.totalFeedingAmount / stats.feedingCount) : 0}g
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-deep-sea-light rounded-lg p-4 border border-glass-border">
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm text-gray-300 font-medium">
                  溶氧量 & 水温 {TIME_RANGE_LABELS[timeRange]}趋势
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-full bg-pink-500"></span>
                    投喂时间点 ({chartDataResult.feedingPoints.length})
                  </span>
                </div>
              </div>
              <div style={{ height: '220px' }}>
                <Line data={chartData} options={chartOptions} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
