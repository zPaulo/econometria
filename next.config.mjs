const pagesBuild = process.env.GITHUB_PAGES === 'true';
const basePath = pagesBuild ? (process.env.PAGES_BASE_PATH ?? '/econometria') : '';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Route handlers for the Node server and Pages export have different capabilities.
  pageExtensions: ['js', 'jsx', 'ts', 'tsx', pagesBuild ? 'pages.js' : 'server.js'],
  basePath,
  env: {
    NEXT_PUBLIC_PAGES_BUILD: String(pagesBuild),
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  ...(pagesBuild
    ? { output: 'export', trailingSlash: true }
    : {
        serverExternalPackages: ['@libsql/client'],
        outputFileTracingIncludes: { '/api/**/*': ['./econometria.db'] },
      }),
};

export default nextConfig;
