# Digital Information Board

A dynamic information dashboard built with Next.js that displays real-time information about weather, public transport, traffic, and news in Vienna, Austria.

## Features

- 🚇 Real-time Vienna public transport information (U-Bahn, S-Bahn)
- 🌤️ Current weather conditions and forecasts
- 🚗 Live traffic updates from ASFINAG
- 📰 Latest Austrian economic news feed
- 💬 Customizable message board
- 🌙 Dark mode support
- 🔄 Auto-updating components

## Prerequisites

- Node.js 18.x or higher
- npm or yarn package manager
- A modern web browser

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/digital-board.git
   cd digital-board
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```

## Running the Application

### Main Application
Start the development server:
```bash
npm run dev
# or
yarn dev
```
The application will be available at [http://localhost:3000](http://localhost:3000)

### Message Editor
To run the message editor service:
```bash
cd json-edit
npm run start
```
The editor will be available at [http://localhost:3001](http://localhost:3001)

## Project Structure

```
src/
├── app/                   # Next.js app router
├── components/
│   ├── custom/           # Custom components
│   │   ├── header/       # Header components
│   │   ├── news/        # News components
│   │   ├── sbahn/       # S-Bahn components
│   │   ├── traffic/     # Traffic components
│   │   ├── ubahn/       # U-Bahn components
│   │   ├── weather/     # Weather components
│   │   └── user-editable/# Editable message components
│   ├── server-action/   # Server-side actions
│   └── ui/             # Reusable UI components
├── hooks/              # Custom React hooks
└── lib/               # Utility functions
```

## API Integration

The project integrates with several APIs:
- Wiener Linien API for public transport
- Open-Meteo API for weather data
- ASFINAG RSS feed for traffic information
- Google News RSS feed for news updates
- Hafas for S-Bahn

## Acknowledgments

- Built with [Next.js](https://nextjs.org)
- Styled with [Tailwind CSS](https://tailwindcss.com)
- UI components from [shadcn/ui](https://ui.shadcn.com)
