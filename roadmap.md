# Requested technical fixes
- [x] Fix retry IDs, option prices, scoped sound, mutation hooks, media cleanup, Dutch error pages.
- [x] Apply one migration for role checks, atomic menu/options, option groups, expired requests.
- [x] Add and run unit/database regression checks; verify existing flows.

# Database performance and running-credit optimization
- [x] Measure running-credit usage, database load, query plans, indexes, and available schedule metadata.
- [x] Apply the largest evidence-backed improvements without changing business rules or freshness guarantees.
- [x] Run regression checks and repeat measurements; document remaining cost limitations.

# Cross-app performance sweep
- [x] Inspect every queue entry point, stock-update path, and recurring read in source and available live functions.
- [x] Fix duplicate mounted POS runners and run focused regressions.
- [x] Record checked paths and unchanged limitations, including inaccessible SQL-only job history.
