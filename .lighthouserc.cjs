/** @type {import('@lhci/cli').default} */
module.exports = {
  ci: {
    collect: {
      // Run against the static build output — no dev server needed.
      staticDistDir: './dist',
      // Test a representative set of page templates.
      url: [
        'http://localhost/index.html',
        'http://localhost/about/index.html',
        'http://localhost/support/index.html',
        'http://localhost/zones/index.html',
        'http://localhost/404.html',
      ],
      numberOfRuns: 1,
    },
    assert: {
      assertions: {
        // Hard gates per plan §3 performance budget.
        'categories:performance': ['error', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 0.95 }],
        'categories:best-practices': ['warn', { minScore: 0.9 }],
        'categories:seo': ['warn', { minScore: 0.9 }],
      },
    },
    upload: {
      // Use temporary public storage (free, no server required).
      target: 'temporary-public-storage',
    },
  },
};
