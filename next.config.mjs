/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // GitHub Pages serves under /<repo>; build with BASE=/Portfolio-v2 for it. Asset paths in src/ stay relative.
  basePath: process.env.BASE || "",
};

export default nextConfig;
