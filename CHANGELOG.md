# Changelog

All notable changes to WattLens will be documented in this file.

## [v0.3.0] - 2026-08-15

### Added
- **Anomaly Detection Center** (`/anomalies`)
  - Full anomaly list with filters (severity, meter, date range, status)
  - Anomaly cards with timestamp, meter, parameter, expected range, actual value, deviation %, estimated cause
  - Acknowledge and Resolve actions
  - Mini time-series context for each anomaly spike
  - Anomaly frequency chart (last 30 days)
  - Link to alert configuration

- **Energy Benchmarking** (`/benchmarks`)
  - Period-over-period comparison (consumption, cost, intensity)
  - Area breakdown (Stamping, Assembly, Packaging, Utilities)
  - Industry benchmark comparison
  - Best-in-class targets table
  - Improvement opportunity calculator (off-peak shifting)

- **Alert Configuration** (`/alerts`)
  - Alert rule list with enabled toggles
  - New/Edit rule form with validation
  - Alert history with virtual scrolling
  - Escalation settings (time-based, target-based)

- **Settings Page** (`/settings`)
  - Tariff rate configuration (peak/off-peak, gas, water, compressed air)
  - Peak hours window definition
  - Carbon emission factors (editable per energy type)
  - Production volume input for intensity calculation
  - Meter management (add/remove/edit sub-meters)
  - Notification preferences (email, in-app, SMS thresholds)
  - Data retention policy

- **Micro-Interactions & Animations**
  - AnimatedNumber for real-time consumption display (300ms transitions)
  - MeterCard glow effects when consumption exceeds threshold
  - AnomalyAlert slide-in from right with border pulse (amber/red)
  - AnimatedBar progress bars (600ms ease-out)
  - TimeSeriesChart fade-in with upward translate
  - CostSummary flash animation on >10% value changes
  - SubMeterTree expand/collapse animation (200ms height transition)
  - Toast notifications with slide-up and auto-dismiss (6s)
  - Full `prefers-reduced-motion` support

- **Loading & Error States**
  - Skeleton loaders for KPI row, charts, tables, tree
  - Empty states for anomalies, alerts, no data
  - Connection lost banner with live message
  - Chart loading with shimmer animation
  - Form validation with error messages

- **Accessibility Improvements**
  - `aria-live="polite"` with throttled announcements (10s)
  - Progress bars with `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, `aria-valuetext`
  - Sub-meter tree keyboard navigation (arrow keys, Enter)
  - Data table alternatives for charts (details/summary)
  - `role="alert"` for critical anomalies
  - Color + icon for severity indicators
  - Focus visible on all interactive elements
  - Skip-to-content link
  - Form labels and error messages properly associated

- **Performance Optimizations**
  - Batch DOM updates (max once per second)
  - Lazy render sub-meter tree child nodes
  - Debounced search/filter inputs (300ms)
  - Lazy loaded secondary pages with `next/dynamic`
  - Memoized cost and carbon calculations
  - Virtual scrolling for anomaly history
  - Efficient SVG chart rendering

- **Documentation**
  - README.md with project overview, features, setup, deployment
  - CHANGELOG.md
  - .env.example
  - Open Graph meta tags

### Changed
- Improved dashboard layout with better spacing
- Enhanced meter cards with trend indicators
- Updated color system for better contrast

### Fixed
- Cost calculation accuracy with configurable tariffs
- Carbon conversion using correct emission factors
- Animation smoothness with reduced motion support

## [v0.2.0] - 2026-08-08

### Added
- **Dashboard Page**
  - KPI row (total consumption, cost, intensity, carbon)
  - Time-series chart with target line
  - Top 5 consumers table
  - Consumption gauge
  - Target vs actual progress bars
  - Recent anomaly alerts

- **Sub-Meters Page**
  - Meter cards grid with current readings
  - Sub-meter hierarchy tree
  - Energy type filtering
  - Plant selector

- **Cost Analysis Page**
  - Cost breakdown by energy type
  - Period comparison (daily/weekly/monthly)
  - Budget variance tracking
  - Cost flash animations on change
  - Savings opportunity section

- **Carbon Report Page**
  - Total carbon emissions display
  - Breakdown by energy type
  - Tree equivalent offset calculation
  - Emission factors reference

### Changed
- Improved real-time simulation with configurable tick interval
- Enhanced mock data generation with realistic patterns

## [v0.1.0] - 2026-08-01

### Added
- Project scaffold with Next.js 14
- Design system with Tailwind CSS
- Base layout with header, sidebar, status bar
- Mock data generators for meters, history, readings
- Core hooks (useRealtime, useConfig, useAlerts)
- Utility functions (formatting, anomaly detection, IndexedDB caching)
- Basic dashboard with KPI display
- Unit tests for core functionality
