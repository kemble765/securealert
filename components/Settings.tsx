import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Save, AlertOctagon, Trash2, Sliders, CheckCircle2, RefreshCw, BookOpen, HelpCircle } from 'lucide-react';
import { DEFAULT_ALERT_DURATION } from '../types';

interface Props {
  defaultDuration: number;
  onUpdateDuration: (duration: number) => void;
  onClearAllData: () => void;
  onOpenGuide?: () => void;
}

const Settings: React.FC<Props> = ({ defaultDuration, onUpdateDuration, onClearAllData, onOpenGuide }) => {
  const navigate = useNavigate();
  const [localDuration, setLocalDuration] = useState(defaultDuration);
  const [isSaved, setIsSaved] = useState(false);
  const [isWiping, setIsWiping] = useState(false);

  const handleSave = () => {
    onUpdateDuration(localDuration);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handlePanic = () => {
    if (window.confirm("警告：这将永久删除此设备上的所有通知记录和设置。\n\n是否执行紧急清除协议？")) {
      setIsWiping(true);
      // Simulate a system purge delay for effect
      setTimeout(() => {
        onClearAllData();
        navigate('/');
        window.location.reload();
      }, 1500);
    }
  };

  if (isWiping) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center animate-pulse">
        <RefreshCw className="w-16 h-16 text-urgent animate-spin mb-6" />
        <h2 className="text-2xl font-mono font-bold text-urgent mb-2">正在执行数据清洗...</h2>
        <p className="text-slate-500 font-mono text-sm">OVERWRITING SECTORS 0x00 - 0xFF</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-8 flex items-center gap-4">
        <div className="p-3 bg-slate-800 rounded-xl border border-slate-700">
           <Sliders className="w-6 h-6 text-blue-400" />
        </div>
        <div>
            <h1 className="text-3xl font-bold text-white mb-1">系统配置</h1>
            <p className="text-slate-400">管理安全协议与默认参数。</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Preference Card */}
        <div className="bg-surface border border-slate-800 rounded-2xl p-6 shadow-lg">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Shield className="w-4 h-4 text-blue-500" />
            默认安全参数
          </h3>
          
          <div className="bg-background rounded-xl p-5 border border-slate-700/50">
             <div className="flex justify-between items-end mb-4">
               <label className="text-sm font-medium text-slate-300">默认自毁时长</label>
               <span className="text-xl font-mono font-bold text-blue-400">{localDuration}s</span>
             </div>
             
             <input 
                type="range" 
                min="5" 
                max="30" 
                step="1"
                value={localDuration}
                onChange={(e) => setLocalDuration(Number(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500 hover:accent-blue-400 transition-all mb-2"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>5s (最高安全)</span>
                <span>30s</span>
              </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button 
              onClick={handleSave}
              className={`px-6 py-2.5 rounded-lg font-medium text-sm flex items-center gap-2 transition-all ${
                isSaved 
                ? 'bg-green-600 text-white' 
                : 'bg-slate-700 hover:bg-slate-600 text-white'
              }`}
            >
              {isSaved ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              {isSaved ? '参数已更新' : '保存配置'}
            </button>
          </div>
        </div>
        
        {/* Help & About (New) */}
        <div 
            onClick={onOpenGuide}
            className="bg-surface border border-slate-800 rounded-2xl p-4 flex items-center justify-between hover:bg-surfaceHighlight transition-colors cursor-pointer group"
        >
            <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-800 rounded-lg group-hover:bg-slate-700 transition-colors">
                    <BookOpen className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                    <h3 className="text-sm font-bold text-slate-200">查看使用手册</h3>
                    <p className="text-xs text-slate-500">阅读功能介绍与安全架构说明</p>
                </div>
            </div>
            <HelpCircle className="w-5 h-5 text-slate-600 group-hover:text-slate-400" />
        </div>

        {/* Danger Zone */}
        <div className="bg-urgent/5 border border-urgent/20 rounded-2xl p-6 shadow-lg relative overflow-hidden group hover:border-urgent/40 transition-colors">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <AlertOctagon className="w-24 h-24 text-urgent" />
          </div>

          <h3 className="text-lg font-bold text-urgent mb-2 flex items-center gap-2 relative z-10">
            <AlertOctagon className="w-4 h-4" />
            危险区域 (Danger Zone)
          </h3>
          <p className="text-slate-400 text-sm mb-6 max-w-lg relative z-10">
            紧急清除协议将立即擦除本地存储中的所有通知数据、配置偏好及缓存。此操作不可逆。
          </p>

          <button 
            onClick={handlePanic}
            className="relative z-10 w-full md:w-auto px-6 py-3 bg-urgent hover:bg-red-600 text-white rounded-xl shadow-lg shadow-red-900/20 transition-all transform active:scale-95 flex items-center justify-center gap-2 font-bold text-sm tracking-wide border border-red-400/20"
          >
            <Trash2 className="w-4 h-4" />
            执行紧急清除协议 (PANIC BUTTON)
          </button>
        </div>
        
        <div className="text-center pt-8 text-slate-600 text-xs font-mono">
          <p>SECURE_ALERT_SYSTEM v1.0.4</p>
          <p className="mt-1">ENCRYPTED LOCALLY • NO CLOUD LOGS</p>
        </div>
      </div>
    </div>
  );
};

export default Settings;