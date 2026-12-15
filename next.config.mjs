/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  allowedDevOrigins: [
    "**.run.app",
    "127.0.0.1",
    ...(process.env.APP_URL ? [new URL(process.env.APP_URL).hostname] : []),
  ],
  /* config options here */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
