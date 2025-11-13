# Calgary Flip Finder - Stage 1 MVP

**Daily Value Flip Opportunities by Drew Allum**  
StoneMere Real Estate Solutions

---

## What This Does

Stage 1 MVP provides Drew with a dashboard to:
1. Upload daily Matrix CSV exports
2. Auto-filter 500+ listings to flip candidates (300K-600K, 1960-1995, target property types)
3. AI analyzes top properties with profit potential, reno estimates, and risk flags
4. Drew adds his expert ARV estimates and notes
5. Quick lot review via Google Maps integration
6. Select properties for daily investor email

**15-minute morning workflow:**
- Upload CSV (2 min)
- Review AI-scored properties (8 min)
- Add ARVs and notes (3 min)
- Generate and send email (2 min)

---

## Setup Instructions

### 1. Install Dependencies

```bash
cd flip-finder
npm install
```

### 2. Configure Environment Variables

Create `.env.local` file:

```bash
# Supabase (for future data storage)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Anthropic Claude API
ANTHROPIC_API_KEY=your_anthropic_api_key

# Resend (for email sending)
RESEND_API_KEY=your_resend_api_key
```

**Get your API keys:**

**Anthropic (Claude API):**
1. Go to console.anthropic.com (you're already signed in with drew@onestepleads.com)
2. Click "Get API Keys" or "API Keys" in sidebar
3. Create new key, copy it
4. Paste as `ANTHROPIC_API_KEY`

**Supabase (database - optional for Stage 1):**
1. Go to supabase.com (signed in with drew@onestepleads.com)
2. Create new project if needed
3. Go to Project Settings > API
4. Copy "Project URL" → `NEXT_PUBLIC_SUPABASE_URL`
5. Copy "anon public" key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

**Resend (email):**
1. Go to resend.com (signed in with drew@calgaryhomesale.com)
2. Go to API Keys
3. Create new key, copy it
4. Paste as `RESEND_API_KEY`

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## How To Use

### Morning Workflow

1. **Export from Matrix:**
   - Run your saved search (all quadrants, $300K-$600K, 1960-1995)
   - Export to CSV
   - Should have 400-600 properties

2. **Upload to Dashboard:**
   - Open dashboard
   - Drag/drop CSV or click "Choose File"
   - System processes in ~5 seconds
   - Auto-filters to flip candidates (100-200 typically)

3. **AI Analysis (First Time):**
   - Click "AI Analyze Top 20"
   - Takes ~30-60 seconds
   - Scores properties A-F
   - Estimates reno costs and profit potential
   - Provides "Quick Take" on each

4. **Review & Curate:**
   - Properties sorted by AI score + opportunity flags
   - For each promising property:
     - Click "📍 Review Lot" → Opens Google Maps
     - Check: Corner? Backs green space? Premium location?
     - Add "Lot Quality" note: "Great corner" or "Backs alley"
     - Input your "ARV Estimate": $560,000
     - Add "Your Notes": "Estate sale + motivated family"
     - Click "Include" if sending to investors

5. **Generate Email:**
   - Click "Generate Email (5)" button
   - Reviews selected properties
   - Preview email
   - Send to list

---

## Key Features

### Smart Filtering
Automatically filters CSV to properties that match:
- Price: $300K-$600K
- Year: 1960-1995
- Types: SFH, bungalow, bi-level, split, duplex
- Excludes: New builds, recently renovated

### Opportunity Detection
Auto-flags:
- 🏛️ Estate Sales (keywords: "estate," "passed")
- 🏦 Foreclosures (keywords: "foreclosure," "bank owned")
- ⚖️ Probate (keyword: "probate")
- ⏱️ Long DOM (60+ days)
- 📉 Price Reductions (3%+)
- Vacant properties

### AI Analysis
For each property, Claude analyzes:
- **Score (A-F):** Based on profit potential
  - A: $100K+ profit, clear opportunity
  - B: $60K-$100K profit
  - C: $40K-$60K profit  
  - D: $20K-$40K profit
  - F: <$20K or major red flags

- **Reno Scope:**
  - Cosmetic: $40K-$70K, 3-4 months
  - Moderate: $70K-$110K, 5-7 months
  - Heavy: $110K-$180K, 7-12 months
  - Structural: $150K+, expert only

- **Quick Take:** 2-3 sentence opportunity assessment
- **Risk Flags:** Issues to watch (foundation, market, etc.)

### Lot Review Integration
- One-click Google Maps (street + satellite view)
- Add lot quality notes
- Saves with property

### Your Expert Layer
Input fields for:
- Manual ARV estimate (your expertise)
- Lot quality assessment  
- Personal notes on the property/area

---

## Deployment (Vercel)

### Quick Deploy

1. **Push to GitHub:**
```bash
git init
git add .
git commit -m "Initial commit - Calgary Flip Finder MVP"
git branch -M main
git remote add origin https://github.com/yourusername/calgary-flip-finder.git
git push -u origin main
```

2. **Deploy on Vercel:**
   - Go to vercel.com
   - Click "New Project"
   - Import your GitHub repo
   - Add environment variables (same as .env.local)
   - Click "Deploy"
   - Done in 2 minutes

3. **Custom Domain (Optional):**
   - In Vercel project settings
   - Add `investorhomes.ca` or subdomain
   - Follow DNS instructions
   - SSL auto-configured

---

## Stage 2 Roadmap (Week 2-3)

**Full ARV Engine V6 Integration:**
- Load 180-day sold data
- Auto-calculate ARV using your framework
- Comp validation (require 3+ renovated comps)
- C-class community ceiling logic
- MAO and required discount calculations
- Discount realism checks

**Email System:**
- Investor signup page
- Preference management (quadrants, price range)
- Daily automated sends
- Email templates

**Data Persistence:**
- Save analyzed properties in Supabase
- Track which properties were sent
- Historical performance tracking

---

## Files Structure

```
flip-finder/
├── app/
│   ├── page.tsx          # Main dashboard
│   ├── layout.tsx        # Root layout
│   ├── globals.css       # Tailwind styles
│   └── api/
│       └── analyze/
│           └── route.ts  # AI analysis endpoint
├── lib/
│   ├── propertyUtils.ts  # Data processing
│   └── aiAnalysis.ts     # Claude API integration
├── types/
│   └── property.ts       # TypeScript interfaces
└── package.json
```

---

## Troubleshooting

**CSV Upload Fails:**
- Ensure file is Matrix export format
- Check for required columns (MLS#, Price, Address, etc.)

**AI Analysis Not Working:**
- Verify ANTHROPIC_API_KEY in .env.local
- Check console for errors
- May need to refresh API key

**Properties Not Filtering:**
- Check price range matches your CSV data
- Verify year built is in range (1960-1995)
- Ensure property types are recognized

---

## Support

Drew Allum  
StoneMere Real Estate Solutions  
📱 403-907-5031  
✉️ drew@calgaryhomesale.com  
🌐 investorhomes.ca

---

## Next Steps

1. Test with your uploaded Active_Potential_Flips.csv
2. Run AI analysis on sample properties
3. Add your ARV estimates to 5-10 properties
4. Review lot quality workflow
5. Prepare to deploy to Vercel

**Goal: Live by Monday morning for your daily workflow.**
