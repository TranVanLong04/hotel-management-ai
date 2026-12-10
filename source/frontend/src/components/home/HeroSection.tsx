import { useEffect, useState } from 'react';
import { ArrowDownRight, Play, Sparkles, Star, X } from 'lucide-react';
import { HERO_SLIDES, RESORT_SPACES } from './hotelMedia';
import { LuxuryImage } from './LuxuryImage';

/**
 * Hero Banner chính của trang chủ Grand Luxury Hotel
 * - Slideshow ảnh resort/khách sạn 5 sao chuyển mượt
 * - Lớp phủ gradient xanh đen sang trọng giúp nội dung nổi bật
 * - Nút "Khám phá khách sạn" và modal "Khám phá không gian"
 */
export function HeroSection() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);

  // Tự động chuyển slide mượt mà mỗi 6.5 giây
  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);

    return () => window.clearInterval(timer);
  }, []);

  // Đóng modal showcase bằng phím ESC
  useEffect(() => {
    if (!galleryOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setGalleryOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [galleryOpen]);

  const scrollToRooms = () => {
    const target = document.getElementById('featured-rooms');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <section
        aria-label="Giới thiệu Grand Luxury Hotel"
        className="relative flex min-h-[82vh] items-center overflow-hidden bg-[#0B132B] pt-24 pb-28 sm:min-h-[86vh] lg:min-h-[760px] lg:pb-32"
      >
        {/* Background Slideshow */}
        <div className="absolute inset-0">
          {HERO_SLIDES.map((slide, index) => {
            const isActive = index === activeSlide;
            return (
              <div
                key={slide.id}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                  isActive ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <LuxuryImage
                  src={slide.src}
                  alt={slide.title}
                  priority={index === 0}
                  className={`h-full w-full object-cover transition-transform duration-[7000ms] ease-out ${
                    isActive ? 'scale-105' : 'scale-100'
                  }`}
                />
              </div>
            );
          })}

          {/* Lớp phủ gradient tối ưu vùng chứa nội dung bên trái giúp chữ luôn sắc nét, giữ chiều sâu ảnh bên phải */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#060B19]/95 via-[#0B132B]/80 to-[#0B132B]/15" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060B19]/80 via-transparent to-[#060B19]/55" />
        </div>

        {/* Nội dung chính Hero */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-6">
            {/* Eyebrow & 5-Star badge */}
            <div className="inline-flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#C9A96E]/60 bg-[#060B19]/75 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#F3E3C3] backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-[#C9A96E]" />
                Chào mừng đến với
              </span>
              <span className="hidden items-center gap-1 text-[#C9A96E] sm:inline-flex" aria-label="Tiêu chuẩn 5 sao">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star key={idx} className="h-3.5 w-3.5 fill-[#C9A96E] text-[#C9A96E]" />
                ))}
              </span>
            </div>

            {/* Tiêu đề lớn */}
            <h1 className="font-['Playfair_Display',Georgia,serif] text-4xl font-bold tracking-tight text-white drop-shadow-md sm:text-6xl lg:text-7xl lg:leading-[1.08]">
              Grand Luxury{' '}
              <span className="block font-medium italic text-[#EAD3A8] sm:inline">
                Hotel
              </span>
            </h1>

            {/* Mô tả */}
            <p className="max-w-xl text-base leading-relaxed text-slate-100 drop-shadow-sm sm:text-lg lg:text-xl">
              Trải nghiệm nghỉ dưỡng đẳng cấp, tận hưởng những khoảnh khắc tuyệt vời cùng tiêu chuẩn phục vụ 5 sao và công nghệ check-in AI không chạm.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={scrollToRooms}
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#C9A96E] px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-[#0B132B] shadow-xl transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#E5D3B3] focus:outline-none focus:ring-2 focus:ring-[#E5D3B3]"
              >
                <span>Khám phá khách sạn</span>
                <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </button>

              <button
                type="button"
                onClick={() => setGalleryOpen(true)}
                className="group inline-flex items-center gap-3 rounded-full border border-white/55 bg-[#0B132B]/70 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-all duration-300 hover:border-[#E5D3B3] hover:bg-[#0B132B]/90 focus:outline-none focus:ring-2 focus:ring-white/40"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/25 text-[#F3E3C3] transition-transform duration-300 group-hover:scale-110">
                  <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                </span>
                <span>Khám phá không gian</span>
              </button>
            </div>
          </div>

          {/* Slide indicators & Caption */}
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/25 pt-5">
            <div className="text-xs text-slate-100">
              <span className="font-semibold uppercase tracking-widest text-[#F3E3C3]">
                {HERO_SLIDES[activeSlide]?.category}
              </span>
              <span className="mx-2 text-white/50">•</span>
              <span>{HERO_SLIDES[activeSlide]?.title}</span>
            </div>

            <div className="flex items-center gap-2" role="tablist" aria-label="Chọn ảnh banner">
              {HERO_SLIDES.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveSlide(index)}
                  aria-label={`Xem ảnh ${index + 1}: ${slide.title}`}
                  aria-selected={index === activeSlide}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    index === activeSlide
                      ? 'w-8 bg-[#C9A96E]'
                      : 'w-2 bg-white/45 hover:bg-white/75'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Modal Khám phá không gian khách sạn */}
      {galleryOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B132B]/85 p-4 backdrop-blur-md"
          onClick={() => setGalleryOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Bộ sưu tập không gian Grand Luxury Hotel"
        >
          <div
            className="relative max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-white/15 bg-[#0B132B] p-6 text-white shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C9A96E]">
                  Grand Luxury Showcase
                </span>
                <h2 className="mt-1 font-['Playfair_Display',Georgia,serif] text-2xl font-bold text-white sm:text-3xl">
                  Không gian kiến trúc & Nghỉ dưỡng
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setGalleryOpen(false)}
                className="rounded-full border border-white/25 p-2 text-stone-200 transition-colors hover:bg-white/15 hover:text-white"
                aria-label="Đóng cửa sổ giới thiệu không gian"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {RESORT_SPACES.map((space) => (
                <div
                  key={space.id}
                  className="group overflow-hidden rounded-2xl border border-white/15 bg-white/5"
                >
                  <div className="aspect-[16/10] overflow-hidden">
                    <LuxuryImage
                      src={space.src}
                      alt={space.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <span className="text-[11px] font-semibold uppercase tracking-widest text-[#E5D3B3]">
                      {space.category}
                    </span>
                    <h3 className="mt-1 font-['Playfair_Display',Georgia,serif] text-lg font-bold text-white">
                      {space.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-stone-200">
                      {space.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
