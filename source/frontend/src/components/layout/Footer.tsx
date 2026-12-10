import { Link } from 'react-router-dom';
import { Crown, MapPin, Phone, Mail, ShieldCheck, Clock, ArrowUpRight } from 'lucide-react';
import { PATHS } from '@routes/paths';

/**
 * Footer chính của website cho khách hàng và khách vãng lai
 * Thiết kế đồng bộ phong cách Luxury Hotel: xanh đen sang trọng, điểm nhấn vàng champagne
 */
export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      id="contact"
      className="border-t border-white/10 bg-[#0B132B] text-stone-200"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Cột 1: Thông tin thương hiệu */}
          <div className="space-y-5">
            <Link to={PATHS.HOME} className="inline-flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C9A96E]/50 bg-[#162447] text-[#C9A96E] shadow-sm">
                <Crown className="h-5 w-5" />
              </div>
              <div>
                <span className="block font-['Playfair_Display',Georgia,serif] text-lg font-bold tracking-tight text-white">
                  Grand Luxury Hotel
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C9A96E]">
                  Hotel & Resort 5★
                </span>
              </div>
            </Link>

            <p className="text-sm leading-relaxed text-stone-300">
              Không gian nghỉ dưỡng chuẩn 5 sao kết hợp công nghệ AI nhận diện khuôn mặt tiên tiến, mang lại trải nghiệm check-in không chạm tinh tế và riêng tư.
            </p>

            <div className="inline-flex items-center gap-2 rounded-full border border-[#C9A96E]/35 bg-white/5 px-3.5 py-1.5 text-xs text-[#E5D3B3]">
              <ShieldCheck className="h-4 w-4 text-[#C9A96E]" />
              <span>Bảo mật sinh trắc học chuẩn quốc tế</span>
            </div>
          </div>

          {/* Cột 2: Liên kết nhanh */}
          <div>
            <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A96E]">
              Liên kết nhanh
            </h3>
            <ul className="space-y-3 text-sm text-stone-200">
              <li>
                <Link
                  to={PATHS.HOME}
                  className="inline-flex items-center gap-1 transition-colors hover:text-[#E5D3B3]"
                >
                  <span>Trang chủ</span>
                </Link>
              </li>
              <li>
                <Link
                  to={PATHS.ROOMS}
                  className="inline-flex items-center gap-1 transition-colors hover:text-[#E5D3B3]"
                >
                  <span>Danh sách hạng phòng</span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
                </Link>
              </li>
              <li>
                <Link
                  to={PATHS.MY_BOOKINGS}
                  className="inline-flex items-center gap-1 transition-colors hover:text-[#E5D3B3]"
                >
                  <span>Tra cứu phòng đã đặt</span>
                </Link>
              </li>
              <li>
                <Link
                  to={PATHS.FACE_REGISTER}
                  className="inline-flex items-center gap-1 transition-colors hover:text-[#E5D3B3]"
                >
                  <span>Đăng ký Face ID nhận diện</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Cột 3: Hỗ trợ & Chính sách lưu trú */}
          <div>
            <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A96E]">
              Dịch vụ & Chính sách
            </h3>
            <ul className="space-y-3 text-sm text-stone-200">
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#C9A96E]" />
                <span>Lễ tân & Concierge 24/7</span>
              </li>
              <li className="flex items-center justify-between border-b border-white/10 pb-2 text-stone-300">
                <span>Giờ Check-in</span>
                <span className="font-medium text-white">Từ 14:00</span>
              </li>
              <li className="flex items-center justify-between border-b border-white/10 pb-2 text-stone-300">
                <span>Giờ Check-out</span>
                <span className="font-medium text-white">Trước 12:00</span>
              </li>
              <li className="flex items-center justify-between text-stone-300">
                <span>Chính sách hủy phòng</span>
                <span className="font-medium text-[#E5D3B3]">Linh hoạt</span>
              </li>
            </ul>
          </div>

          {/* Cột 4: Thông tin liên hệ */}
          <div>
            <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A96E]">
              Thông tin liên hệ
            </h3>
            <ul className="space-y-3.5 text-sm text-stone-200">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A96E]" />
                <span className="leading-relaxed">566 Núi Thành, Hải Châu, Đà Nẵng</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#C9A96E]" />
                <a
                  href="tel:02361234567"
                  className="transition-colors hover:text-[#E5D3B3]"
                >
                  (+84) 236 123 4567
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-[#C9A96E]" />
                <a
                  href="mailto:contact@grandluxuryhotel.com"
                  className="break-all transition-colors hover:text-[#E5D3B3]"
                >
                  contact@grandluxuryhotel.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Dòng copyright & đồ án tốt nghiệp */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-7 text-center text-xs text-stone-300 sm:flex-row sm:text-left">
          <p>© {currentYear} Grand Luxury Hotel Management. Tất cả quyền được bảo lưu.</p>
          <p className="text-stone-400">
            Website Quản lý Khách sạn tích hợp AI nhận diện khuôn mặt — Đại học Kiến trúc Đà Nẵng
          </p>
        </div>
      </div>
    </footer>
  );
}
