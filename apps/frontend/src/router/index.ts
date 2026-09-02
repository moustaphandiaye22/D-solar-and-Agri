import { createRouter, createWebHistory } from 'vue-router';
import HomePage from '../views/public/HomePage.vue';
import ProductListPage from '../views/public/ProductListPage.vue';
import PreamblePage from '../views/public/PreamblePage.vue';
import ProductDetailPage from '../views/public/ProductDetailPage.vue';
import RealisationsPage from '../views/public/RealisationsPage.vue';
import LoginPage from '../views/public/LoginPage.vue';
import ForgotPasswordPage from '../views/public/ForgotPasswordPage.vue';
import RegisterPage from '../views/public/RegisterPage.vue';
import ResetPasswordPage from '../views/public/ResetPasswordPage.vue';
import ContactPage from '../views/public/ContactPage.vue';
import LegalPrivacyPage from '../views/public/LegalPrivacyPage.vue';
import LegalTermsPage from '../views/public/LegalTermsPage.vue';
import LegalNoticesPage from '../views/public/LegalNoticesPage.vue';
import NotFoundPage from '../views/public/NotFoundPage.vue';
import UserDashboardPage from '../views/client/UserDashboardPage.vue';
import CartPage from '../views/client/CartPage.vue';
import OrdersHistoryPage from '../views/client/OrdersHistoryPage.vue';
import ProfilePage from '../views/client/ProfilePage.vue';
import AdminDashboardPage from '../views/admin/AdminDashboardPage.vue';
import AdminOrdersPage from '../views/admin/AdminOrdersPage.vue';
import AdminPaymentsPage from '../views/admin/AdminPaymentsPage.vue';
import AdminUsersPage from '../views/admin/AdminUsersPage.vue';
import AdminContactPage from '../views/admin/AdminContactPage.vue';
import AdminRealisationsPage from '../views/admin/AdminRealisationsPage.vue';
import AdminSettingsPage from '../views/admin/AdminSettingsPage.vue';
import FavoritesPage from '../views/client/FavoritesPage.vue';
import NotificationsPage from '../views/client/NotificationsPage.vue';
import { getStorageItem, readStorageJson, STORAGE_KEYS } from '../lib/storage';

const routes = [
  // Public
  { path: '/', component: HomePage },
  { path: '/preambule', component: PreamblePage },
  { path: '/product', redirect: '/products' },
  {
    path: '/product/:id',
    redirect: (to: { params: Record<string, string | string[] | undefined> }) =>
      `/products/${String(to.params.id ?? '')}`,
  },
  { path: '/products', component: ProductListPage },
  { path: '/products/:id', component: ProductDetailPage },
  { path: '/realisations', component: RealisationsPage },
  { path: '/contact', component: ContactPage },
  { path: '/privacy', component: LegalPrivacyPage },
  { path: '/terms', component: LegalTermsPage },
  { path: '/legal', component: LegalNoticesPage },

  // Auth
  { path: '/login', component: LoginPage, meta: { guestOnly: true } },
  { path: '/forgot-password', component: ForgotPasswordPage, meta: { guestOnly: true } },
  { path: '/register', component: RegisterPage, meta: { guestOnly: true } },
  { path: '/reset-password', component: ResetPasswordPage, meta: { guestOnly: true } },

  // Client (protected)
  { path: '/dashboard', component: UserDashboardPage, meta: { requiresAuth: true } },
  { path: '/cart', component: CartPage, meta: { requiresAuth: true } },
  { path: '/orders', component: OrdersHistoryPage, meta: { requiresAuth: true } },
  { path: '/profile', component: ProfilePage, meta: { requiresAuth: true } },
  { path: '/favorites', component: FavoritesPage, meta: { requiresAuth: true } },
  { path: '/notifications', component: NotificationsPage, meta: { requiresAuth: true } },

  // Admin (protected + role)
  { path: '/admin', component: AdminDashboardPage, meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/admin/orders', component: AdminOrdersPage, meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/admin/payments', component: AdminPaymentsPage, meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/admin/users', component: AdminUsersPage, meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/admin/contact', component: AdminContactPage, meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/admin/realisations', component: AdminRealisationsPage, meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/admin/settings', component: AdminSettingsPage, meta: { requiresAuth: true, roles: ['admin'] } },

  // 404 — must be last
  { path: '/:pathMatch(.*)*', component: NotFoundPage },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0, behavior: 'smooth' }),
});

router.beforeEach((to) => {
  const accessToken = getStorageItem(STORAGE_KEYS.accessToken);
  const user = readStorageJson<{ role?: string } | null>(STORAGE_KEYS.authUser, null) as
    | { role?: string }
    | null;
  const roles = to.meta.roles as string[] | undefined;

  if (to.meta.requiresAuth && !accessToken) {
    return '/login';
  }

  if (to.meta.guestOnly && accessToken) {
    return user?.role === 'admin' ? '/admin' : '/dashboard';
  }

  if (roles && user?.role && !roles.includes(user.role)) {
    return '/';
  }

  return true;
});

export default router;
