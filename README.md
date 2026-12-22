# Swiggy Mainstage: vendor view

Student concept with invented data. Not an official app. Vite, React and TypeScript, with no database, backend or sign-in.

## Run it
Needs Node 22.18 or newer.

    npm install
    npm run dev      # open the address it prints
    npm test         # checks that the sample data agrees with itself
    npm run build    # makes one file, dist/index.html

## Host it on Vercel
1. Create an empty GitHub repository and push this folder to it.
2. In Vercel choose Add New, Project, then import that repository.
3. Keep the Vite preset and press Deploy. There are no keys or settings to add.

## What to try
- Accept a booking request
- Send a quote to a club
- Publish a new price
- Plan jobs and days off
- Read the payment statement
- Apply for a food stall
- Reply to a review

## Where things live
- `src/view.tsx`: every screen of this view
- `src/core/gen.ts`: the sample data; `src/core/rules.ts`: fees, approvals and money
- `src/core/theme.css`: colours and fonts; `src/core/config.ts`: name
- `src/core/images`: pictures. Add one with the right name (see `ASSET-LIST.md`) and it replaces the coloured icon.

The five view projects share an identical `src/core`. If you change it in one, copy it to the others. `FLOWS.md` explains every flow, the fees and what is simulated.
