/** @type {import('next').NextConfig} */
const nextConfig = {
  // The dev server only trusts "localhost" by default and blocks its own
  // scripts on other addresses, which leaves the page unclickable.
  allowedDevOrigins: ["127.0.0.1"],
};
export default nextConfig;
