import { ThreeScene } from '@/components/three/ThreeScene';
import { ControlPanel } from '@/components/ControlPanel';
import { FeedingPanel } from '@/components/FeedingPanel';
import { ReportPanel } from '@/components/ReportPanel';
import AlarmCenter from '@/components/AlarmCenter';
import { useWaterQualitySimulation } from '@/hooks/useWaterQualitySimulation';
import { Activity } from 'lucide-react';

export default function Home() {
  useWaterQualitySimulation();

  return (
    <div className="w-full h-screen bg-deep-sea relative overflow-hidden">
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20">
        <div className="glass-bg border border-glass-border rounded-full px-6 py-2 backdrop-blur-md shadow-glow flex items-center gap-3">
          <Activity className="w-5 h-5 text-aqua-glow animate-pulse" />
          <h1 className="font-tech text-xl font-bold text-white tracking-wider">
            循环水养殖智能监控系统
          </h1>
          <div className="w-2 h-2 rounded-full bg-normal-green animate-pulse" />
          <span className="text-xs text-gray-400">实时监控中</span>
        </div>
      </div>

      <ThreeScene />

      <ControlPanel />

      <FeedingPanel />

      <ReportPanel />

      <AlarmCenter />

      <div className="absolute bottom-4 left-4 z-10 text-xs text-gray-500">
        <p>🖱️ 鼠标左键拖拽旋转 | 滚轮缩放 | 右键平移</p>
      </div>
    </div>
  );
}
