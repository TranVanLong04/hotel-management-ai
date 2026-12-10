import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { PATHS } from '@routes/paths';
import { PROMOTION_BANNER_IMAGE } from './hotelMedia';
import { LuxuryImage } from './LuxuryImage';
import { RevealOnScroll } from './RevealOnScroll';

/**
 * Banner quảng bá thương hiệu & trải nghiệm đặc quyền (Section 3.6)
 * - Lớp phủ gradient tối tập trung ở phía trái (khu vực chứa tiêu đề & mô tả)
 *   giúp chữ trắng và vàng champagne nổi bật trên nền ảnh spa sáng, giữ nguyên ảnh ở bên phải
 */
export function PromotionBannerSection() {
  return (
    <section
      id="offers"
      aria-label="Ưu đãi đặc biệt tại Grand Luxury Hotel"
      className="relative overflow-hidden bg-[#0B132B] py-20 sm:py-24 lg:py-28"
    >
      {/* Ảnh nền Spa & Resort */}
      <div className="absolute inset-0">
        <LuxuryImage
          src={PROMOTION_BANNER_IMAGE}
          alt="Không gian thư giãn Spa và nghỉ dưỡng tại Grand Luxury Hotel"
          className="h-full w-full object-cover"
        />
        {/* Gradient tối mạnh ở bên trái chứa chữ, mở dần sang phải để giữ vẻ đẹp hình ảnh */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#060B19]/95 via-[#0B132B]/85 to-[#0B132B]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060B19]/70 via-transparent to-[#060B19]/45" />
      </div>

      {/* Nội dung Banner */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll>
          <div className="max-w-2xl space-y-6 rounded-3xl bg-[#060B19]/45 p-6 backdrop-blur-[2px] sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C9A96E]/65 bg-[#060B19]/75 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.26em] text-[#F3E3C3] backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-[#C9A96E]" />
              <span>Ưu đãi đặc biệt</span>
            </div>

            <h2 className="font-['Playfair_Display',Georgia,serif] text-3xl font-bold leading-tight text-white drop-shadow-md sm:text-5xl">
              Nghỉ dưỡng hoàn hảo –{' '}
              <span className="italic text-[#EAD3A8]">Giá cực tốt!</span>
            </h2>

            <p className="text-base leading-relaxed text-slate-100 drop-shadow-sm sm:text-lg">
              Đặt phòng ngay hôm nay để tận hưởng trải nghiệm nghỉ dưỡng tuyệt vời với mức giá niêm yết minh bạch, dịch vụ chuẩn 5 sao và thủ tục nhận phòng AI Face ID tức thì.
            </p>

            <div className="pt-2">
              <Link
                to={`${PATHS.ROOMS}?status=available`}
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#C9A96E] px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-[#0B132B] shadow-xl transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#E5D3B3] focus:outline-none focus:ring-2 focus:ring-[#E5D3B3]"
              >
                <span>Khám phá ưu đãi</span>
                <ArrowRight className="h-4 w-4 text-[#0B132B] transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
