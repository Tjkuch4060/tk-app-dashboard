# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an App Dashboard application built with Vite, TypeScript, and vanilla JavaScript. The application provides a centralized interface for managing and launching web applications with features including search, filtering by category, and the ability to add new apps dynamically.

## Development Commands

### Start Development Server
```bash
npm run dev
```
Launches Vite dev server with hot module replacement at http://localhost:5173

### Build for Production
```bash
npm run build
```
Compiles TypeScript and builds optimized production bundle to `dist/` directory

### Preview Production Build
```bash
npm run preview
```
Locally preview the production build

### Linting
```bash
npm run lint
```
Runs ESLint on all TypeScript and JavaScript files

## Architecture

### Project Structure
- **index.html**: Entry point containing all CSS styles inline and the HTML structure. Uses CSS custom properties for theming with automatic dark mode support via `prefers-color-scheme`
- **src/main.ts**: Core application logic including app rendering, filtering, search, and modal management
- **src/counter.ts**: Unused starter file from Vite template (can be removed)
- **src/style.css**: Unused starter file from Vite template (can be removed)

### Data Model
The app uses a simple in-memory array of `App` objects with the following type:
```typescript
type App = {
  name: string
  url: string
  description: string
  category: string  // 'AI Tools', 'E-commerce', 'Automation', 'Portfolio', 'Other'
  icon: string      // emoji character
  status: string    // 'Live', 'Beta', 'Development'
}
```

### Key Architectural Patterns
- **Single Responsibility**: Main rendering logic in `renderApps()` function handles both filtering and search
- **Event-Driven**: Uses DOM event listeners for all user interactions (search, filter, modal)
- **State Management**: Simple global state with `currentFilter` variable and apps array
- **No Persistence**: Apps are stored in memory only; page refresh resets to default apps

### Styling Approach
- All styles are inline in `index.html` using CSS custom properties
- Design system uses semantic color tokens that automatically adapt to dark mode
- Responsive grid layout with mobile-first breakpoints
- Component-based class naming (e.g., `.app-card`, `.modal`, `.form-group`)

### TypeScript Configuration
- Target: ES2022 with DOM libraries
- Strict mode enabled with additional safety checks
- Module resolution: bundler mode for Vite compatibility
- No emit (handled by Vite)

## Important Notes

### Adding New Apps
Apps are hardcoded in the `apps` array in [src/main.ts](src/main.ts). To add permanent apps, modify this array directly. The "Add App" UI feature only adds apps to the runtime session.

### Category System
Categories are defined in two places that must stay in sync:
1. Filter buttons in [index.html:382-385](index.html#L382-L385)
2. Category dropdown in [index.html:409-414](index.html#L409-L414)

When adding new categories, update both locations.

### Theme System
Color scheme uses CSS custom properties defined in [index.html:9-67](index.html#L9-L67). Dark mode overrides are in [index.html:69-82](index.html#L69-L82). To modify colors, update these CSS variables rather than individual component styles.
