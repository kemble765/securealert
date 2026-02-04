import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { AlertTriangle, Copy, Check, Share2, Timer, ShieldX, XCircle, EyeOff, LockKeyhole, Fingerprint, Ban, MessageSquare } from 'lucide-react';
import { Notification, DEFAULT_ALERT_DURATION, CRITICAL_THRESHOLD, ViewState } from '../types';
import { decodeNotification } from '../utils';

interface Props {
  notifications: Notification[]; // Kept for local lookup fallback
  onView: (id: string) => void;
}

const NotificationView: React.FC<Props> = ({ notifications, onView }) => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  
  // State
  const [notification, setNotification] = useState<Notification | null>(null);
  const [viewState, setViewState] = useState<ViewState>('locked'); // Start as LOCKED
  const [timeLeft, setTimeLeft] = useState(DEFAULT_ALERT_DURATION);
  const [totalDuration, setTotalDuration] = useState(DEFAULT_ALERT_DURATION);
  const [copied, setCopied] = useState(false);
  const [cardCopied, setCardCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isNew, setIsNew] = useState(false);

  // 1. Initialization: Resolve Data source (URL Payload vs Local Storage)
  useEffect(() => {
    const payload = searchParams.get('data');
    const isNewParam = searchParams.get('new');
    if (isNewParam) setIsNew(true);

    let data: Notification | null = null;

    if (payload) {
      // Priority 1: Decode from URL
      data = decodeNotification(payload);
    } else if (id) {
      // Priority 2: Fallback to local storage (for the creator previewing)
      data = notifications.find(n => n.id === id) || null;
    }

    if (!data) {
      setErrorMsg("无效的链接或数据校验失败。可能使用了旧版链接或数据已损坏。");
      return;
    }

    // Check Expiry (This is the primary security mechanism in client-side app)
    if (Date.now() > data.expiryDate) {
      setViewState('expired');
      setNotification(data); 
      return;
    }

    setNotification(data);
    setTotalDuration(data.duration || DEFAULT_ALERT_DURATION);
    setTimeLeft(data.duration || DEFAULT_ALERT_DURATION);
  }, [id, searchParams, notifications]);


  // 2. Timer Logic (Only runs when viewState is 'counting' or 'critical')
  useEffect(() => {
    if (viewState === 'locked' || viewState === 'expired') return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setViewState('expired');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [viewState]);

  // 3. User Action: Unlock and Start Timer
  const handleUnlock = () => {
    if (notification && id) {
       onView(notification.id); // Track view (local only)
    }
    setViewState('counting');
  };

  const handleReload = () => {
    if (notification) {
       if (Date.now() > notification.expiryDate) {
          setViewState('expired');
          return;
       }
    }
    setViewState('locked');
    setTimeLeft(totalDuration);
  };

  const handleCopy = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Optimized for WeChat / Social Apps
  const handleCopyCard = () => {
    const url = window.location.href;
    const cardText = `【安全通知】您收到一条加密消息\n有效期至：${new Date(notification?.expiryDate || 0).toLocaleString()}\n\n点击查看内容 👇\n${url}\n\n(若链接无法直接点击，请长按复制全部文本)`;
    navigator.clipboard.writeText(cardText);
    setCardCopied(true);
    setTimeout(() => setCardCopied(false), 2000);
  };

  // --- RENDER: LOADING / ERROR ---
  if (errorMsg) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-slate-400">
        <ShieldX className="w-16 h-16 mb-4 text-slate-600" />
        <h2 className="text-xl font-bold text-white">无法访问</h2>
        <p className="mt-2 text-center max-w-xs">{errorMsg}</p>
        <Link to="/" className="mt-6 text-blue-400 hover:text-blue-300">返回首页</Link>
      </div>
    );
  }

  if (!notification) return null; // Loading...

  // --- RENDER: EXPIRED / FINISHED ---
  if (viewState === 'expired') {
     return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] animate-in zoom-in-95 duration-500">
         <div className="relative">
            <div className="absolute inset-0 bg-red-500/20 blur-3xl rounded-full"></div>
            <XCircle className="w-24 h-24 text-red-500 relative z-10 mb-6" />
         </div>
         <h1 className="text-4xl font-bold text-white mb-4 tracking-tight">通知已销毁</h1>
         <div className="p-4 bg-surface border border-slate-800 rounded-xl max-w-md text-center">
            <p className="text-sm text-slate-500">
              {Date.now() > notification.expiryDate 
                ? "该链接的有效期已过，数据已被永久清除。" 
                : "本会话的查看时间已结束。"}
            </p>
         </div>
         <button 
            onClick={handleReload} 
            className="mt-8 text-sm text-slate-500 hover:text-white underline underline-offset-4 cursor-pointer transition-colors"
         >
            重新加载 (如果链接仍在有效期内)
         </button>
         <Link to="/" className="mt-4 px-8 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-full transition-colors font-medium border border-slate-700">
           创建新通知
         </Link>
      </div>
    );
  }

  // --- RENDER: LOCKED (Safety Cover) ---
  if (viewState === 'locked') {
    return (
      <div className="max-w-2xl mx-auto pt-10 px-4">
        {/* Success Banner if newly created */}
        {isNew && (
            <div className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-xl flex items-center gap-3 animate-in slide-in-from-top-4">
                <div className="bg-green-500 rounded-full p-1">
                    <Check className="w-4 h-4 text-black" />
                </div>
                <div>
                    <h3 className="text-green-400 font-bold text-sm">通知创建成功</h3>
                    <p className="text-green-400/70 text-xs">链接已采用防断链编码优化</p>
                </div>
            </div>
        )}

        <div className="bg-surface border border-slate-800 rounded-3xl p-8 shadow-2xl text-center relative overflow-hidden group">
          {/* Animated Background */}
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-50"></div>

          <div className="relative z-10 flex flex-col items-center">
            <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center mb-6 border border-slate-700 shadow-[0_0_30px_rgba(59,130,246,0.1)] group-hover:shadow-[0_0_50px_rgba(59,130,246,0.3)] transition-all duration-700">
              <LockKeyhole className="w-8 h-8 text-blue-500" />
            </div>
            
            <h2 className="text-3xl font-bold text-white mb-2">收到加密信息</h2>
            <p className="text-slate-400 max-w-sm mb-8">
              点击下方按钮解密内容。
              <span className="text-urgent text-xs font-bold mt-2 block">
                警告：解密后倒计时将立即开始 ({totalDuration}秒)
              </span>
            </p>

            <button 
              onClick={handleUnlock}
              className="group relative px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold tracking-wide transition-all transform active:scale-95 shadow-lg shadow-blue-900/30 w-full md:w-auto"
            >
              <div className="flex items-center justify-center gap-3">
                <Fingerprint className="w-5 h-5" />
                <span>立即解密查看</span>
              </div>
            </button>

            <div className="mt-8 pt-6 border-t border-slate-800/50 w-full flex justify-between items-center text-xs text-slate-500 font-mono">
              <span>ID: {notification.id.slice(0, 8)}...</span>
              <span>SECURE_LINK_V3 (COMPRESSED)</span>
            </div>
          </div>
        </div>
        
        {/* Share Tools */}
        <div className="mt-8">
            <div className="flex flex-col gap-3">
                 {/* WeChat Friendly Copy */}
                 <button 
                    onClick={handleCopyCard} 
                    className={`w-full py-4 rounded-xl border flex items-center justify-center gap-3 transition-all active:scale-95 shadow-lg ${
                        cardCopied 
                        ? 'bg-green-600 border-green-500 text-white' 
                        : 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-white'
                    }`}
                 >
                    {cardCopied ? <Check className="w-5 h-5" /> : <MessageSquare className="w-5 h-5 text-green-400" />}
                    <div className="text-left">
                        <div className="font-bold text-sm">{cardCopied ? '分享卡片已复制' : '复制微信/分享卡片'}</div>
                        {!cardCopied && <div className="text-[10px] text-slate-400">防止微信断链，包含标题和说明</div>}
                    </div>
                 </button>

                 {/* Standard Copy */}
                 <div className="flex gap-2">
                    <input 
                        readOnly 
                        value={window.location.href} 
                        className="flex-1 bg-slate-900/50 border border-slate-800 rounded-lg px-3 text-xs text-slate-500 font-mono truncate focus:outline-none"
                    />
                    <button 
                        onClick={handleCopy} 
                        className="px-4 py-2 bg-slate-800 rounded-lg hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-2 transition-colors border border-slate-700"
                    >
                        {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copied ? '已复制' : '仅复制链接'}
                    </button>
                 </div>
            </div>
        </div>
      </div>
    );
  }

  // --- RENDER: ACTIVE (Counting) ---
  const isCritical = timeLeft <= CRITICAL_THRESHOLD;
  const progress = (timeLeft / totalDuration) * 100;

  return (
    <div className={`transition-colors duration-1000 ${isCritical ? 'bg-urgentDark/10' : ''}`}>
      
      {/* Top Warning Banner */}
      <div className="flex flex-col items-center justify-center mb-8 pt-4 animate-in slide-in-from-top-4 fade-in duration-700">
         <div className="flex items-center gap-2 text-urgent font-mono font-bold animate-pulse mb-2">
            <div className="w-2 h-2 bg-urgent rounded-full"></div>
            SELF-DESTRUCT SEQUENCE ACTIVE
         </div>
         <h1 className="text-4xl md:text-5xl font-bold text-white tracking-wider text-center">
            {notification.title}
         </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
        
        {/* Main Content */}
        <div className="lg:col-span-2">
          <div className={`bg-surface border rounded-2xl overflow-hidden shadow-2xl relative transition-all duration-500 ${isCritical ? 'border-urgent shadow-[0_0_50px_rgba(239,68,68,0.2)]' : 'border-slate-800'}`}>
            <div className="p-8 min-h-[300px] flex flex-col">
              <div className="prose prose-invert prose-lg max-w-none flex-grow">
                <p className="text-slate-200 leading-relaxed whitespace-pre-wrap font-sans text-lg">
                  {notification.content}
                </p>
              </div>
            </div>
            
            {/* Footer Status */}
            <div className="bg-black/20 p-4 flex justify-between items-center text-xs font-mono text-slate-500">
                <span>DECRYPTED_AT: {new Date().toLocaleTimeString()}</span>
                <span>EXPIRES: {new Date(notification.expiryDate).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {/* Countdown Timer */}
        <div className="lg:col-span-1">
          <div className={`sticky top-24 bg-surface border rounded-2xl p-6 flex flex-col items-center justify-center shadow-xl transition-all duration-500 ${isCritical ? 'border-urgent bg-urgent/5' : 'border-slate-800'}`}>
            
            <div className={`text-xs font-bold tracking-[0.2em] mb-6 flex items-center gap-2 ${isCritical ? 'text-urgent animate-pulse' : 'text-blue-400'}`}>
              <Timer className="w-4 h-4" />
              REMAINING TIME
            </div>

            {/* SVG Countdown */}
            <div className="relative w-48 h-48 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 220 220">
                <circle cx="110" cy="110" r="88" fill="none" stroke="#1E293B" strokeWidth="12" />
                <circle
                  cx="110" cy="110" r="88" fill="none"
                  stroke={isCritical ? '#EF4444' : '#3B82F6'} 
                  strokeWidth="12"
                  strokeDasharray={2 * Math.PI * 88}
                  strokeDashoffset={2 * Math.PI * 88 * (1 - progress / 100)}
                  strokeLinecap="round"
                  className="transition-[stroke-dashoffset] duration-1000 linear"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-6xl font-bold font-mono tabular-nums leading-none ${isCritical ? 'text-urgent' : 'text-white'}`}>
                  {timeLeft}
                </span>
                <span className="text-[10px] uppercase text-slate-500 mt-1">Seconds</span>
              </div>
            </div>

             {/* Panic text */}
             {isCritical && (
                 <div className="mt-6 text-center animate-pulse">
                     <p className="text-urgent font-bold text-sm">DATA PURGE IMMINENT</p>
                     <p className="text-urgent/70 text-xs">Memorize content now</p>
                 </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationView;