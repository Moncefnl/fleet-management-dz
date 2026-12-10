# Fleet Management DZ

A full-stack TypeScript web and mobile-ready fleet and vehicle management application designed for tracking vehicles, operational workflows, and interactive statistics dashboards.

## Live Demo

- **Web Application:** [https://fleet-management-dz.vercel.app](https://fleet-management-dz.vercel.app)

## Tech Stack

- **Frontend:** React, TypeScript, Tailwind CSS, Vite
- **Backend / Server:** TypeScript (`server.ts`)
- **Mobile Packaging:** Capacitor (`capacitor.config.ts`, Android target)
- **CI/CD & Tooling:** GitHub Actions (`.github/workflows`), ESLint / TypeScript compiler (`tsconfig.json`)

## Project Structure

```text
fleet-management-dz/
├── .github/workflows/   # Automated CI/CD workflows
├── android/             # Capacitor Android project files
├── public/              # Static assets
├── src/
│   ├── assets/images/   # Visual assets
│   ├── components/      # Reusable UI components
│   ├── context/         # Application state & context providers
│   ├── data/            # Domain datasets and mock/structured records
│   ├── utils/           # Helper functions and utilities
│   ├── App.tsx          # Root application component
│   ├── index.css        # Global styles and Tailwind configuration
│   ├── main.tsx         # Application entry point
│   └── types.ts         # Shared TypeScript interfaces and types
├── server.ts            # Server entry point
├── capacitor.config.ts  # Capacitor mobile configuration
├── tsconfig.json        # TypeScript configuration
└── vite.config.ts       # Vite build configuration
