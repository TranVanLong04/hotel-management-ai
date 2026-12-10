import { Link, useNavigate } from 'react-router-dom';
import { Users, Layers, Maximize2, ArrowRight, CalendarCheck } from 'lucide-react';
import type { Room } from '@/types';
import { ROOM_STATUS_LABELS } from '@/types';
import { formatCurrency } from '@utils/format';
import { PATHS } from '@routes/paths';
import { ROOM_FALLBACK_IMAGES } from './hotelMedia';
import { LuxuryImage } from './LuxuryImage';

interface LuxuryRoomCardProps {
  room: Room;
  fallbackIndex?: number;
}

interface RoomWithOptionalArea {
  area?: number | null;
  room_size?: number | null;
}

/**
 * Thẻ phòng nghỉ cao cấp dành riêng cho Trang chủ
 * - Tách biệt rõ ảnh thực tế từ API với ảnh minh họa dự phòng
 * - Hiển thị tên phòng, loại phòng, số khách tối đa, diện tích (nếu có) hoặc tầng, giá phòng
 * - Kết nối trực tiếp tới trang chi tiết và luồng đặt phòng hiện có
 */
export function LuxuryRoomCard({ room, fallbackIndex = 0 }: LuxuryRoomCardProps) {
  const navigate = useNavigate();
  const roomType = room.room_type || room.room_types;
  const isAvailable = room.status === 'available';

  const apiImageUrl =
    room.image_url ||
    room.imageUrl ||
    room.image ||
    room.thumbnail ||
    (Array.isArray(room.images) && room.images.length > 0 ? room.images[0] : null) ||
    roomType?.image_url ||
    roomType?.imageUrl ||
    roomType?.image ||
    roomType?.thumbnail ||
    (Array.isArray(roomType?.images) && roomType?.images.length > 0 ? roomType?.images[0] : null);

  const hasRealImage = Boolean(apiImageUrl);
  const illustrativeImage = ROOM_FALLBACK_IMAGES[fallbackIndex % ROOM_FALLBACK_IMAGES.length];
  const displayImage = apiImageUrl || illustrativeImage;

  const optionalArea =
    (room as RoomWithOptionalArea).area ??
    (roomType as RoomWithOptionalArea | undefined)?.area ??
    (roomType as RoomWithOptionalArea | undefined)?.room_size ??
    null;

  const detailPath = PATHS.ROOM_DETAIL.replace(':id', room.id);
  const bookingPath = PATHS.BOOKING.replace(':id', room.id);

  const handleBookNow = () => {
    if (isAvailable) {
      navigate(bookingPath);
    }
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white transition-all duration-300 hover:-translate-y-1.5 hover:border-[#C9A96E] hover:shadow-2xl hover:shadow-[#0B132B]/10 dark:border-white/15 dark:bg-[#162447]">
      {/* Ảnh phòng */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0B132B]">
        <LuxuryImage
          src={displayImage}
          fallbackSrc={illustrativeImage}
          alt={`Phòng ${room.room_number} - ${roomType?.name ?? 'Grand Luxury'}`}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060B19]/80 via-[#0B132B]/20 to-[#060B19]/25" />

        {/* Trạng thái phòng */}
        <div className="absolute top-3.5 left-3.5">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide backdrop-blur-md ${
              isAvailable
                ? 'bg-emerald-600/95 text-white'
                : 'bg-[#0B132B]/85 text-stone-100'
            }`}
          >
            {isAvailable ? 'Sẵn sàng đặt' : ROOM_STATUS_LABELS[room.status] ?? room.status}
          </span>
        </div>

        {/* Ghi chú rõ khi sử dụng ảnh minh họa thay cho ảnh thực tế từ DB */}
        {!hasRealImage && (
          <div className="absolute top-3.5 right-3.5">
            <span className="inline-flex items-center rounded-full border border-white/30 bg-black/65 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
              Ảnh minh họa
            </span>
          </div>
        )}

        {/* Tên hạng phòng ở góc dưới ảnh */}
        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F3E3C3] drop-shadow-sm">
            {roomType?.name ?? 'Hạng phòng'}
          </span>
        </div>
      </div>

      {/* Nội dung thẻ phòng */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h3 className="font-['Playfair_Display',Georgia,serif] text-lg font-bold text-[#0B132B] transition-colors group-hover:text-[#7D5A20] dark:text-white dark:group-hover:text-[#E5D3B3]">
            Phòng {room.room_number}
            {roomType?.name ? ` — ${roomType.name}` : ''}
          </h3>

          {/* Thông số phòng: Khách tối đa, Diện tích (nếu có) hoặc Tầng */}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-700 dark:text-stone-200">
            <div className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-[#7D5A20] dark:text-[#C9A96E]" />
              <span>Tối đa {roomType?.max_guests ?? 2} khách</span>
            </div>

            {optionalArea ? (
              <div className="flex items-center gap-1.5">
                <Maximize2 className="h-3.5 w-3.5 text-[#7D5A20] dark:text-[#C9A96E]" />
                <span>{optionalArea} m²</span>
              </div>
            ) : (
              room.floor !== null && (
                <div className="flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-[#7D5A20] dark:text-[#C9A96E]" />
                  <span>Tầng {room.floor}</span>
                </div>
              )
            )}
          </div>

          {(room.description || roomType?.description) && (
            <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-stone-300">
              {room.description || roomType?.description}
            </p>
          )}
        </div>

        {/* Giá và Nút hành động */}
        <div className="mt-5 border-t border-stone-200 pt-4 dark:border-white/10">
          <div className="flex items-baseline justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-stone-300">
              Giá mỗi đêm
            </span>
            <div className="text-right">
              <span className="font-['Playfair_Display',Georgia,serif] text-lg font-bold text-[#0B132B] dark:text-[#E5D3B3]">
                {roomType?.base_price ? formatCurrency(roomType.base_price) : 'Liên hệ'}
              </span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <Link
              to={detailPath}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-xs font-semibold text-[#0B132B] transition-colors hover:border-[#0B132B]/50 hover:bg-stone-50 dark:border-white/20 dark:bg-white/5 dark:text-stone-100 dark:hover:bg-white/10"
            >
              <span>Xem chi tiết</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              disabled={!isAvailable}
              onClick={handleBookNow}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#C9A96E] px-3 py-2.5 text-xs font-bold text-[#0B132B] shadow-sm transition-all hover:bg-[#E5D3B3] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-600 dark:disabled:bg-white/10 dark:disabled:text-stone-400"
            >
              <CalendarCheck className="h-3.5 w-3.5" />
              <span>{isAvailable ? 'Đặt ngay' : 'Không trống'}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
