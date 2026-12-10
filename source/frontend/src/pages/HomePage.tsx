import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { HeroSection } from '@components/home/HeroSection';
import { BookingSearchBar } from '@components/home/BookingSearchBar';
import { HotelFeaturesSection } from '@components/home/HotelFeaturesSection';
import { FeaturedRoomsSection } from '@components/home/FeaturedRoomsSection';
import { PromotionBannerSection } from '@components/home/PromotionBannerSection';
import { ResortExperienceSection } from '@components/home/ResortExperienceSection';
import { AboutHotelSection } from '@components/home/AboutHotelSection';

/**
 * Trang chủ chính của Grand Luxury Hotel (hiển thị trong MainLayout)
 * Gồm đầy đủ các khu vực: Hero Banner, Booking Search, Tiện ích nổi bật,
 * Phòng nghỉ nổi bật, Banner ưu đãi, Dịch vụ & Không gian, Giới thiệu khách sạn.
 */
export function HomePage() {
  const { hash } = useLocation();

  // Hỗ trợ cuộn mượt tới các mục (#services, #offers, #about, #contact) khi điều hướng từ trang khác
  useEffect(() => {
    if (!hash) return;
    const sectionId = hash.replace('#', '');
    const timer = window.setTimeout(() => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);

    return () => window.clearTimeout(timer);
  }, [hash]);

  return (
    <div className="bg-white dark:bg-[#0B132B]">
      {/* 3.2 Hero Banner */}
      <HeroSection />

      {/* 3.3 Booking Search Bar nổi trên cạnh dưới Hero */}
      <BookingSearchBar />

      {/* 3.4 Hotel Features — 4 tiện ích nổi bật */}
      <HotelFeaturesSection />

      {/* 3.5 Featured Rooms — Các loại phòng nổi bật từ API */}
      <FeaturedRoomsSection />

      {/* 3.6 Promotion Banner — Banner quảng bá & ưu đãi */}
      <PromotionBannerSection />

      {/* Không gian & Dịch vụ nghỉ dưỡng */}
      <ResortExperienceSection />

      {/* 3.7 About Hotel — Giới thiệu thương hiệu Grand Luxury */}
      <AboutHotelSection />
    </div>
  );
}
