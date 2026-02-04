import React, { useEffect, useState } from 'react';
import { X, ArrowRight, ShieldCheck } from 'lucide-react';

interface Props {
  forceOpen?: boolean;
  onClose?: () => void;
}

const WelcomeGuide: React.FC<Props> = ({ forceOpen = false, onClose }) => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Check if user has seen the guide
    const hasSeen = localStorage.getItem('has_seen_guide_v1');
    if (!hasSeen || forceOpen) {
      setIsOpen(true);
    }
  }, [forceOpen]);

  const handleClose = () => {
    localStorage.setItem('has_seen_guide_v1', 'true');
    setIsOpen(false);
    if (onClose) onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-[#050505] overflow-y-auto animate-in fade-in duration-500 font-sans">
      {/* Floating Close Button */}
      <button 
        onClick={handleClose}
        className="fixed top-4 right-4 z-50 p-2 bg-black/50 backdrop-blur-md border border-gray-700 rounded-full text-gray-400 hover:text-white transition-colors"
      >
        <X className="w-6 h-6" />
      </button>

      {/* Content Wrapper - Adapted from provided HTML */}
      <div className="min-h-full flex flex-col items-center bg-[#050505] text-gray-300 pb-24">
        
        {/* Header */}
        <header className="flex justify-center items-center bg-black/90 border-b border-cyan-900/30 w-full py-4 px-6 sticky top-0 z-40 backdrop-blur-md">
          <div className="text-lg font-bold tracking-tight text-gray-300 flex items-center gap-2">
             <ShieldCheck className="w-5 h-5 text-cyan-400" />
             隐私保护与加密通讯工具
          </div>
        </header>

        {/* Hero Section */}
        <section className="pt-16 pb-12 px-6 max-w-6xl mx-auto w-full text-center relative">
          <div className="text-center">
            <div className="inline-block px-4 py-1.5 rounded-full text-sm font-semibold mb-6 bg-[#111111] text-cyan-400 border border-cyan-900/30">
              用户使用手册
            </div>
            <h1 className="text-4xl md:text-7xl font-extrabold tracking-tight mb-6 text-gray-100 leading-tight">
              SecureAlert<br/>
              <span className="text-2xl md:text-4xl font-normal text-gray-400 mt-2 block">去中心化阅后即焚隐私系统</span>
            </h1>
            <p className="text-lg opacity-70 max-w-3xl leading-relaxed mb-8 text-gray-300 mx-auto">
              采用零服务端存储架构，将敏感信息加密封装于 URL 之中，彻底杜绝数据库泄露风险。内置双重销毁机制与 SOS 紧急清除协议，为您的机密数据提供军事级隐私保护。
            </p>

            {/* Stats Grid */}
            <div className="flex flex-wrap justify-center gap-8 mt-10 border-t border-gray-800 pt-10">
              <div className="flex flex-col items-center min-w-[100px]">
                <span className="text-3xl md:text-5xl font-bold mb-2 tracking-tighter text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]">24h</span>
                <span className="text-xs uppercase tracking-widest opacity-60 font-bold text-gray-400">默认有效期</span>
              </div>
              <div className="flex flex-col items-center min-w-[100px]">
                <span className="text-3xl md:text-5xl font-bold mb-2 tracking-tighter text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]">30s</span>
                <span className="text-xs uppercase tracking-widest opacity-60 font-bold text-gray-400">最长阅读时间</span>
              </div>
              <div className="flex flex-col items-center min-w-[100px]">
                <span className="text-3xl md:text-5xl font-bold mb-2 tracking-tighter text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]">0</span>
                <span className="text-xs uppercase tracking-widest opacity-60 font-bold text-gray-400">服务器留存</span>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="bg-[#111111] w-full flex-1 py-12 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
              
              {/* Feature 1 */}
              <div className="p-6 bg-[#0A0A0A] border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.05)] rounded-2xl">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-[#111111] text-cyan-400 border border-cyan-900/50">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><rect width="20" height="14" x="2" y="3" rx="2"></rect><line x1="8" x2="16" y1="21" y2="21"></line><line x1="12" x2="12" y1="17" y2="21"></line></svg>
                </div>
                <h3 className="text-xl font-bold mb-3 text-gray-200">零知架构</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  核心内容经高强度压缩编码嵌入 URL，服务器不存储任何明文或密文，从根源杜绝数据泄露。
                </p>
              </div>

              {/* Feature 2 */}
              <div className="p-6 bg-[#0A0A0A] border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.05)] rounded-2xl">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-[#111111] text-cyan-400 border border-cyan-900/50">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"></path></svg>
                </div>
                <h3 className="text-xl font-bold mb-3 text-gray-200">双重销毁机制</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  支持有效期控制与阅后即焚倒计时（5-30秒），超时或阅读后立即彻底销毁，数据无法找回。
                </p>
              </div>

              {/* Feature 3 */}
              <div className="p-6 bg-[#0A0A0A] border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.05)] rounded-2xl">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-[#111111] text-cyan-400 border border-cyan-900/50">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"></path></svg>
                </div>
                <h3 className="text-xl font-bold mb-3 text-gray-200">SOS 紧急清除</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  全局可见的“恐慌按钮”，一键瞬间擦除设备上所有发送记录、配置与本地存根，不留痕迹。
                </p>
              </div>

              {/* Feature 4 */}
              <div className="p-6 bg-[#0A0A0A] border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.05)] rounded-2xl">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-[#111111] text-cyan-400 border border-cyan-900/50">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"></line><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"></line></svg>
                </div>
                <h3 className="text-xl font-bold mb-3 text-gray-200">社交防封优化</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  生成防拦截的卡片式分享文案，专为微信等社交软件优化，确保加密链接稳定触达。
                </p>
              </div>

            </div>
          </div>
        </section>

      </div>

      {/* Floating Action Button for Mobile */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black to-transparent flex justify-center pb-8 z-50">
        <button 
          onClick={handleClose}
          className="group flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white px-8 py-4 rounded-full font-bold text-lg shadow-[0_0_20px_rgba(8,145,178,0.5)] transition-all active:scale-95 animate-pulse-slow"
        >
          开始创建加密通知
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
};

export default WelcomeGuide;