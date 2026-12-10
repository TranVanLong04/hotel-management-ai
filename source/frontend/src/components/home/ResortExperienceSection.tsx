import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { serviceApi } from '@/api/service.api';
import type { Service } from '@/types';
import { formatCurrency } from '@utils/format';
import { RESORT_SPACES } from './hotelMedia';
import { LuxuryImage } from './LuxuryImage';
import { RevealOnScroll } from './RevealOnScroll';

/**
 * Khu vực Dịch vụ & Không gian nghỉ dưỡng 5 sao
 * - Trưng bày không gian hồ bơi vô cực, nhà hàng, spa, sảnh lễ tân AI
 * - Kết nối API /api/services để hiển thị các dịch vụ thực tế đang hoạt động (nếu có)
 */
export function ResortExperienceSection() {
  const [services, setServices] = useState<Service[]>([]);

  useEffect(() => {
    let isMounted = true;

    const loadServices = async () => {
      try {
        const res = await serviceApi.list({ is_active: true });
        if (isMounted && Array.isArray(res.data)) {
          setServices(res.data.filter((item) => item.is_active !== false).slice(0, 6));
        }
      } catch {
        // Bỏ qua âm thầm nếu backend chưa sẵn sàng; phần không gian nghỉ dưỡng vẫn hiển thị đầy đủ
      }
    };

    loadServices();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section
      id="services"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
    >
      <RevealOnScroll>
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.26em] text-[#7D5A20] dark:text-[#C9A96E]">
            Dịch vụ & Tiện nghi
          </span>
          <h2 className="mt-2 font-['Playfair_Display',Georgia,serif] text-3xl font-bold tracking-tight text-[#0B132B] sm:text-4xl dark:text-white">
            Trải nghiệm nghỉ dưỡng trọn vẹn
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-stone-300">
            Từ sảnh đón tiếp sang trọng đến hồ bơi vô cực, nhà hàng ẩm thực và không gian spa thư thái.
          </p>
        </div>
      </RevealOnScroll>

      {/* Grid 4 không gian dịch vụ với ảnh thực tế */}
      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {RESORT_SPACES.map((space, index) => (
          <RevealOnScroll key={space.id} delayMs={index * 90}>
            <div className="group relative h-80 overflow-hidden rounded-2xl bg-[#0B132B] shadow-lg">
              <LuxuryImage
                src={space.src}
                alt={space.title}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060B19]/95 via-[#0B132B]/55 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#F3E3C3]">
                  {space.category}
                </span>
                <h3 className="mt-1 font-['Playfair_Display',Georgia,serif] text-xl font-bold text-white">
                  {space.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-100">
                  {space.description}
                </p>
              </div>
            </div>
          </RevealOnScroll>
        ))}
      </div>

      {/* Danh mục dịch vụ thực tế từ hệ thống (chỉ hiển thị khi API có dữ liệu) */}
      {services.length > 0 && (
        <RevealOnScroll delayMs={120}>
          <div className="mt-12 rounded-3xl border border-stone-200/90 bg-[#FAF8F5] p-6 sm:p-8 dark:border-white/15 dark:bg-[#162447]">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-4 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-5 w-5 text-[#7D5A20] dark:text-[#C9A96E]" />
                <h3 className="font-['Playfair_Display',Georgia,serif] text-xl font-bold text-[#0B132B] dark:text-white">
                  Dịch vụ đi kèm tại khách sạn
                </h3>
              </div>
              <span className="text-xs font-medium text-slate-600 dark:text-stone-300">
                Đặt trực tiếp trong quá trình lưu trú
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-4 transition-colors hover:border-[#C9A96E] dark:border-white/10 dark:bg-[#0B132B]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="font-semibold text-[#0B132B] dark:text-white">
                        {service.name}
                      </h4>
                      <span className="shrink-0 text-sm font-bold text-[#7D5A20] dark:text-[#E5D3B3]">
                        {formatCurrency(service.price)}
                        <span className="text-xs font-normal text-slate-600 dark:text-stone-300">
                          /{service.unit}
                        </span>
                      </span>
                    </div>
                    {service.description && (
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-stone-300">
                        {service.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </RevealOnScroll>
      )}
    </section>
  );
}
