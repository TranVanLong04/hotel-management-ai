import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { Calendar, Users, BedDouble, Search, AlertCircle } from 'lucide-react';
import { useRoomTypes } from '@/features/room/hooks/useRoomTypes';
import { useBookingStore } from '@stores/bookingStore';
import { PATHS } from '@routes/paths';

/**
 * Thanh tìm kiếm & đặt phòng nổi trên cạnh dưới Hero Banner
 * - Hỗ trợ date picker cho ngày nhận/trả phòng và kiểm tra ngày hợp lệ
 * - Kết nối trực tiếp danh sách loại phòng từ API và useBookingStore
 * - Điều hướng đến trang danh sách phòng kèm query parameters hiện có
 */
export function BookingSearchBar() {
  const navigate = useNavigate();
  const { data: roomTypes, loading: loadingRoomTypes } = useRoomTypes();
  const setDates = useBookingStore((state) => state.setDates);
  const setGuests = useBookingStore((state) => state.setGuests);

  const today = useMemo(() => dayjs().format('YYYY-MM-DD'), []);
  const tomorrow = useMemo(() => dayjs().add(1, 'day').format('YYYY-MM-DD'), []);

  const [checkIn, setCheckIn] = useState(today);
  const [checkOut, setCheckOut] = useState(tomorrow);
  const [guests, setGuestsCount] = useState<number>(2);
  const [roomTypeId, setRoomTypeId] = useState<string>('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const minCheckOut = useMemo(() => {
    if (!checkIn) return tomorrow;
    const nextDay = dayjs(checkIn).add(1, 'day');
    return nextDay.isValid() ? nextDay.format('YYYY-MM-DD') : tomorrow;
  }, [checkIn, tomorrow]);

  const activeRoomTypes = useMemo(
    () => roomTypes.filter((rt) => rt.is_active !== false),
    [roomTypes]
  );

  const handleCheckInChange = (value: string) => {
    setCheckIn(value);
    setValidationError(null);

    if (value && checkOut && !dayjs(checkOut).isAfter(dayjs(value))) {
      setCheckOut(dayjs(value).add(1, 'day').format('YYYY-MM-DD'));
    }
  };

  const handleCheckOutChange = (value: string) => {
    setCheckOut(value);
    setValidationError(null);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!checkIn || !checkOut) {
      setValidationError('Vui lòng chọn đầy đủ ngày nhận phòng và ngày trả phòng.');
      return;
    }

    const start = dayjs(checkIn).startOf('day');
    const end = dayjs(checkOut).startOf('day');
    const todayStart = dayjs(today).startOf('day');

    if (!start.isValid() || !end.isValid()) {
      setValidationError('Định dạng ngày không hợp lệ.');
      return;
    }

    if (start.isBefore(todayStart)) {
      setValidationError('Ngày nhận phòng không thể ở quá khứ.');
      return;
    }

    if (!end.isAfter(start)) {
      setValidationError('Ngày trả phòng phải sau ngày nhận phòng ít nhất 1 đêm.');
      return;
    }

    if (guests < 1) {
      setValidationError('Số lượng khách phải từ 1 người trở lên.');
      return;
    }

    // Lưu thông tin tìm kiếm vào bookingStore để đồng bộ luồng đặt phòng
    setDates(checkIn, checkOut);
    setGuests(guests);

    // Điều hướng đến trang danh sách phòng với filter tương ứng
    const params = new URLSearchParams();
    params.set('status', 'available');
    params.set('check_in', checkIn);
    params.set('check_out', checkOut);
    params.set('guests', String(guests));
    if (roomTypeId) {
      params.set('room_type_id', roomTypeId);
    }

    navigate(`${PATHS.ROOMS}?${params.toString()}`);
  };

  return (
    <section
      aria-label="Tìm kiếm phòng trống"
      className="relative z-20 mx-auto -mt-14 max-w-6xl px-4 sm:-mt-16 sm:px-6 lg:px-8"
    >
      <div className="rounded-2xl border border-stone-300/90 bg-white p-5 shadow-2xl shadow-[#0B132B]/15 sm:p-6 dark:border-white/15 dark:bg-[#162447]">
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
            {/* Ngày nhận phòng */}
            <div className="lg:col-span-3 lg:border-r lg:border-stone-200 lg:pr-4 dark:lg:border-white/15">
              <label
                htmlFor="hero-check-in"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-stone-100"
              >
                <Calendar className="h-4 w-4 text-[#7D5A20] dark:text-[#C9A96E]" />
                <span>Ngày nhận phòng</span>
              </label>
              <input
                id="hero-check-in"
                type="date"
                min={today}
                value={checkIn}
                onChange={(e) => handleCheckInChange(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 placeholder:text-slate-500 transition-colors [color-scheme:light] hover:border-slate-400 focus:border-[#7D5A20] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A96E]/35 dark:border-white/20 dark:bg-[#0B132B] dark:text-white dark:placeholder:text-stone-400 dark:[color-scheme:dark] dark:focus:border-[#C9A96E]"
              />
            </div>

            {/* Ngày trả phòng */}
            <div className="lg:col-span-3 lg:border-r lg:border-stone-200 lg:pr-4 dark:lg:border-white/15">
              <label
                htmlFor="hero-check-out"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-stone-100"
              >
                <Calendar className="h-4 w-4 text-[#7D5A20] dark:text-[#C9A96E]" />
                <span>Ngày trả phòng</span>
              </label>
              <input
                id="hero-check-out"
                type="date"
                min={minCheckOut}
                value={checkOut}
                onChange={(e) => handleCheckOutChange(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 placeholder:text-slate-500 transition-colors [color-scheme:light] hover:border-slate-400 focus:border-[#7D5A20] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A96E]/35 dark:border-white/20 dark:bg-[#0B132B] dark:text-white dark:placeholder:text-stone-400 dark:[color-scheme:dark] dark:focus:border-[#C9A96E]"
              />
            </div>

            {/* Số lượng khách */}
            <div className="lg:col-span-2 lg:border-r lg:border-stone-200 lg:pr-4 dark:lg:border-white/15">
              <label
                htmlFor="hero-guests"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-stone-100"
              >
                <Users className="h-4 w-4 text-[#7D5A20] dark:text-[#C9A96E]" />
                <span>Số lượng khách</span>
              </label>
              <select
                id="hero-guests"
                value={guests}
                onChange={(e) => setGuestsCount(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-400 focus:border-[#7D5A20] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A96E]/35 dark:border-white/20 dark:bg-[#0B132B] dark:text-white dark:focus:border-[#C9A96E]"
              >
                {[1, 2, 3, 4, 5, 6].map((count) => (
                  <option
                    key={count}
                    value={count}
                    className="bg-white text-slate-900 dark:bg-[#0B132B] dark:text-white"
                  >
                    {count} khách
                  </option>
                ))}
              </select>
            </div>

            {/* Loại phòng */}
            <div className="lg:col-span-2">
              <label
                htmlFor="hero-room-type"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-stone-100"
              >
                <BedDouble className="h-4 w-4 text-[#7D5A20] dark:text-[#C9A96E]" />
                <span>Loại phòng</span>
              </label>
              <select
                id="hero-room-type"
                value={roomTypeId}
                onChange={(e) => setRoomTypeId(e.target.value)}
                disabled={loadingRoomTypes}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-400 focus:border-[#7D5A20] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A96E]/35 disabled:opacity-60 dark:border-white/20 dark:bg-[#0B132B] dark:text-white dark:focus:border-[#C9A96E]"
              >
                <option value="" className="bg-white text-slate-900 dark:bg-[#0B132B] dark:text-white">
                  Tất cả loại phòng
                </option>
                {activeRoomTypes.map((type) => (
                  <option
                    key={type.id}
                    value={type.id}
                    className="bg-white text-slate-900 dark:bg-[#0B132B] dark:text-white"
                  >
                    {type.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Nút Tìm phòng — nền vàng champagne, chữ & icon tối tương phản cao */}
            <div className="sm:col-span-2 lg:col-span-2">
              <button
                type="submit"
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#C9A96E] px-5 py-3 text-sm font-bold uppercase tracking-wider text-[#0B132B] opacity-100 shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E5D3B3] focus:outline-none focus:ring-2 focus:ring-[#7D5A20]"
              >
                <Search className="h-4 w-4 shrink-0 text-[#0B132B]" />
                <span className="whitespace-nowrap text-[#0B132B]">Tìm phòng</span>
              </button>
            </div>
          </div>

          {/* Thông báo lỗi validate ngày */}
          {validationError && (
            <div
              role="alert"
              className="mt-3 flex items-center gap-2 rounded-lg bg-danger-50 px-3.5 py-2 text-xs font-medium text-danger-700 dark:bg-danger-950/60 dark:text-danger-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
