/** @type {import('next').NextConfig} */
const isDevelopment = process.env.NODE_ENV === "development";

const nextConfig = {
  images: {
    // Backend upload URLs can resolve to private infrastructure. Serve all
    // image sources as-is instead of routing them through /_next/image.
    unoptimized: true,
    qualities: [50, 75, 100],
    remotePatterns: [
      { protocol: "http", hostname: "host.hextorq.tech", pathname: "/**" },
      { protocol: "https", hostname: "dev.dine360.ca", pathname: "/**" },
      { protocol: "https", hostname: "harryclinton.in", pathname: "/**" },
      { protocol: "https", hostname: "www.harryclinton.in", pathname: "/**" },
      // Placeholder seed imagery used by existing product media; without this
      // the optimizer rejects these URLs (400 INVALID_IMAGE_OPTIMIZE_REQUEST)
      // and the photos never appear.
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/harry-clinton/API/HARRY-CLINTON/:path*",
        destination: "http://host.hextorq.tech/harry-clinton/API/HARRY-CLINTON/:path*",
      },
      {
        source: "/harry-clinton/Uploads/:path*",
        destination: "http://host.hextorq.tech/harry-clinton/Uploads/:path*",
      },
      {
        source: "/Uploads/:path*",
        destination: "http://host.hextorq.tech/harry-clinton/Uploads/:path*",
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/brand/hc-splash.mp4",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/icon.png",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value:
              "default-src 'self'; " +
              `script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com${isDevelopment ? " 'unsafe-eval'" : ""}; ` +
              "style-src 'self' 'unsafe-inline'; " +
              "img-src 'self' https: http://host.hextorq.tech data: blob:; " +
              "media-src 'self' https: http://host.hextorq.tech blob:; " +
              "font-src 'self' data:; " +
              "connect-src 'self' http://host.hextorq.tech https://cloudflareinsights.com https://*.cloudflareinsights.com https://static.cloudflareinsights.com https:; " +
              "object-src 'none'; " +
              "frame-ancestors 'none';",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
