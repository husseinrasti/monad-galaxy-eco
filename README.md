# Monad Galaxy

An immersive web-based discovery experience for the Monad ecosystem. Explore projects as planets in a cosmic galaxy, complete tasks, and earn badges.

## 🌌 Features

- **3D Galaxy View**: Interactive 3D visualization using React Three Fiber
- **Project Discovery**: Explore 100+ Monad ecosystem projects
- **Task Completion**: Complete engagement tasks for each project
- **Gamification**: Earn XP and badges for completing tasks
- **Progress Tracking**: Sign in to save your progress
- **Beautiful UI**: Clean, futuristic design with Monad branding

## 🚀 Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript
- **UI**: Tailwind CSS, shadcn/ui, Framer Motion
- **3D Graphics**: React Three Fiber, drei, Three.js
- **Authentication**: Clerk (email login)
- **Backend/Database**: Convex
- **Deployment**: Vercel (recommended)

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd monad-eco-galaxy
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Convex**
   ```bash
   npx convex dev
   ```
   This will:
   - Create a Convex project
   - Generate your `NEXT_PUBLIC_CONVEX_URL`
   - Set up the database schema

4. **Set up Clerk**
   - Go to [clerk.com](https://clerk.com) and create an account
   - Create a new application
   - Enable email authentication
   - Copy your API keys

5. **Configure environment variables**
   
   Create a `.env.local` file:
   ```env
   CONVEX_DEPLOYMENT=your-deployment-id
   NEXT_PUBLIC_CONVEX_URL=your-convex-url
   
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your-clerk-publishable-key
   CLERK_SECRET_KEY=your-clerk-secret-key
   ```

6. **Seed the database**
   
   The project includes 100+ Monad ecosystem projects. To seed the database:
   
   a. First, generate the seed data with tasks:
   ```bash
   npx ts-node scripts/generateSeedData.ts
   ```
   
   b. Then seed the database via the Convex dashboard:
   - Go to your Convex dashboard
   - Navigate to the "Functions" tab
   - Find and run the `seed:seedProjects` mutation
   - Upload the generated `scripts/seedData.json` as the projects argument

   Alternatively, you can seed programmatically from your app by calling the mutation.

7. **Run the development server**
   ```bash
   npm run dev
   ```

8. **Open the app**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🎮 Usage

### Exploring the Galaxy
- **Drag** to rotate the galaxy view
- **Scroll** to zoom in/out
- **Hover** over planets to see project info
- **Click** planets to open their project map

### Completing Tasks
- Click on any task card to open the link
- Tasks are automatically marked as complete when clicked (if signed in)
- Complete all tasks in a project to earn a badge and bonus XP

### Tracking Progress
- Sign in to save your progress
- View your total XP and badges in the navbar
- Track completion status for each project

## 📁 Project Structure

```
monad-eco-galaxy/
├── app/                      # Next.js app directory
│   ├── project/[id]/         # Project detail pages
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Galaxy view (home page)
├── components/               # React components
│   ├── galaxy/               # 3D galaxy components
│   │   ├── GalaxyScene.tsx
│   │   ├── MonadCore.tsx
│   │   ├── Planet.tsx
│   │   └── PlanetNodes.tsx
│   ├── navigation/           # Navigation components
│   │   └── Navbar.tsx
│   ├── project/              # Project-specific components
│   │   └── TaskPath.tsx
│   ├── providers/            # Context providers
│   │   └── ConvexClientProvider.tsx
│   └── ui/                   # UI components (shadcn)
│       ├── button.tsx
│       ├── card.tsx
│       └── tooltip.tsx
├── convex/                   # Convex backend
│   ├── projects.ts           # Project queries/mutations
│   ├── userProgress.ts       # Progress tracking
│   ├── seed.ts               # Seed functions
│   └── schema.ts             # Database schema
├── lib/                      # Utility functions
│   └── utils.ts
├── scripts/                  # Helper scripts
│   └── generateSeedData.ts
└── monad_ecosystem.json      # Raw project data
```

## 🎨 Design System

### Colors
- **Primary Purple**: `#836EF9` (Monad brand color)
- **Dark Background**: `#200052`, `#0E100F`
- **Accent Pink**: `#A0055D`
- **Light**: `#FBFAF9`

### Typography
- **Headings**: Space Grotesk
- **Body**: Inter

## 🔧 Development

### Running Convex in Development
```bash
npx convex dev
```

### Building for Production
```bash
npm run build
```

### Deploying to Vercel
```bash
vercel
```

Make sure to add your environment variables in the Vercel dashboard.

## 📝 Data Model

### Projects
- `name`: Project name
- `description`: Project description
- `category`: Array of categories (DeFi, Gaming, etc.)
- `logo`: Logo URL
- `website`: Website URL
- `twitter`: Twitter URL
- `tags`: Tags (App/Infra)
- `color`: Hex color for planet visualization
- `tasks`: Array of task objects

### Tasks
- `id`: Unique task identifier
- `label`: Task description
- `url`: Task link

### User Progress
- `userId`: Clerk user ID
- `projectId`: Reference to project
- `completedTasks`: Array of completed task IDs
- `xpEarned`: Total XP earned from this project
- `badgeEarned`: Whether badge has been earned

## 🎯 Features Roadmap

- [x] Galaxy 3D visualization
- [x] Project detail pages
- [x] Task completion system
- [x] Badge & XP system
- [x] User authentication
- [x] Progress tracking
- [ ] Leaderboard
- [ ] User profiles
- [ ] Social sharing
- [ ] Wallet connection
- [ ] On-chain achievements

## 📄 License

MIT

## 🤝 Contributing

Contributions are welcome! Please open an issue or submit a pull request.

## 💬 Support

For questions or issues, please open a GitHub issue or reach out to the Monad community.

---

Built with 💜 for the Monad ecosystem

