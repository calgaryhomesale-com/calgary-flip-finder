# 🚀 QUICK START - Get Running in 10 Minutes

## Step 1: Get Your API Keys (5 min)

### Anthropic Claude API
1. Go to: https://console.anthropic.com
2. Log in with: drew@onestepleads.com (Google)
3. Click "API Keys" in left sidebar
4. Click "Create Key"
5. Name it: "Calgary Flip Finder"
6. Copy the key (starts with "sk-ant-...")
7. **Save this - you'll need it!**

### Supabase (Optional for Stage 1)
1. Go to: https://supabase.com
2. Log in with: drew@onestepleads.com (Google)
3. If no project: Click "New Project"
   - Name: "calgary-flip-finder"
   - Database password: (create strong password)
   - Region: West US
4. Go to Settings > API
5. Copy "Project URL"
6. Copy "anon public" key
7. **Save both - you'll need them!**

### Resend Email API
1. Go to: https://resend.com
2. Log in with: drew@calgaryhomesale.com
3. Go to "API Keys"
4. Click "Create API Key"
5. Name: "Flip Finder Emails"
6. Copy the key (starts with "re_...")
7. **Save this - you'll need it!**

---

## Step 2: Setup Project (3 min)

1. **Extract the flip-finder folder** to your computer

2. **Open terminal/command prompt** and navigate to folder:
```bash
cd path/to/flip-finder
```

3. **Install dependencies:**
```bash
npm install
```

This will take 1-2 minutes. Let it run.

4. **Create environment file:**

Create a file named `.env.local` in the flip-finder folder with:

```
ANTHROPIC_API_KEY=sk-ant-your-key-here
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
RESEND_API_KEY=re_your-key-here
```

Replace the values with your actual API keys from Step 1.

---

## Step 3: Run It! (2 min)

```bash
npm run dev
```

Open your browser: **http://localhost:3000**

You should see the Calgary Flip Finder dashboard!

---

## Step 4: Test Upload

1. Click "Choose File"
2. Upload: `test_data_active.csv` (included in folder)
3. Wait 5 seconds for processing
4. You should see ~500+ properties filtered to flip candidates

5. Click "AI Analyze Top 20"
6. Wait 30-60 seconds
7. Properties now have AI scores (A-F), reno estimates, and quick takes

---

## Test the Features

✅ **Filter by quadrant:** Try "NE" to see only Northeast properties
✅ **Adjust price range:** Set $400K-$500K
✅ **Review a lot:** Click "📍 Review Lot" on any property - Google Maps opens
✅ **Add your ARV:** Enter $575,000 in "Your ARV Estimate"
✅ **Add notes:** Type your expert take in "Your Notes"
✅ **Include in email:** Click "Include" button - card gets blue border
✅ **Check selection:** See count update in "Generate Email (X)" button

---

## Deploy to Vercel (Coming Next)

Once you're happy with local testing, we'll deploy so you can access from anywhere:
- Takes 5 minutes
- Free hosting
- SSL included
- Can add your investorhomes.ca domain

I'll walk you through this once you test locally.

---

## Need Help?

**If something doesn't work:**

1. **Check .env.local file** - Make sure API keys are correct
2. **Restart dev server** - Press Ctrl+C, then `npm run dev` again
3. **Check terminal for errors** - Red text will tell you what's wrong

**Common issues:**

- "ANTHROPIC_API_KEY not found" → Check .env.local file exists and has correct key
- "npm not found" → Need to install Node.js first (nodejs.org)
- CSV upload fails → Make sure it's a Matrix export with all required columns

---

## Your Morning Workflow (Once Live)

**8:00 AM - 2 min:**
1. Open dashboard
2. Export Matrix search to CSV
3. Upload CSV
4. Click "AI Analyze Top 20"

**8:03 AM - 8 min:**
1. Review top 20 scored properties
2. For each good one:
   - Click "Review Lot" (Google Maps)
   - Add your ARV estimate
   - Add lot quality note
   - Add your take on the deal
   - Click "Include" if sending

**8:11 AM - 2 min:**
1. Click "Generate Email (5)"
2. Review email preview
3. Send to investor list

**8:13 AM - Done! ☕**

---

## Ready to Go?

Follow Steps 1-4 above and you'll be running in 10 minutes.

Then test with the included CSV file to see it in action!

**Let me know when you're up and running - I'll help with any issues and guide you through deployment.**

🚀 Let's get your daily workflow automated!

Drew - you've got this. The hard part is done.
