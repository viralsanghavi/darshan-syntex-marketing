import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = dirname(fileURLToPath(import.meta.url))

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Pin the workspace root. A stray lockfile anywhere above this directory makes
  // Next guess wrong and resolve bare imports (e.g. `@import 'tailwindcss'`) from
  // the parent folder, which has no node_modules. `turbopack.root` only covers the
  // Turbopack path — `outputFileTracingRoot` pins it for webpack and file tracing.
  turbopack: {
    root: projectRoot,
  },
  outputFileTracingRoot: projectRoot,
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
