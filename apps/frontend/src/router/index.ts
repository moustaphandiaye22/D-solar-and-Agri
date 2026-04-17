import { createRouter, createWebHistory } from 'vue-router';
import HomePage from '../views/public/HomePage.vue';
import ProductListPage from '../views/public/ProductListPage.vue';
import ProductDetailPage from '../views/public/ProductDetailPage.vue';
import VendorStorePage from '../views/public/VendorStorePage.vue';
import LoginPage from '../views/public/LoginPage.vue';
import RegisterPage from '../views/public/RegisterPage.vue';
import ContactPage from '../views/public/ContactPage.vue';
import UserDashboardPage from '../views/client/UserDashboardPage.vue';
import CartPage from '../views/client/CartPage.vue';
import OrdersHistoryPage from '../views/client/OrdersHistoryPage.vue';
import ProfilePage from '../views/client/ProfilePage.vue';
import SellerDashboardPage from '../views/vendor/SellerDashboardPage.vue';
import AdminDashboardPage from '../views/admin/AdminDashboardPage.vue';

const routes = [
  { path: '/', component: HomePage },
  { path: '/products', component: ProductListPage },
  { path: '/products/:id', component: ProductDetailPage },
  { path: '/vendors/:id', component: VendorStorePage },
  { path: '/login', component: LoginPage, meta: { guestOnly: true } },
  { path: '/register', component: RegisterPage, meta: { guestOnly: true } },
  { path: '/contact', component: ContactPage },
  { path: '/dashboard', component: UserDashboardPage, meta: { requiresAuth: true } },
  { path: '/cart', component: CartPage, meta: { requiresAuth: true } },
  { path: '/orders', component: OrdersHistoryPage, meta: { requiresAuth: true } },
  { path: '/profile', component: ProfilePage, meta: { requiresAuth: true } },
  { path: '/seller', component: SellerDashboardPage, meta: { requiresAuth: true, roles: ['vendor', 'admin'] } },
  { path: '/admin', component: AdminDashboardPage, meta: { requiresAuth: true, roles: ['admin'] } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to) => {
  const accessToken = localStorage.getItem('accessToken');
  const user = JSON.parse(localStorage.getItem('authUser') ?? 'null') as
    | { role?: string }
    | null;
  const roles = to.meta.roles as string[] | undefined;

  if (to.meta.requiresAuth && !accessToken) {
    return '/login';
  }

  if (to.meta.guestOnly && accessToken) {
    return '/dashboard';
  }

  if (roles && user?.role && !roles.includes(user.role)) {
    return '/';
  }

  return true;
});

export default router;
