/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  distDir: "out-renderer",
  images: { unoptimized: true },
};

module.exports = nextConfig;
