/** @type {import('next').NextConfig} */
export default {
  poweredByHeader: false,
  // La base viaja con las funciones de la API cuando se publica en Vercel.
  outputFileTracingIncludes: { '/api/v1/**': ['./data/wherely.sqlite'] },
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
    ] }];
  },
};
