/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ["i.scdn.co", "mosaic.scdn.co", "lineup-images.scdn.co"],
  },
  output: "standalone", // Enable standalone output for Docker
};

module.exports = nextConfig;
