import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BedDouble, AlertCircle, RotateCcw } from 'lucide-react';
import { useRooms } from '@/features/room/hooks/useRooms';
import { PATHS } from '@routes/paths';
import { LuxuryRoomCard } from './LuxuryRoomCard';
import { RevealOnScroll } from './RevealOnScroll';

/**
 * Khu vực Phòng nghỉ nổi bật trên Trang chủ
 * - Lấy dữ liệu phòng thật từ API (useRooms)
 * - Ưu tiên hiển thị các phòng đang hoạt động (is_active) và sẵn sàng đặt (available)
 * - Hiển thị tối đa 4 phòng trên desktop, 2 trên tablet, 1 trên mobile
 */
export function FeaturedRoomsSection() {
  const {
    data: rooms,
    loading,
    error,
    refetch,
  } = useRooms({
    page: 1,
    limit: 12,
  });

  // Ưu tiên phòng active và available lên đầu, giới hạn 4 phòng nổi bật
  const featuredRooms = useMemo(() => {
    const activeRooms = rooms.filter((room) => room.is_active !== false);
    const sorted = [...activeRooms].sort((a, b) => {
      const aAvailable = a.status === 'available' ? 0 : 1;
      const bAvailable = b.status === 'available' ? 0 : 1;
      return aAvailable - bAvailable;
    });
    return sorted.slice(0, 4);
  }, [rooms]);

  return (
    <section
      id="featured-rooms"
      className="bg-[#FAF8F5] py-16 sm:py-20 dark:bg-[#0B132B]/40"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-[0.26em] text-[#7D5A20] dark:text-[#C9A96E]">
                Không gian lưu trú
              </span>
              <h2 className="mt-2 font-['Playfair_Display',Georgia,serif] text-3xl font-bold tracking-tight text-[#0B132B] sm:text-4xl dark:text-white">
                Phòng nghỉ nổi bật
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-stone-300">
                Tuyển chọn các hạng phòng đang mở đặt với nội thất tinh tế và tiện nghi chuẩn 5 sao.
              </p>
            </div>

            <Link
              to={PATHS.ROOMS}
              className="group inline-flex items-center gap-2 self-start rounded-full border border-[#0B132B]/25 bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#0B132B] transition-all hover:border-[#C9A96E] hover:bg-[#0B132B] hover:text-white sm:self-auto dark:border-white/20 dark:bg-white/10 dark:text-white dark:hover:bg-[#C9A96E] dark:hover:text-[#0B132B]"
            >
              <span>Xem tất cả phòng</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </RevealOnScroll>

        {/* Trạng thái Loading */}
        {loading && (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="animate-pulse overflow-hidden rounded-2xl border border-stone-200 bg-white dark:border-white/10 dark:bg-[#162447]"
              >
                <div className="aspect-[4/3] w-full bg-stone-200 dark:bg-white/10" />
                <div className="space-y-3 p-5">
                  <div className="h-5 w-3/4 rounded bg-stone-200 dark:bg-white/10" />
                  <div className="h-3.5 w-1/2 rounded bg-stone-200 dark:bg-white/10" />
                  <div className="h-10 rounded bg-stone-100 dark:bg-white/5" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Trạng thái Lỗi API */}
        {!loading && error && (
          <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-danger-300 bg-white p-10 text-center dark:border-danger-900/60 dark:bg-[#162447]">
            <AlertCircle className="h-10 w-10 text-danger-500" />
            <h3 className="mt-3 font-['Playfair_Display',Georgia,serif] text-xl font-bold text-[#0B132B] dark:text-white">
              Chưa thể tải danh sách phòng
            </h3>
            <p className="mt-1 max-w-md text-sm text-slate-600 dark:text-stone-300">
              {error}
            </p>
            <button
              type="button"
              onClick={refetch}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#0B132B] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1C2B4D] dark:bg-[#C9A96E] dark:text-[#0B132B]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Thử lại</span>
            </button>
          </div>
        )}

        {/* Trạng thái Empty khi chưa có dữ liệu phòng từ DB */}
        {!loading && !error && featuredRooms.length === 0 && (
          <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center dark:border-white/15 dark:bg-[#162447]">
            <BedDouble className="h-10 w-10 text-[#C9A96E]" />
            <h3 className="mt-3 font-['Playfair_Display',Georgia,serif] text-xl font-bold text-[#0B132B] dark:text-white">
              Hiện chưa có phòng khả dụng
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-stone-300">
              Vui lòng kiểm tra lại sau hoặc xem toàn bộ danh sách phòng để tìm thời gian lưu trú phù hợp.
            </p>
            <Link
              to={PATHS.ROOMS}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#C9A96E] px-5 py-2.5 text-xs font-bold text-[#0B132B] transition-colors hover:bg-[#E5D3B3]"
            >
              <span>Đến trang danh sách phòng</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        {/* Grid 4 phòng trên desktop, 2 trên tablet, 1 trên mobile */}
        {!loading && !error && featuredRooms.length > 0 && (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
            {featuredRooms.map((room, index) => (
              <RevealOnScroll key={room.id} delayMs={index * 90}>
                <LuxuryRoomCard room={room} fallbackIndex={index} />
              </RevealOnScroll>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
