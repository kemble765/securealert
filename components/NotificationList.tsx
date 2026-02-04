import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Clock, Trash2, AlertCircle, Shield, Link2, ExternalLink, Info } from 'lucide-react';
import { Notification, DEFAULT_ALERT_DURATION } from '../types';
import { encodeNotification, safeScramble } from '../utils';

interface Props {
  notifications: Notification[];
  onDelete: (id: string) => void;
}

const NotificationList: React.FC<Props> = ({ notifications, onDelete }) => {
  const navigate = useNavigate();
  const activeNotifications = notifications.sort((a, b) => b.createdAt - a.createdAt);

  const handleOpenLink = (notif: Notification) => {
    const payload = encodeNotification(notif);
    navigate(`/view/${notif.id}?data=${payload}`);
  };

  if (activeNotifications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6 animate-in fade-in duration-700">
        <div className="w-24 h-24 bg-surfaceHighlight rounded-full flex items-center justify-center relative">
          <Shield className="w-12 h-12 text-slate-600" />
          <div className="absolute top-0 right-0 w-6 h-6 bg-green-500 rounded-full border-4 border-background"></div>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">暂无发送记录</h2>
          <p className="text-slate-400 mt-2 max-w-md mx-auto">
            您的发送历史为空。创建一个新的加密通知以开始。
          </p>
        </div>
        <Link 
          to="/create" 
          className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors border border-slate-700"
        >
          创建首条通知
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex items-center justify-between mb-6">
        <div>
           <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-3">
            <span className="w-1.5 h-6 bg-blue-500 rounded-full"></span>
            我的发送历史
           </h2>
           <p className="text-slate-400 text-xs md:text-sm mt-1 ml-4.5">
             本地记录共计: {activeNotifications.length} (仅本地可见)
           </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {activeNotifications.map((notif) => (
          <div 
            key={notif.id} 
            className="group relative bg-surface hover:bg-surfaceHighlight/50 border border-slate-800 hover:border-slate-600 rounded-xl p-4 transition-all duration-300 hover:shadow-lg flex flex-col"
          >
            {/* Header */}
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-2">
                <span className="bg-blue-500/10 text-blue-400 text-[10px] font-bold px-1.5 py-0.5 rounded border border-blue-500/20 uppercase tracking-wide">
                  已发送
                </span>
                <span className="text-[10px] font-mono text-slate-500 tracking-wider">#{notif.id.slice(0, 6)}</span>
              </div>
              <button 
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (window.confirm("确定删除本地记录吗？\n\n注意：这不会影响已发送给接收者的链接，链接将在过期时间到达后自动失效。")) {
                    onDelete(notif.id);
                  }
                }}
                className="text-slate-600 hover:text-red-400 transition-colors p-1 -mr-2 -mt-2"
                title="删除本地记录 (不影响已发送链接)"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Content Preview (Obfuscated) */}
            <div className="relative overflow-hidden rounded bg-black/30 p-3 mb-3 border border-slate-700/30">
                <div className="text-slate-500 font-mono text-[10px] leading-tight break-all opacity-50 blur-[1px]">
                   {safeScramble(notif.content).substring(0, 50)}...
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                     <span className="text-[10px] font-medium text-slate-400 bg-black/60 px-2 py-0.5 rounded backdrop-blur">
                        内容已封装在链接中
                     </span>
                </div>
            </div>
            
            {/* Meta Data */}
            <div className="space-y-2 mb-4 flex-grow">
               <div className="flex items-center justify-between text-xs text-slate-400 bg-slate-800/30 p-2 rounded">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-[10px] uppercase">过期时间</span>
                  </span>
                  <span className="font-mono text-[10px] text-slate-300">
                    {new Date(notif.expiryDate).toLocaleDateString()} {new Date(notif.expiryDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </span>
               </div>
               
               <div className="flex items-center justify-between text-xs text-slate-400 bg-slate-800/30 p-2 rounded">
                    <div className="flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 text-slate-500" />
                        <span className="text-[10px]">设定时长</span>
                    </div>
                    <span className="font-mono text-[10px] text-urgent">{notif.duration || DEFAULT_ALERT_DURATION}s</span>
               </div>
            </div>

            {/* Disclaimer */}
            <div className="flex items-start gap-1.5 mb-3 p-2 rounded bg-slate-900/50 border border-slate-800/50">
               <Info className="w-3 h-3 text-slate-500 mt-0.5 flex-shrink-0" />
               <p className="text-[10px] text-slate-500 leading-tight">
                 链接已包含加密数据，有效期到达前无法远程撤回。
               </p>
            </div>

            {/* Action */}
            <button
              onClick={() => handleOpenLink(notif)}
              className="mt-auto w-full py-2.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-medium text-xs flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              打开/复制链接
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NotificationList;