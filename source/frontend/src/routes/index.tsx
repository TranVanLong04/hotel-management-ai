import { createBrowserRouter, Navigate } from 'react-router-dom';
import { MainLayout } from '@layouts/MainLayout';
import { AdminLayout } from '@layouts/AdminLayout';
import { PublicRoute } from './PublicRoute';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleRoute } from './RoleRoute';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { HomePage } from '@/pages/HomePage';
import { RoomListPage } from '@/features/room/pages/RoomListPage';
import { RoomDetailPage } from '@/features/room/pages/RoomDetailPage';
import { BookingPage } from '@/features/booking/pages/BookingPage';
import { MyBookingsPage } from '@/features/booking/pages/MyBookingsPage';
import { BookingDetailPage } from '@/features/booking/pages/BookingDetailPage';
import { PaymentPage } from '@/features/payment/pages/PaymentPage';
import { PaypalCallbackPage } from '@/features/payment/pages/PaypalCallbackPage';
import { MomoCallbackPage } from '@/features/payment/pages/MomoCallbackPage';
import { VnpayCallbackPage } from '@/features/payment/pages/VnpayCallbackPage';
import { FaceRegisterPage } from '@/features/face/pages/FaceRegisterPage';
import { ProfilePage } from '@/features/profile/pages/ProfilePage';
import { CheckinPage } from '@/features/checkin/pages/CheckinPage';
import { CheckoutPage } from '@/features/checkout/pages/CheckoutPage';
import { AiComparisonPage } from '@/features/ai-comparison/pages/AiComparisonPage';
import { ChatbotEvaluationPage } from '@/features/chatbot-evaluation/pages/ChatbotEvaluationPage';
import { ManageServicesPage } from '@/features/admin/services/pages/ManageServicesPage';
import { DashboardPage } from '@/pages/admin/DashboardPage';
import { ManageBookingsPage } from '@/pages/admin/ManageBookingsPage';
import { ManageRoomsPage } from '@/pages/admin/ManageRoomsPage';
import { ManageRoomTypesPage } from '@/pages/admin/ManageRoomTypesPage';
import { ManageUsersPage } from '@/pages/admin/ManageUsersPage';
import { ReportPage } from '@/pages/admin/ReportPage';
import { SettingsPage } from '@/pages/admin/SettingsPage';
import { AdminAssistantPage } from '@/pages/admin/AdminAssistantPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ForbiddenPage } from '@/pages/ForbiddenPage';
import { PATHS } from './paths';


/**
 * Cấu hình toàn bộ hệ thống Routes của ứng dụng
 * - MainLayout: Dành cho các trang công khai & khách hàng (Home, Rooms, RoomDetail, Bookings, Profile)
 * - AdminLayout: Dành cho trang quản trị & lễ tân (Staff, Admin)
 * - PublicRoute: Chặn user đã login vào các trang auth (Login, Register)
 * - RoleRoute & ProtectedRoute: Bảo vệ các trang nhạy cảm theo phân quyền
 */
export const router = createBrowserRouter([
  // === Layout chính (Khách vãng lai & Khách hàng) ===
  {
    path: PATHS.HOME,
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      // Danh sách phòng nghỉ (Phase 4)
      {
        path: PATHS.ROOMS,
        element: <RoomListPage />,
      },
      // Chi tiết phòng nghỉ (Phase 4)
      {
        path: PATHS.ROOM_DETAIL,
        element: <RoomDetailPage />,
      },
      // Kết quả thanh toán PayPal, MoMo & VNPay (Public Callback return)
      {
        path: PATHS.PAYMENT_PAYPAL_CALLBACK,
        element: <PaypalCallbackPage />,
      },
      {
        path: PATHS.PAYMENT_MOMO_CALLBACK,
        element: <MomoCallbackPage />,
      },
      {
        path: PATHS.PAYMENT_VNPAY_CALLBACK,
        element: <VnpayCallbackPage />,
      },
      // Các trang yêu cầu khách hàng đăng nhập
      {
        element: <ProtectedRoute />,
        children: [
          // Đặt phòng (Phase 5)
          {
            path: PATHS.BOOKING,
            element: <BookingPage />,
          },
          // Thanh toán trực tuyến (MoMo / VNPay)
          {
            path: PATHS.PAYMENT,
            element: <PaymentPage />,
          },
          // Đăng ký khuôn mặt AI
          {
            path: PATHS.FACE_REGISTER,
            element: <FaceRegisterPage />,
          },
          // Danh sách đặt phòng cá nhân
          {
            path: PATHS.MY_BOOKINGS,
            element: <MyBookingsPage />,
          },
          // Chi tiết tiến trình đơn đặt phòng
          {
            path: PATHS.BOOKING_DETAIL,
            element: <BookingDetailPage />,
          },
          // Hồ sơ cá nhân khách hàng (Feature 02)
          {
            path: PATHS.MY_PROFILE,
            element: (
              <RoleRoute allowedRoles={['customer']}>
                <ProfilePage />
              </RoleRoute>
            ),
          },
        ],
      },
    ],
  },

  // === Xác thực tài khoản (Chỉ dành cho người chưa đăng nhập) ===
  {
    path: PATHS.LOGIN,
    element: (
      <PublicRoute>
        <LoginPage />
      </PublicRoute>
    ),
  },
  {
    path: PATHS.REGISTER,
    element: (
      <PublicRoute>
        <RegisterPage />
      </PublicRoute>
    ),
  },

  // === Layout Quản trị & Lễ tân (Staff & Admin) ===
  {
    element: <RoleRoute allowedRoles={['admin', 'staff']} />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          // Route chuyển hướng mặc định cho staff/admin
          {
            path: '/admin',
            element: <Navigate to={PATHS.ADMIN_DASHBOARD} replace />,
          },
          {
            path: '/staff',
            element: <Navigate to={PATHS.STAFF_CHECKIN} replace />,
          },

          // Nghiệp vụ Admin (8 Pages)
          {
            path: PATHS.ADMIN_DASHBOARD,
            element: (
              <RoleRoute allowedRoles={['admin']}>
                <DashboardPage />
              </RoleRoute>
            ),
          },
          {
            path: PATHS.ADMIN_BOOKINGS,
            element: (
              <RoleRoute allowedRoles={['admin']}>
                <ManageBookingsPage />
              </RoleRoute>
            ),
          },
          {
            path: PATHS.ADMIN_ROOMS,
            element: (
              <RoleRoute allowedRoles={['admin']}>
                <ManageRoomsPage />
              </RoleRoute>
            ),
          },
          {
            path: PATHS.ADMIN_ROOM_TYPES,
            element: (
              <RoleRoute allowedRoles={['admin']}>
                <ManageRoomTypesPage />
              </RoleRoute>
            ),
          },
          {
            path: PATHS.ADMIN_SERVICES,
            element: (
              <RoleRoute allowedRoles={['admin']}>
                <ManageServicesPage />
              </RoleRoute>
            ),
          },
          {
            path: PATHS.ADMIN_USERS,
            element: (
              <RoleRoute allowedRoles={['admin']}>
                <ManageUsersPage />
              </RoleRoute>
            ),
          },
          {
            path: PATHS.ADMIN_REPORTS,
            element: (
              <RoleRoute allowedRoles={['admin']}>
                <ReportPage />
              </RoleRoute>
            ),
          },
          {
            path: PATHS.ADMIN_SETTINGS,
            element: (
              <RoleRoute allowedRoles={['admin']}>
                <SettingsPage />
              </RoleRoute>
            ),
          },
          {
            path: PATHS.ADMIN_AI_COMPARISON,
            element: (
              <RoleRoute allowedRoles={['admin']}>
                <AiComparisonPage />
              </RoleRoute>
            ),
          },
          {
            path: PATHS.ADMIN_CHATBOT_EVALUATION,
            element: (
              <RoleRoute allowedRoles={['admin']}>
                <ChatbotEvaluationPage />
              </RoleRoute>
            ),
          },
          {
            path: PATHS.ADMIN_AI_ASSISTANT,
            element: (
              <RoleRoute allowedRoles={['admin']}>
                <AdminAssistantPage />
              </RoleRoute>
            ),
          },

          // Nghiệp vụ Lễ tân (Staff & Admin)
          {
            path: PATHS.STAFF_CHECKIN,
            element: <CheckinPage />,
          },
          {
            path: PATHS.CHECKOUT,
            element: <CheckoutPage />,
          },
          {
            path: PATHS.STAFF_CHECKOUT,
            element: <CheckoutPage />,
          },
          {
            path: PATHS.STAFF_BOOKINGS,
            element: <ManageBookingsPage />,
          },
        ],
      },
    ],
  },

  // === Error Pages ===
  {
    path: PATHS.FORBIDDEN,
    element: <ForbiddenPage />,
  },
  {
    path: PATHS.NOT_FOUND,
    element: <NotFoundPage />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
