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
import { BarChart3, ChevronUp, ChevronDown, Download, Thermometer, Droplets, Beaker, Activity } from 'lucide-react';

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

  const pondHistory = history.find(h => h.pondId === selectedReportPondId);

  const chartData = useMemo(() => {
    if (!pondHistory) {
      return { labels: [], datasets: [] };
    }

    const labels = pondHistory.hourlyData.map(d => `${String(d.hour).padStart(2, '0')}:00`);

    return {
      labels,
      datasets: [
        {
          label: '溶氧量 (mg/L)',
          data: pondHistory.hourlyData.map(d => d.doValue),
          borderColor: '#00d4aa',
          backgroundColor: 'rgba(0, 212, 170, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 2,
          pointHoverRadius: 5,
          yAxisID: 'y',
        },
        {
          label: '水温 (°C)',
          data: pondHistory.hourlyData.map(d => d.temperature),
          borderColor: '#ffa502',
          backgroundColor: 'rgba(255, 165, 2, 0.1)',
          fill: false,
          tension: 0.4,
          pointRadius: 2,
          pointHoverRadius: 5,
          yAxisID: 'y1',
        },
      ],
    };
  }, [pondHistory]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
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
        },
      },
      tooltip: {
        backgroundColor: 'rgba(10, 22, 40, 0.95)',
        titleColor: '#00d4aa',
        bodyColor: '#fff',
        borderColor: 'rgba(0, 212, 170, 0.3)',
        borderWidth: 1,
        padding: 12,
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
  };

  const handleExportCSV = () => {
    const csv = exportCSV();
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `水质数据_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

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
            <div className="flex gap-4 mb-4">
              <div className="flex gap-2">
                {history.map(h => (
                  <button
                    key={h.pondId}
                    onClick={() => setSelectedReportPondId(h.pondId)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      selectedReportPondId === h.pondId
                        ? 'bg-aqua-glow text-deep-sea'
                        : 'bg-deep-sea-light text-gray-300 hover:bg-aqua-glow/20 hover:text-aqua-glow'
                    }`}
                  >
                    {h.pondId}号池
                  </button>
                ))}
              </div>
            </div>

            {pondHistory && (
              <div className="grid grid-cols-4 gap-4 mb-4">
                <div className="bg-deep-sea-light rounded-lg p-3 border border-glass-border">
                  <div className="flex items-center gap-2 text-gray-400 text-xs mb-2">
                    <Thermometer className="w-4 h-4" />
                    水温
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">平均</span>
                      <span className="text-white font-mono">{pondHistory.dailyStats.avgTemp}°C</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">最高</span>
                      <span className="text-warning-yellow font-mono">{pondHistory.dailyStats.maxTemp}°C</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">最低</span>
                      <span className="text-blue-400 font-mono">{pondHistory.dailyStats.minTemp}°C</span>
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
                      <span className="text-white font-mono">{pondHistory.dailyStats.avgDO} mg/L</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">最高</span>
                      <span className="text-normal-green font-mono">{pondHistory.dailyStats.maxDO} mg/L</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">最低</span>
                      <span className="text-alarm-red font-mono">{pondHistory.dailyStats.minDO} mg/L</span>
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
                      <span className="text-white font-mono">{pondHistory.dailyStats.avgPH}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">最高</span>
                      <span className="text-warning-yellow font-mono">{pondHistory.dailyStats.maxPH}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">最低</span>
                      <span className="text-blue-400 font-mono">{pondHistory.dailyStats.minPH}</span>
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
                      <span className="text-white font-mono">{pondHistory.dailyStats.avgAmmonia} mg/L</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">最高</span>
                      <span className="text-alarm-red font-mono">{pondHistory.dailyStats.maxAmmonia} mg/L</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">最低</span>
                      <span className="text-normal-green font-mono">{pondHistory.dailyStats.minAmmonia} mg/L</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-deep-sea-light rounded-lg p-4 border border-glass-border">
              <div className="text-sm text-gray-300 mb-3 font-medium">溶氧量 & 水温 24小时趋势</div>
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
