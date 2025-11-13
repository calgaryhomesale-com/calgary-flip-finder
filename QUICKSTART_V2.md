# 🚀 UPDATED QUICK START - V2

## Major Updates

✅ **Switched to Google Gemini AI** (FREE, unlimited)  
✅ **Analyzes ALL properties** (not just 20)  
✅ **Composite Score** sorting (DOM + Price Discount + Vacant + Distress)  
✅ **Sortable columns** (Score, AI, DOM, Price, Year, Community, $/sqft)  
✅ **Proper investor workflow** (Score ALL → AI top 50 → Review best deals)

---

## Step 1: Get Google AI API Key (2 min) - FREE!

1. Go to: https://aistudio.google.com/app/apikey
2. Sign in with Google account
3. Click **"Get API Key"** or **"Create API Key"**
4. Select existing project or create new one
5. **Copy the key** (starts with "AIza...")
6. **Save this!**

**Note:** Google Gemini is FREE with generous limits (1500 requests/day). Perfect for your workflow.

---

## Step 2: Setup Project (3 min)

1. **Extract flip-finder folder**

2. **Open terminal** and navigate:
```bash
cd path/to/flip-finder
```

3. **Install dependencies:**
```bash
npm install
```

4. **Create `.env.local` file:**

```
GOOGLE_AI_API_KEY=AIza-your-key-here
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
RESEND_API_KEY=re_your-key-here
```

**Only GOOGLE_AI_API_KEY is required for Stage 1!**  
(Supabase and Resend are for Stage 2)

---

## Step 3: Run It! (2 min)

```bash
npm run dev
```

Open browser: **http://localhost:3000**

---

## Step 4: Test the NEW Workflow

1. **Upload CSV:**
   - Click "Choose File"
   - Select `test_data_active.csv`
   - System processes ALL 500+ properties
   - **Calculates composite scores instantly**

2. **Review Composite Scoring:**
   - Properties automatically sorted by "Score" (composite)
   - High score = Best deal potential
   - Score = DOM + Price Discount + Vacant + Distress flags
   - **No AI needed yet** - this is pure data analysis

3. **Click Column Headers to Sort:**
   - Click "Score" to sort by composite score
   - Click "Price" to sort by price
   - Click "DOM" to sort by days on market
   - Click "Year" to sort by year built
   - Click "Community" to sort alphabetically
   - Click "$/sqft" to sort by price per square foot
   - **Click again to reverse sort direction**

4. **AI Analyze Top Properties:**
   - Click "AI Analyze All Properties"
   - System scores ALL properties by composite score
   - Sends top 50 to Google AI for deep analysis
   - Takes 60-90 seconds
   - Properties get AI grades (A-F) and detailed analysis

5. **Review Top Deals:**
   - Sort by "AI" column to see A/B grades first
   - Or stay on "Score" to see composite ranking
   - Click property row to expand details
   - See AI "Quick Take"
   - See reno scope and cost estimates

6. **Curate Your Picks:**
   - For each promising property:
     - Click 📍 to review lot on Google Maps
     - Enter your ARV estimate
     - Add lot quality note
     - Add your expert take
     - Click ✓ to include in email

7. **Generate Email:**
   - Click "Generate Email (X)"
   - (Coming in next build)

---

## What You'll See

### Composite Scoring (Instant)
Properties are scored before AI analysis:
- **+3 points:** High DOM (60+ days)
- **+5 points:** Price reduction (3%+)
- **+2 points:** Vacant property
- **+5 points:** Distress keywords (estate, foreclosure, probate)
- **+2 points:** Below market $/sqft

**Score 10+** = Strong opportunity  
**Score 7-9** = Good potential  
**Score 4-6** = Worth reviewing  
**Score 0-3** = Low priority

### Sortable Table View
Professional data table with:
- **#:** Row number
- **Score:** Composite score (color-coded)
- **AI:** AI grade A-F (after analysis)
- **Community:** Neighborhood name
- **Address:** Click to expand full details
- **Price:** Current + original if reduced
- **$/sqft:** Price per square foot
- **DOM:** Days on market
- **Year:** Year built
- **Flags:** Visual icons (🏛️ estate, 🏦 foreclosure, etc.)
- **Actions:** Include button + Google Maps link

### Expanded View
Click any property to see:
- AI analysis and quick take
- Reno scope and cost estimate
- Your input fields (ARV, lot quality, notes)
- Full MLS description

---

## The NEW Workflow

### Old (Version 1):
1. Upload CSV
2. AI analyzes first 20 by DOM
3. Review those 20
4. Hope you didn't miss better deals

### New (Version 2):
1. **Upload CSV** → ALL properties scored instantly
2. **Sort by Score** → See best opportunities first
3. **Sort by any column** → DOM, Price, Year, Community
4. **AI analyzes top 50** → Deep analysis on highest potential
5. **Review by Score OR AI grade** → Your choice
6. **Select best 5-7** → Include in email

**Much smarter. Much more efficient.**

---

## Keyboard Shortcuts

- **Click column headers** = Sort
- **Click again** = Reverse sort
- **Click property row** = Expand/collapse details
- **Filter by quadrant** = NE/SE/SW/NW dropdown
- **Adjust price range** = Min/max inputs

---

## Troubleshooting

**"Analysis failed":**
- Check .env.local has GOOGLE_AI_API_KEY
- Verify key is correct (starts with AIza...)
- Check terminal for error messages

**"Properties not sorting":**
- Make sure CSV uploaded successfully
- Check that properties have composite scores

**"Composite scores all zero":**
- Properties may not have opportunity signals
- Try different price range or quadrants

---

## What's Next

**Tonight/Tomorrow:**
- Test new sorting and scoring
- Try different sort combinations
- Review AI analysis on top 50
- Provide feedback

**This Weekend:**
- Email generation system
- Investor signup page
- Automated daily sends

**Next Weekend:**
- Full ARV Engine V6 integration
- Your framework fully automated

---

## Feedback Needed

As you test this new version:

1. **Composite scoring** - Does it surface good deals?
2. **Sorting** - Which columns do you use most?
3. **Table layout** - Easy to scan quickly?
4. **AI analysis** - Quality of the insights?
5. **Workflow** - Faster than before?

Send me your thoughts and I'll refine further.

---

**Drew - This version is MUCH better for investors.**

No more arbitrary "first 20 by DOM" sorting.  
Now you see EVERY property scored by deal potential.  
Sort any way you want.  
AI analyzes the actual best opportunities.

🚀 **Test it and let me know what you think!**
