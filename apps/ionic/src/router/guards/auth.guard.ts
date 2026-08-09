import { NavigationGuard } from 'vue-router';
import { authService } from '@/services/auth/auth.service';

/**
 * Global navigation guard (middleware).
 *
 * Route yang butuh login diberi meta:
 *   { path: '/profile', component: Profile, meta: { requiresAuth: true } }
 *
 * Behavior:
 * - Route tanpa `requiresAuth` selalu boleh diakses.
 * - Route dengan `requiresAuth` akan dicek token; bila tidak ada,
 *   redirect ke /login dengan query `redirect` agar bisa kembali
 *   setelah login berhasil.
 * - Route `guestOnly` (mis. /login saat sudah login) diarahkan ke home.
 */
export const authGuard: NavigationGuard = async (to) => {
  const isAuthenticated = await authService.isAuthenticated();

  if (to.meta.requiresAuth && !isAuthenticated) {
    return {
      name: 'login',
      query: { redirect: to.fullPath },
    };
  }

  if (to.meta.guestOnly && isAuthenticated) {
    return { name: 'home' };
  }

  return true;
};
