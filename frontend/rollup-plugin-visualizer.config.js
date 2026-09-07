/**
 * Bundle analysis script
 * Run with: npm run analyze-bundle
 * Generates visual bundle report
 */

import { visualizer } from 'rollup-plugin-visualizer';

export default {
  plugins: [
    visualizer({
      open: true,
      gzipSize: true,
      brotliSize: true,
      filename: 'bundle-report.html',
    }),
  ],
};
