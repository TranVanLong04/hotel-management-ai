import { MapPin, Crown, Headphones, ShieldCheck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { RevealOnScroll } from './RevealOnScroll';

interface FeatureItem {
  id: string;
  icon: LucideIcon;
  title: string;
  description: string;
}

const HOTEL_FEATURES: FeatureItem[] = [
  {
    id: 'location',
    icon: MapPin,
    title: 'Vị trí đắc địa',
    description:
      'Tọa lạc tại trung tâm Hải Châu, Đà Nẵng — thuận tiện kết nối bãi biển Mỹ Khê, sân bay quốc tế và các điểm tham quan nổi tiếng.',
  },
  {
    id: 'luxury-service',
    icon: Crown,
    title: 'Dịch vụ đẳng cấp',
    description:
      'Hệ thống phòng nghỉ 5 sao, hồ bơi vô cực, ẩm thực tinh hoa cùng công nghệ AI Face ID giúp check-in không chạm chỉ trong 3 giây.',
  },
  {
    id: 'support',
    icon: Headphones,
    title: 'Hỗ trợ khách hàng',
    description:
      'Đội ngũ lễ tân chuyên nghiệp và trợ lý AI trực tuyến hoạt động 24/7, sẵn sàng đồng hành trong suốt kỳ nghỉ của quý khách.',
  },
  {
    id: 'secure-payment',
    icon: ShieldCheck,
    title: 'Thanh toán an toàn',
    description:
      'Tích hợp thanh toán trực tuyến bảo mật chuẩn quốc tế qua VNPay, MoMo và PayPal với xác nhận đặt phòng tức thì.',
  },
];

/**
 * Khu vực giới thiệu 4 tiện ích nổi bật của khách sạn
 */
export function HotelFeaturesSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <RevealOnScroll>
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.26em] text-[#7D5A20] dark:text-[#C9A96E]">
            Chuẩn mực 5 sao
          </span>
          <h2 className="mt-2 font-['Playfair_Display',Georgia,serif] text-3xl font-bold tracking-tight text-[#0B132B] sm:text-4xl dark:text-white">
            Đặc quyền dành riêng cho quý khách
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-stone-300">
            Mỗi chi tiết tại Grand Luxury Hotel đều được chăm chút để kỳ nghỉ của bạn trở thành kỷ niệm trọn vẹn.
          </p>
        </div>
      </RevealOnScroll>

      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {HOTEL_FEATURES.map((feature, index) => {
          const IconComponent = feature.icon;
          return (
            <RevealOnScroll key={feature.id} delayMs={index * 90}>
              <div className="group h-full rounded-2xl border border-stone-200/90 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#C9A96E] hover:shadow-xl hover:shadow-[#0B132B]/5 dark:border-white/15 dark:bg-[#162447]">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#FAF8F5] text-[#7D5A20] transition-colors duration-300 group-hover:bg-[#0B132B] group-hover:text-[#C9A96E] dark:bg-white/10 dark:text-[#C9A96E] dark:group-hover:bg-[#C9A96E] dark:group-hover:text-[#0B132B]">
                  <IconComponent className="h-6 w-6" />
                </div>
                <h3 className="font-['Playfair_Display',Georgia,serif] text-lg font-bold text-[#0B132B] dark:text-white">
                  {feature.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-stone-300">
                  {feature.description}
                </p>
              </div>
            </RevealOnScroll>
          );
        })}
      </div>
    </section>
  );
}
