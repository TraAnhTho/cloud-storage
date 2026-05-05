import React from 'react';
import { Cloud, Sparkles, ArrowRight } from 'lucide-react';

interface HeroBannerProps {
  userName?: string;
  usedGB?: number;
  totalGB?: number;
  onUpload?: () => void;
}

export default function HeroBanner({ userName, usedGB = 1.5, totalGB = 15, onUpload }: HeroBannerProps) {
  const percent = Math.min(100, (usedGB / totalGB) * 100);

  return (
    <div
      className="relative overflow-hidden rounded-3xl p-6 sm:p-8 mb-6 shadow-sm"
      style={{
        background:
          'linear-gradient(120deg, #f7e6d6 0%, #f2e0d0 35%, #c9d2e3 75%, #6E88B0 100%)',
      }}
    >
      {/* Decorative blobs */}
      <div
        className="absolute -top-16 -right-16 w-64 h-64 rounded-full blur-3xl opacity-40"
        style={{ background: 'radial-gradient(circle, #ffffff 0%, transparent 70%)' }}
      />
      <div
        className="absolute -bottom-20 -left-10 w-56 h-56 rounded-full blur-3xl opacity-30"
        style={{ background: 'radial-gradient(circle, #6E88B0 0%, transparent 70%)' }}
      />

      <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex-1 min-w-0">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/50 backdrop-blur-sm text-[#2d2a35] text-xs mb-3">
            <Sparkles size={12} className="text-[#6E88B0]" />
            <span>Không gian lưu trữ của bạn</span>
          </div>
          <h2 className="text-2xl sm:text-3xl text-[#2d2a35] tracking-tight leading-tight">
            Xin chào, {userName || 'bạn'} 👋
          </h2>
          <p className="text-sm text-[#2d2a35]/80 mt-2 max-w-md">
            Tải tệp lên, chia sẻ an toàn và truy cập mọi lúc mọi nơi. Dữ liệu của bạn được bảo vệ tuyệt đối.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              onClick={onUpload}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#2d2a35] text-white text-sm hover:bg-[#1e1b26] transition-all shadow-md hover:shadow-lg hover:scale-105"
            >
              Tải tệp lên ngay
              <ArrowRight size={16} />
            </button>

            <div className="flex items-center gap-3 px-4 py-2 rounded-full bg-white/60 backdrop-blur-sm">
              <div className="w-28 h-1.5 bg-white/70 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${percent}%`,
                    background: 'linear-gradient(90deg, #6E88B0, #2d2a35)',
                  }}
                />
              </div>
              <span className="text-xs text-[#2d2a35]">
                {usedGB} / {totalGB} GB
              </span>
            </div>
          </div>
        </div>

        <div className="hidden sm:flex shrink-0 items-center justify-center">
          <div className="relative">
            <div
              className="w-32 h-32 rounded-3xl flex items-center justify-center shadow-xl rotate-6"
              style={{ background: 'linear-gradient(135deg, #ffffff 0%, #f2e0d0 100%)' }}
            >
              <Cloud size={56} className="text-[#6E88B0]" strokeWidth={1.5} />
            </div>
            <div
              className="absolute -bottom-3 -left-4 w-16 h-16 rounded-2xl shadow-lg -rotate-12 flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #a8c9e8 0%, #c9a9d9 45%, #f2c5c5 75%, #a8d4e8 100%)' }}
            >
              <Sparkles size={24} className="text-white" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
