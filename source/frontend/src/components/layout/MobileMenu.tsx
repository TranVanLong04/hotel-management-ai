import { useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  X,
  Home,
  BedDouble,
  Calendar,
  ScanFace,
  LayoutDashboard,
  Briefcase,
  User as UserIcon,
  Sun,
  Moon,
  LogIn,
  UserPlus,
  LogOut,
  Sparkles,
  Tag,
  Info,
  Phone,
  Crown,
} from 'lucide-react';
import { useAuthStore } from '@stores/authStore';
import { useAuthActions } from '@/features/auth/hooks/useAuthActions';
import { useTheme } from '@hooks/useTheme';
import { PATHS } from '@routes/paths';
import { ROLE_LABELS } from '@/types';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateSection?: (sectionId: string) => void;
}

/**
 * Menu ngăn kéo (drawer) điều hướng dành cho thiết bị di động & máy tính bảng
 * Bao gồm các liên kết trang, mục nội dung trang chủ, thông tin tài khoản, chuyển đổi theme và đăng xuất
 */
export function MobileMenu({ isOpen, onClose, onNavigateSection }: MobileMenuProps) {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { handleLogout } = useAuthActions();
  const theme = useTheme((state) => state.theme);
  const toggleTheme = useTheme((state) => state.toggleTheme);

  // Khóa cuộn trang khi menu mobile đang mở
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Đóng khi nhấn phím ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const handleLogoutClick = async () => {
    onClose();
    await handleLogout();
  };

  const handleSectionClick = (sectionId: string) => {
    onClose();
    onNavigateSection?.(sectionId);
  };

  const navItemClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#C9A96E]/20 text-[#0B132B] dark:bg-[#C9A96E]/15 dark:text-[#E5D3B3] font-semibold'
        : 'text-slate-800 hover:bg-stone-200/70 dark:text-stone-100 dark:hover:bg-white/10'
    }`;

  const sectionButtonClass =
    'flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-stone-200/70 dark:text-stone-100 dark:hover:bg-white/10';

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Lớp nền mờ backdrop */}
      <div
        className="fixed inset-0 bg-[#0B132B]/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer content */}
      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xs flex-col bg-[#FAF8F5] shadow-2xl transition-transform dark:bg-[#0B132B]">
        {/* Header của Drawer */}
        <div className="flex items-center justify-between border-b border-stone-200 px-4 py-4 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B132B] text-[#C9A96E] dark:bg-[#162447]">
              <Crown className="h-4 w-4" />
            </div>
            <div>
              <span className="block font-['Playfair_Display',Georgia,serif] text-base font-bold text-[#0B132B] dark:text-white">
                Grand Luxury
              </span>
              <span className="block text-[9px] font-semibold uppercase tracking-[0.2em] text-[#7D5A20] dark:text-[#C9A96E]">
                Hotel & Resort
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-600 hover:bg-stone-200/70 hover:text-slate-900 dark:text-stone-300 dark:hover:bg-white/10 dark:hover:text-white"
            aria-label="Đóng menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Thông tin User nếu đã đăng nhập */}
        {isAuthenticated && user && (
          <div className="border-b border-stone-200 bg-white/80 p-4 dark:border-white/10 dark:bg-white/5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#C9A96E] font-bold text-[#0B132B]">
                {user.full_name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#0B132B] dark:text-white">
                  {user.full_name}
                </p>
                <p className="truncate text-xs text-slate-600 dark:text-stone-300">
                  {user.email}
                </p>
                <span className="mt-1 inline-block rounded bg-[#C9A96E]/25 px-2 py-0.5 text-[11px] font-semibold text-[#7D5A20] dark:text-[#E5D3B3]">
                  {ROLE_LABELS[user.role]}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Danh sách liên kết điều hướng */}
        <div className="flex-1 overflow-y-auto px-3 py-4">
          <nav className="space-y-1">
            <NavLink to={PATHS.HOME} onClick={onClose} className={navItemClass} end>
              <Home className="h-4 w-4 text-[#7D5A20] dark:text-[#C9A96E]" />
              <span>Trang chủ</span>
            </NavLink>

            <NavLink to={PATHS.ROOMS} onClick={onClose} className={navItemClass}>
              <BedDouble className="h-4 w-4 text-[#7D5A20] dark:text-[#C9A96E]" />
              <span>Phòng nghỉ</span>
            </NavLink>

            <button
              type="button"
              onClick={() => handleSectionClick('services')}
              className={sectionButtonClass}
            >
              <Sparkles className="h-4 w-4 text-[#7D5A20] dark:text-[#C9A96E]" />
              <span>Dịch vụ</span>
            </button>

            <button
              type="button"
              onClick={() => handleSectionClick('offers')}
              className={sectionButtonClass}
            >
              <Tag className="h-4 w-4 text-[#7D5A20] dark:text-[#C9A96E]" />
              <span>Ưu đãi</span>
            </button>

            <button
              type="button"
              onClick={() => handleSectionClick('about')}
              className={sectionButtonClass}
            >
              <Info className="h-4 w-4 text-[#7D5A20] dark:text-[#C9A96E]" />
              <span>Về chúng tôi</span>
            </button>

            <button
              type="button"
              onClick={() => handleSectionClick('contact')}
              className={sectionButtonClass}
            >
              <Phone className="h-4 w-4 text-[#7D5A20] dark:text-[#C9A96E]" />
              <span>Liên hệ</span>
            </button>

            {/* Menu cho Customer */}
            {isAuthenticated && user?.role === 'customer' && (
              <div className="mt-3 border-t border-stone-200 pt-3 dark:border-white/10">
                <NavLink to={PATHS.MY_BOOKINGS} onClick={onClose} className={navItemClass}>
                  <Calendar className="h-4 w-4" />
                  <span>Lịch sử đặt phòng</span>
                </NavLink>
                <NavLink to={PATHS.FACE_REGISTER} onClick={onClose} className={navItemClass}>
                  <ScanFace className="h-4 w-4" />
                  <span>Đăng ký khuôn mặt</span>
                </NavLink>
                <NavLink to={PATHS.MY_PROFILE} onClick={onClose} className={navItemClass}>
                  <UserIcon className="h-4 w-4" />
                  <span>Thông tin cá nhân</span>
                </NavLink>
              </div>
            )}

            {/* Menu cho Admin */}
            {isAuthenticated && user?.role === 'admin' && (
              <NavLink to={PATHS.ADMIN_DASHBOARD} onClick={onClose} className={navItemClass}>
                <LayoutDashboard className="h-4 w-4 text-[#7D5A20] dark:text-[#C9A96E]" />
                <span className="font-semibold">Trang quản trị (Admin)</span>
              </NavLink>
            )}

            {/* Menu cho Staff */}
            {isAuthenticated && user?.role === 'staff' && (
              <NavLink to={PATHS.STAFF_CHECKIN} onClick={onClose} className={navItemClass}>
                <Briefcase className="h-4 w-4 text-[#7D5A20] dark:text-[#C9A96E]" />
                <span className="font-semibold">Trang lễ tân (Staff)</span>
              </NavLink>
            )}
          </nav>

          {/* CTA Đặt phòng ngay */}
          <div className="mt-5 px-1">
            <Link
              to={PATHS.ROOMS}
              onClick={onClose}
              className="flex w-full items-center justify-center rounded-full bg-[#C9A96E] px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#0B132B] shadow-md transition-colors hover:bg-[#E5D3B3]"
            >
              Đặt phòng ngay
            </Link>
          </div>
        </div>

        {/* Footer của Drawer (Theme toggle + Auth buttons) */}
        <div className="border-t border-stone-200 p-4 dark:border-white/10">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex w-full items-center justify-between rounded-xl bg-stone-200/80 px-3.5 py-2.5 text-sm font-medium text-[#0B132B] transition-colors hover:bg-stone-300/70 dark:bg-white/10 dark:text-stone-100 dark:hover:bg-white/15"
          >
            <span className="flex items-center gap-2">
              {theme === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              <span>{theme === 'dark' ? 'Giao diện tối' : 'Giao diện sáng'}</span>
            </span>
            <span className="text-xs text-slate-600 dark:text-stone-300">Đổi</span>
          </button>

          {!isAuthenticated ? (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link
                to={PATHS.LOGIN}
                onClick={onClose}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white py-2.5 text-xs font-semibold text-[#0B132B] hover:bg-stone-50 dark:border-white/20 dark:bg-white/5 dark:text-white"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Đăng nhập</span>
              </Link>
              <Link
                to={PATHS.REGISTER}
                onClick={onClose}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B132B] py-2.5 text-xs font-semibold text-white hover:bg-[#162447] dark:bg-[#C9A96E] dark:text-[#0B132B]"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Đăng ký</span>
              </Link>
            </div>
          ) : (
            <div className="mt-3">
              <button
                type="button"
                onClick={handleLogoutClick}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-danger-50 px-3 py-2.5 text-sm font-medium text-danger-600 transition-colors hover:bg-danger-100 dark:bg-danger-950/40 dark:text-danger-400"
              >
                <LogOut className="h-4 w-4" />
                <span>Đăng xuất</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
