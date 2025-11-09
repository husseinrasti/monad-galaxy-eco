# Monad Galaxy - Setup Guide

## Quick Start (5 minutes)

### Step 1: Install Dependencies ✅
Already done! Your dependencies are installed.

### Step 2: Set up Convex

1. **Initialize Convex**:
   ```bash
   npx convex dev
   ```
   
2. This will:
   - Create a new Convex project (or link to existing)
   - Generate your deployment URL
   - Start the development server
   - Deploy your schema and functions

3. **Keep this terminal running** - it watches your Convex functions for changes

### Step 3: Set up Clerk Authentication

1. Go to [https://clerk.com](https://clerk.com) and sign up
2. Create a new application
3. In the Clerk Dashboard:
   - Go to "Configure" → "Email, Phone, Username"
   - Enable **Email** authentication
   - Disable social logins (optional, per PRD)
4. Copy your API keys from the Clerk Dashboard

### Step 4: Configure Environment Variables

Create a `.env.local` file in the project root:

```env
# Convex (from step 2)
CONVEX_DEPLOYMENT=your-deployment-id
NEXT_PUBLIC_CONVEX_URL=https://your-deployment.convex.cloud

# Clerk (from step 3)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
CLERK_SECRET_KEY=sk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### Step 5: Seed the Database

You have two options:

#### Option A: Via Script (Recommended)

1. Generate seed data with tasks:
   ```bash
   npx ts-node scripts/generateSeedData.ts
   ```

2. This creates `scripts/seedData.json` with all 100 projects + tasks

3. Open the Convex dashboard and run the seed mutation:
   - Go to Functions tab
   - Find `seed:seedProjects`
   - Copy content from `scripts/seedData.json`
   - Paste into the projects argument
   - Click "Run"

#### Option B: Manual Import via Convex Dashboard

1. Go to your Convex dashboard
2. Navigate to "Data" tab
3. Create projects manually or import CSV

### Step 6: Run the Development Server

In a new terminal:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## You're Done! 🎉

You should now see:
- ✅ Galaxy view with 100 colorful planet nodes
- ✅ Interactive 3D scene (drag to rotate, scroll to zoom)
- ✅ Click planets to view project details
- ✅ Complete tasks to earn XP and badges
- ✅ Sign in to track progress

---

## Troubleshooting

### Convex not connecting
- Make sure `npx convex dev` is running
- Check that `NEXT_PUBLIC_CONVEX_URL` is set correctly
- Restart both Convex and Next.js dev servers

### Clerk auth not working
- Verify both Clerk keys are in `.env.local`
- Make sure email authentication is enabled in Clerk dashboard
- Restart the Next.js dev server after adding env vars

### 3D scene not rendering
- Check browser console for WebGL errors
- Make sure your browser supports WebGL
- Try a different browser (Chrome/Firefox recommended)

### No projects showing
- Make sure you've seeded the database
- Check Convex dashboard to verify projects exist
- Check browser console for errors

---

## Development Workflow

1. **Convex Backend Changes**:
   - Edit files in `convex/`
   - Changes auto-deploy when `convex dev` is running
   - Check terminal for deployment status

2. **Frontend Changes**:
   - Edit files in `app/` or `components/`
   - Hot reload is enabled
   - Changes appear instantly

3. **Database Inspection**:
   - Open Convex dashboard
   - Go to "Data" tab
   - Browse projects and userProgress tables

---

## Next Steps

- [ ] Customize project colors in `lib/utils.ts`
- [ ] Add more task types to seed data
- [ ] Customize galaxy appearance in `components/galaxy/`
- [ ] Add additional gamification features
- [ ] Deploy to Vercel

---

## Deployment (Optional)

### Deploy to Vercel

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Deploy Convex to Production

```bash
npx convex deploy
```

This creates a production deployment. Update your `.env.local` with the production URL.

---

Need help? Check the main README.md or open an issue!

