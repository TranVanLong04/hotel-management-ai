/**
 * Bộ sưu tập hình ảnh chất lượng cao (không watermark) cho các khu vực trên trang chủ
 * Bao gồm ảnh dự phòng cục bộ nếu ảnh từ CDN không tải được
 */
export interface ShowcaseImageItem {
  id: string;
  title: string;
  category: string;
  description: string;
  src: string;
}

export const HERO_SLIDES: ShowcaseImageItem[] = [
  {
    id: 'resort-exterior',
    title: 'Kiến trúc Resort 5 sao bên biển',
    category: 'Không gian ngoại thất',
    description: 'Quần thể nghỉ dưỡng hướng biển với hồ bơi vô cực và cảnh quan nhiệt đới riêng tư.',
    src: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1920&q=85',
  },
  {
    id: 'infinity-pool',
    title: 'Hồ bơi vô cực hoàng hôn',
    category: 'Thư giãn & Tiện ích',
    description: 'Tầm nhìn khoáng đạt ôm trọn đường chân trời, nơi thời gian chậm lại theo từng nhịp sóng.',
    src: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1920&q=85',
  },
  {
    id: 'grand-suite',
    title: 'Suite thượng hạng tràn ngập ánh sáng',
    category: 'Phòng nghỉ sang trọng',
    description: 'Nội thất tinh tuyển với cửa kính toàn cảnh, mang lại giấc ngủ sâu và sự thư thái tuyệt đối.',
    src: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1920&q=85',
  },
];

export const ROOM_FALLBACK_IMAGES: string[] = [
  'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1000&q=80',
];

export const PROMOTION_BANNER_IMAGE =
  'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1920&q=85';

export const ABOUT_PRIMARY_IMAGE =
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=85';

export const ABOUT_SECONDARY_IMAGE =
  'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=80';

export const RESORT_SPACES: ShowcaseImageItem[] = [
  {
    id: 'lobby',
    title: 'Sảnh lễ tân Grand Lobby',
    category: 'Đón tiếp & AI Check-in',
    description: 'Không gian đón tiếp đá cẩm thạch sang trọng tích hợp ki-ốt nhận diện khuôn mặt AI trong 3 giây.',
    src: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'pool',
    title: 'Hồ bơi vô cực Sky Pool',
    category: 'Nghỉ dưỡng ngoài trời',
    description: 'Làn nước xanh ngọc cùng cabana riêng tư và quầy bar phục vụ cocktail thủ công suốt cả ngày.',
    src: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'dining',
    title: 'Nhà hàng Fine Dining',
    category: 'Ẩm thực thượng hạng',
    description: 'Tinh hoa ẩm thực Á – Âu được chế biến từ nguyên liệu bản địa tươi ngon nhất.',
    src: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'spa',
    title: 'Serenity Spa & Wellness',
    category: 'Chăm sóc sức khỏe',
    description: 'Liệu trình thảo mộc, xông hơi thư giãn và phòng trị liệu yên tĩnh tách biệt khỏi nhịp sống ồn ào.',
    src: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1000&q=80',
  },
];
