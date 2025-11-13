# Calgary Flip Finder

Daily value flip opportunities in Calgary by Drew Allum - StoneMere Real Estate Solutions

## Features

- CSV upload & processing (Matrix MLS exports)
- Composite scoring (DOM + Price Discount + Vacant + Distress)
- Property-type aware ARV estimates
- AI analysis (Google Gemini)
- Sortable data table
- Quick Analysis tool for off-market deals
- Google Maps integration

## Tech Stack

- Next.js 14
- TypeScript
- Tailwind CSS
- Google Gemini AI
- Papa Parse (CSV)

## Setup

1. Clone repository
2. Install dependencies: `npm install`
3. Create `.env.local` with your API keys:
   ```
   GOOGLE_AI_API_KEY=your_key_here
   ```
4. Run development server: `npm run dev`
5. Open http://localhost:3000

## Deployment

Deployed on Vercel: https://calgary-flip-finder.vercel.app

## Environment Variables

Required:
- `GOOGLE_AI_API_KEY` - Google AI Studio API key

Optional:
- `NEXT_PUBLIC_SUPABASE_URL` - Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anon key
- `RESEND_API_KEY` - Resend email API key

## License

Private - All Rights Reserved
