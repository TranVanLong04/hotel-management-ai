import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Sun, Moon, Menu, LogIn, Crown } from 'lucide-react';
import { useAuthStore } from '@stores/authStore';
import { useTheme } from '@hooks/useTheme';
import { PATHS } from '@routes/paths';
import { UserMenu } from './UserMenu';
import { MobileMenu } from './MobileMenu';

interface SectionNavItem {
  label: string;
  sectionId: string;
}

const SECTION_NAV_ITEMS: SectionNavItem[] = [
  { label: 'Dịch vụ', sectionId: 'services' },
  { label: 'Ưu đãi', sectionId: 'offers' },
  { label: 'Về chúng tôi', sectionId: 'about' },
];

/**
 * Header điều hướng chính cho khách vãng lai và khách hàng (MainLayout)
 * - Trong suốt có lớp phủ tối trên Hero Banner khi ở đầu trang chủ, chuyển sang nền sáng khi cuộn
 * - Giữ nguyên điều hướng, UserMenu, đăng nhập và chuyển đổi Dark/Light mode
 */
export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const theme = useTheme((state) => state.theme);
  const toggleTheme = useTheme((state) => state.toggleTheme);

  const isHomePage = location.pathname === PATHS.HOME;
  const isTransparent = isHomePage && !isScrolled;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  /** Cuộn mượt đến section trên trang chủ hoặc điều hướng về trang chủ kèm hash */
  const handleSectionNavigation = (sectionId: string) => {
    if (sectionId === 'contact') {
      const contactEl = document.getElementById('contact');
      if (contactEl) {
        contactEl.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }

    if (isHomePage) {
      const targetEl = document.getElementById(sectionId);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(`${PATHS.HOME}#${sectionId}`);
    }
  };

  const handleHomeClick = () => {
    if (isHomePage) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const routeLinkClass = ({ isActive }: { isActive: boolean }) =>
    `relative px-3 py-2 text-sm font-medium tracking-wide transition-colors duration-200 whitespace-nowrap after:absolute after:bottom-0.5 after:left-3 after:right-3 after:h-[1.5px] after:origin-center after:transition-transform after:duration-300 ${
      isTransparent
        ? isActive
          ? 'text-[#F3E3C3] font-semibold after:scale-x-100 after:bg-[#E5D3B3]'
          : 'text-white hover:text-[#F3E3C3] after:scale-x-0 hover:after:scale-x-100 after:bg-[#E5D3B3]'
        : isActive
          ? 'text-[#7D5A20] dark:text-[#E5D3B3] font-semibold after:scale-x-100 after:bg-[#7D5A20] dark:after:bg-[#C9A96E]'
          : 'text-slate-800 hover:text-[#7D5A20] dark:text-stone-100 dark:hover:text-[#E5D3B3] after:scale-x-0 hover:after:scale-x-100 after:bg-[#7D5A20] dark:after:bg-[#C9A96E]'
    }`;

  const sectionLinkClass = `relative px-3 py-2 text-sm font-medium tracking-wide transition-colors duration-200 whitespace-nowrap after:absolute after:bottom-0.5 after:left-3 after:right-3 after:h-[1.5px] after:origin-center after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-300 ${
    isTransparent
      ? 'text-white hover:text-[#F3E3C3] after:bg-[#E5D3B3]'
      : 'text-slate-800 hover:text-[#7D5A20] after:bg-[#7D5A20] dark:text-stone-100 dark:hover:text-[#E5D3B3] dark:after:bg-[#C9A96E]'
  }`;

  const headerPositionClass = isHomePage ? 'fixed top-0 left-0 right-0' : 'sticky top-0';
  const headerSurfaceClass = isTransparent
    ? 'border-b border-white/15 bg-gradient-to-b from-[#060B19]/90 via-[#0B132B]/75 to-[#0B132B]/55 text-white backdrop-blur-md shadow-sm'
    : 'border-b border-stone-200 bg-white/95 text-slate-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-[#0B132B]/95 dark:text-white';

  return (
    <>
      <header
        className={`${headerPositionClass} z-40 w-full transition-all duration-300 ${headerSurfaceClass}`}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Logo Grand Luxury */}
          <Link
            to={PATHS.HOME}
            onClick={handleHomeClick}
            className="flex shrink-0 items-center gap-3 transition-transform duration-200 hover:scale-[1.02]"
          >
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                isTransparent
                  ? 'border-[#C9A96E]/70 bg-[#0B132B]/75 text-[#E5D3B3] backdrop-blur-sm'
                  : 'border-[#C9A96E]/50 bg-[#0B132B] text-[#C9A96E] dark:bg-[#162447]'
              }`}
            >
              <Crown className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span
                className={`block font-['Playfair_Display',Georgia,serif] text-lg font-bold tracking-tight sm:text-xl ${
                  isTransparent ? 'text-white' : 'text-[#0B132B] dark:text-white'
                }`}
              >
                Grand Luxury
              </span>
              <span
                className={`block text-[10px] font-semibold uppercase tracking-[0.22em] ${
                  isTransparent
                    ? 'text-[#E5D3B3]'
                    : 'text-[#7D5A20] dark:text-[#C9A96E]'
                }`}
              >
                Hotel & Resort
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Điều hướng chính">
            <NavLink to={PATHS.HOME} onClick={handleHomeClick} className={routeLinkClass} end>
              Trang chủ
            </NavLink>
            <NavLink to={PATHS.ROOMS} className={routeLinkClass}>
              Phòng nghỉ
            </NavLink>
            {SECTION_NAV_ITEMS.map((item) => (
              <button
                key={item.sectionId}
                type="button"
                onClick={() => handleSectionNavigation(item.sectionId)}
                className={sectionLinkClass}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleSectionNavigation('contact')}
              className={sectionLinkClass}
            >
              Liên hệ
            </button>
          </nav>

          {/* Action buttons (Right side) */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {/* Nút chuyển đổi Dark/Light mode */}
            <button
              type="button"
              onClick={toggleTheme}
              className={`rounded-full p-2 transition-colors focus:outline-none focus:ring-2 focus:ring-[#C9A96E]/40 ${
                isTransparent
                  ? 'text-white hover:bg-white/15'
                  : 'text-slate-700 hover:bg-stone-200/80 hover:text-slate-950 dark:text-stone-200 dark:hover:bg-white/10 dark:hover:text-white'
              }`}
              aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              title={theme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-[#E5D3B3] transition-transform hover:rotate-45" />
              ) : (
                <Moon className="h-4 w-4 transition-transform hover:-rotate-12" />
              )}
            </button>

            {/* UserMenu nếu đã đăng nhập hoặc Đăng nhập + Đặt phòng ngay */}
            {isAuthenticated ? (
              <div className="flex items-center gap-2.5">
                <UserMenu isTransparent={isTransparent} />
                <Link
                  to={PATHS.ROOMS}
                  className="hidden items-center justify-center rounded-full bg-[#C9A96E] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0B132B] shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E5D3B3] sm:inline-flex"
                >
                  Đặt phòng ngay
                </Link>
              </div>
            ) : (
              <div className="hidden items-center gap-2.5 sm:flex">
                <Link
                  to={PATHS.LOGIN}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                    isTransparent
                      ? 'border border-white/50 bg-[#0B132B]/55 text-white backdrop-blur-sm hover:bg-white hover:text-[#0B132B]'
                      : 'border border-slate-300 bg-white text-slate-900 hover:bg-slate-100 dark:border-white/25 dark:bg-white/10 dark:text-white dark:hover:bg-white/20'
                  }`}
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Đăng nhập</span>
                </Link>
                <Link
                  to={PATHS.ROOMS}
                  className="inline-flex items-center justify-center rounded-full bg-[#C9A96E] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0B132B] shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E5D3B3]"
                >
                  Đặt phòng ngay
                </Link>
              </div>
            )}

            {/* Nút hamburger mở MobileMenu trên tablet & điện thoại */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className={`rounded-lg p-2 transition-colors focus:outline-none focus:ring-2 focus:ring-[#C9A96E]/40 lg:hidden ${
                isTransparent
                  ? 'text-white hover:bg-white/15'
                  : 'text-slate-900 hover:bg-stone-200/80 dark:text-stone-100 dark:hover:bg-white/10'
              }`}
              aria-label="Mở menu điều hướng di động"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Drawer menu cho mobile & tablet */}
      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onNavigateSection={handleSectionNavigation}
      />
    </>
  );
}
