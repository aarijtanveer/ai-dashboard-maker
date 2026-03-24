# AI Dashboard Maker

Upload any CSV or Excel file and let Gemini AI suggest and build a beautiful interactive dashboard for you.

## Features

- 📁 Upload CSV or Excel files
- 🤖 Gemini AI suggests slicers, KPI cards, and charts
- 📊 Interactive dashboard with filters and visualizations
- ⚡ Built with React, TypeScript, Vite, and Tailwind CSS

## Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/ai-dashboard-maker.git
cd ai-dashboard-maker
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up your API key

Copy the example env file and add your key:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
VITE_GEMINI_API_KEY=your_actual_gemini_api_key_here
```

Get a free API key at [Google AI Studio](https://aistudio.google.com/app/apikey).

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### 5. Build for production

```bash
npm run build
```

## Deploy to Vercel (Recommended)

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) and import the repo
3. In **Project Settings → Environment Variables**, add:
   - `VITE_GEMINI_API_KEY` = your Gemini API key
4. Click **Deploy**

## ⚠️ Security Note

This is a client-side app — your Gemini API key will be included in the browser bundle. It is fine for personal or demo use. For production, consider adding a backend proxy to keep the key server-side.
