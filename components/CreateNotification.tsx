import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, AlertTriangle, Save, Lock, Timer, Link2, ShieldCheck, Zap } from 'lucide-react';
import { Notification } from '../types';
import { encodeNotification, generateId } from '../utils';

interface Props {
  onSave: (n: Notification) => void;
  defaultDuration?: number;
}

const CreateNotification: React.FC<Props> = ({ onSave, defaultDuration = 15 }) => {
  const navigate = useNavigate();
  const [content, setContent] = useState('');
  const [duration, setDuration] = useState<number>(defaultDuration);
  
  // Helper to get local ISO string for datetime-local input
  const getLocalISOString = (date: Date) => {
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
  };

  // Initialize with +24 hours by default
  const [expiryDate, setExpiryDate] = useState<string>(() => {
    return getLocalISOString(new Date(Date.now() + 86400000));
  });

  // Updated helper to handle minutes input
  const setExpiryFromNow = (minutes: number) => {
    const date = new Date(Date.now() + minutes * 60 * 1000);
    setExpiryDate(getLocalISOString(date));
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!content.trim()) return;

    const id = generateId();
    const expiryTimestamp = new Date(expiryDate).getTime();

    const notificationData: Notification = {
      id,
      title: "重要通知",
      content: content,
      createdAt: Date.now(),
      expiryDate: expiryTimestamp,
      viewCount: 0,
      duration: duration
    };

    // 1. Save to local history
    onSave(notificationData);

    // 2. Generate the "Magic URL" (Now using Compact URL-Safe encoding)
    const payload = encodeNotification(notificationData);
    
    // 3. Navigate to view page
    navigate(`/view/${id}?data=${payload}&new=true`);
  };

  // Optimized quick options: Removed '+1 Day' as it is the default, keeping only short-term urgent options
  const quickOptions = [
    { label: '+5分钟', minutes: 5 },
    { label: '+30分钟', minutes: 30 },
    { label: '+1小时', minutes: 60 },
  ];

  return (
    <div className="max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">创建加密通知</h1>
        <p className="text-slate-400">消息内容将直接嵌入生成的链接中。<span className="text-blue-400 font-medium">链接越短越安全，</span>系统已自动启用高压缩防断链编码。</p>
      </div>

      <div className="bg-surface border border-slate-800 rounded-2xl p-8 shadow-xl">
        <form onSubmit={handleSubmit} className="space-y-8">
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-slate-300 uppercase tracking-wider">
                通知内容
                </label>
                <span className="text-xs text-blue-400 flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    端到端压缩加密
                </span>
            </div>
            
            <div className="relative">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={6}
                className="w-full bg-background border border-slate-700 rounded-xl p-4 text-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none font-mono text-sm leading-relaxed"
                placeholder="请输入机密信息..."
                required
              />
              <div className="absolute bottom-4 right-4 text-xs text-slate-600 font-mono">
                SECURE PAYLOAD
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300 uppercase tracking-wider">
                  有效期至
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Calendar className="h-5 w-5 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                  </div>
                  <input
                    type="datetime-local"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 bg-background border border-slate-700 rounded-xl text-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all sm:text-sm font-mono"
                    required
                  />
                </div>
                
                {/* Quick Selection Chips - Fixed layout (No scroll) */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                    <div className="flex items-center text-[10px] text-slate-500 mr-1">
                        <Zap className="w-3 h-3 mr-1" />
                        快捷:
                    </div>
                    {quickOptions.map((opt) => (
                        <button
                            key={opt.label}
                            type="button"
                            onClick={() => setExpiryFromNow(opt.minutes)}
                            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-blue-600 hover:text-white border border-slate-700 hover:border-blue-500 text-xs text-slate-400 transition-all active:scale-95"
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>

                <div className="flex items-start gap-2 mt-2 pt-1">
                    <AlertTriangle className="w-3 h-3 text-urgent mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-slate-500 leading-tight">
                        <strong className="text-urgent">重要：</strong> 默认有效期已设为24小时。过期后内容将无法解密。
                    </p>
                </div>
             </div>

             <div className="bg-surfaceHighlight/50 rounded-xl p-5 border border-slate-700/50 flex flex-col justify-center transition-all hover:border-slate-600">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-urgent font-bold text-sm">
                    <Timer className="w-4 h-4" />
                    自毁时长
                  </div>
                  <span className="text-2xl font-mono font-bold text-urgent drop-shadow-sm">{duration}s</span>
                </div>
                
                <input 
                  type="range" 
                  min="5" 
                  max="30" 
                  step="1"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-urgent hover:accent-red-400 transition-all mb-3 focus:outline-none focus:ring-2 focus:ring-urgent/30"
                />

                <div className="flex justify-between text-[10px] text-slate-500 font-mono mb-1">
                  <span>5s</span>
                  <span>15s</span>
                  <span>30s</span>
                </div>
             </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-6 py-3 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors font-medium text-sm"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg shadow-blue-900/20 transition-all transform active:scale-95 flex items-center gap-2 font-semibold"
            >
              <Save className="w-4 h-4" />
              生成链接
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateNotification;