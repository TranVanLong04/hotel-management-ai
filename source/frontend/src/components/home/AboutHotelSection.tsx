import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ScanFace } from 'lucide-react';
import { PATHS } from '@routes/paths';
import { ABOUT_PRIMARY_IMAGE, ABOUT_SECONDARY_IMAGE } from './hotelMedia';
import { LuxuryImage } from './LuxuryImage';
import { RevealOnScroll } from './RevealOnScroll';

const ABOUT_HIGHLIGHTS = [
  'Kiến trúc tinh tế với tầm nhìn hướng biển và trung tâm thành phố Đà Nẵng',
  'Không gian phòng nghỉ, hồ bơi vô cực và nhà hàng đạt chuẩn dịch vụ 5 sao',
  'Công nghệ AI Face ID giúp check-in không chạm tại lễ tân trong 3 giây',
  'Đội ngũ chăm sóc khách hàng chuyên nghiệp và tận tâm suốt 24/7',
];

/**
 * Khu vực Giới thiệu khách sạn (Section 3.7)
 * Bố cục xen kẽ hình ảnh không gian sang trọng và nội dung thương hiệu
 */
export function AboutHotelSection() {
  return (
    <section
      id="about"
      className="bg-[#FAF8F5] py-16 sm:py-24 dark:bg-[#0B132B]/40"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Cột ảnh xen kẽ (6 cột) */}
          <RevealOnScroll className="lg:col-span-6">
            <div className="relative mx-auto max-w-xl lg:max-w-none">
              {/* Ảnh chính */}
              <div className="aspect-[4/3] overflow-hidden rounded-3xl bg-[#0B132B] shadow-2xl">
                <LuxuryImage
                  src={ABOUT_PRIMARY_IMAGE}
                  alt="Kiến trúc sang trọng của Grand Luxury Hotel"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>

              {/* Ảnh phụ lồng góc dưới phải trên tablet/desktop */}
              <div className="mt-4 overflow-hidden rounded-2xl border-4 border-white bg-[#0B132B] shadow-xl sm:absolute sm:-bottom-8 sm:-right-6 sm:mt-0 sm:w-56 md:w-64 dark:border-[#0B132B]">
                <div className="aspect-[4/3]">
                  <LuxuryImage
                    src={ABOUT_SECONDARY_IMAGE}
                    alt="Hồ bơi và không gian thư giãn tại Grand Luxury"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              {/* Thẻ điểm nhấn AI Face Check-in */}
              <div className="mt-4 inline-flex items-center gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-3 shadow-lg sm:absolute sm:-top-5 sm:left-6 sm:mt-0 dark:border-white/15 dark:bg-[#162447]">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B132B] text-[#C9A96E] dark:bg-[#C9A96E] dark:text-[#0B132B]">
                  <ScanFace className="h-5 w-5" />
                </div>
                <div>
                  <span className="block text-xs font-bold text-[#0B132B] dark:text-white">
                    AI Face Check-in
                  </span>
                  <span className="block text-[11px] text-slate-600 dark:text-stone-300">
                    Nhận diện khuôn mặt 3 giây
                  </span>
                </div>
              </div>
            </div>
          </RevealOnScroll>

          {/* Cột nội dung giới thiệu (6 cột) */}
          <RevealOnScroll delayMs={120} className="lg:col-span-6 lg:pl-4">
            <div className="space-y-6">
              <span className="inline-block text-xs font-semibold uppercase tracking-[0.26em] text-[#7D5A20] dark:text-[#C9A96E]">
                Về Grand Luxury Hotel
              </span>

              <h2 className="font-['Playfair_Display',Georgia,serif] text-3xl font-bold leading-tight text-[#0B132B] sm:text-4xl dark:text-white">
                Nơi đẳng cấp nghỉ dưỡng{' '}
                <span className="italic text-[#7D5A20] dark:text-[#E5D3B3]">
                  giao hòa
                </span>{' '}
                cùng công nghệ tương lai
              </h2>

              <p className="text-sm leading-relaxed text-slate-700 sm:text-base dark:text-stone-200">
                Grand Luxury Hotel được kiến tạo như một điểm dừng chân lý tưởng cho những vị khách tìm kiếm sự riêng tư, thanh lịch và tiện nghi hiện đại. Chúng tôi kết hợp chuẩn mực hiếu khách 5 sao cùng hệ thống nhận diện khuôn mặt AI thông minh để mỗi khoảnh khắc lưu trú đều nhẹ nhàng ngay từ giây phút đầu tiên.
              </p>

              <ul className="space-y-3 pt-1">
                {ABOUT_HIGHLIGHTS.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-slate-800 dark:text-stone-200">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7D5A20] dark:text-[#C9A96E]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to={PATHS.ROOMS}
                  className="group inline-flex items-center gap-2 rounded-full bg-[#0B132B] px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1C2B4D] dark:bg-[#C9A96E] dark:text-[#0B132B] dark:hover:bg-[#E5D3B3]"
                >
                  <span>Tìm hiểu thêm</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>

                <Link
                  to={PATHS.FACE_REGISTER}
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#7D5A20] underline-offset-4 hover:underline dark:text-[#E5D3B3]"
                >
                  <span>Đăng ký AI Face ID</span>
                </Link>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
