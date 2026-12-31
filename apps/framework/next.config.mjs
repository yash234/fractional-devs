export default {
  devIndicators: false,
  poweredByHeader: false,
  transpilePackages: [
    "@fd/site",
    "@fd/ui",
    "@fd/content",
    "@fd/marketing",
    "@fd/editorial",
    "@fd/fixtures",
  ],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Content-Security-Policy",
            value: "object-src 'none'; base-uri 'self'; frame-ancestors 'self'",
          },
        ],
      },
    ];
  },
};
