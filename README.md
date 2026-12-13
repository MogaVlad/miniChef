<p align="center">
  <img src="src/assets/logo.png" alt="miniChef" width="300">
</p>

<p align="center">
  Enter the ingredients you have, pick a category, and AI writes three step-by-step recipes.
</p>

<p align="center">
  <a href="https://minichef-ai.vercel.app"><b>Try the live demo</b></a>
</p>

<p align="center">
  <a href="https://github.com/MogaVlad/miniChef/actions/workflows/ci.yml"><img src="https://github.com/MogaVlad/miniChef/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
</p>

![The home page, with a box for the ingredients and links to saved examples](docs/home.jpg)

## Try it in a minute

1. Open the [live demo](https://minichef-ai.vercel.app) and click one of the examples under the search box. They are real AI answers that were saved, so they open at once.
2. Type your own ingredients to get new recipes. Try adding "bricks" to see a request refused.
3. On the login page, choose **Continue with a demo account** to save recipes and share them on the Community page.

## Features

- **Recipes from your ingredients:** three recipes at a time, with quantities, timed steps and a total time.
- **Requests that make sense:** the AI refuses things that aren't food, and ingredients that contradict the category, such as beef in Vegetarian.
- **Saved recipes:** keep the recipes you like in your account.
- **Community page:** share a recipe, filter by category, and like or save what others posted. The most liked recipes appear on the home page.
- **Moderation:** recipes with blocked words, and exact copies of existing recipes, can't be posted.
- **Works on phones** and with the keyboard.

| Pick a category | Read the recipe |
| --- | --- |
| ![Eight categories to choose from](docs/categories.jpg) | ![A tomato soup recipe with its ingredients and steps](docs/recipes.jpg) |

## How it works

```mermaid
flowchart LR
  A[Ingredients and category] --> B{Valid request?}
  B -- no --> C[Error message]
  B -- yes --> D{Saved example?}
  D -- yes --> E[Saved recipes, labelled as saved]
  D -- no --> F[Gemini]
  F -- recipes --> G[Checked and shown]
  F -- refused --> H[Reason shown]
  F -- unavailable --> I[Example from the same category, labelled]
```

- The server checks and limits the input, then sends it to Gemini separately from the instructions, so text typed as an "ingredient" isn't mixed with the app's own rules.
- Gemini has to answer in a fixed JSON format. The server checks the format and adds up the step times itself, so the total always matches the steps.
- If the first model is overloaded, the app tries again and then uses a second one. If both fail, it shows a saved example and says that it isn't based on your ingredients.
- Each visitor gets 8 AI requests every 10 minutes. The count is kept in the server's memory, so it slows down heavy use but isn't a strict limit.

### Accounts

miniChef can keep its data in two places:

| | Without Supabase (the live demo) | With Supabase |
| --- | --- | --- |
| Accounts | In your browser, with the password stored as a salted hash | Supabase Auth |
| Recipes, posts and likes | In your browser, visible only to you | PostgreSQL, shared between users |
| Who can change what | Only you use that browser | Row Level Security rules on all four tables |

## Tech stack

Next.js 16, React 19, TypeScript, Tailwind CSS, Google Gemini, Supabase (optional), Vitest, GitHub Actions, Vercel

## Run it on your computer

You need [Node.js 24](https://nodejs.org).

```powershell
git clone https://github.com/MogaVlad/miniChef.git
cd miniChef
npm install
npm run dev
```

Then open http://localhost:3000. The saved examples, accounts and community work without any setup.

To get new recipes, create a key in [Google AI Studio](https://aistudio.google.com/apikey) and put it in a file called `.env`:

```
GEMINI_KEY=your_key
```

<details>
<summary><b>Connect a Supabase database (optional)</b></summary>

1. Create a project at [supabase.com](https://supabase.com).
2. Run [`supabase-schema.sql`](supabase-schema.sql) in its SQL Editor. It creates the four tables and their access rules.
3. Copy the project URL and the anon key from the project's API settings into `.env`:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

</details>

### Checks

```powershell
npm run lint
npm test
npm run build
```

The tests use a stand-in for Gemini, so they need no key. `npm run record` asks the real model for any saved example that is missing from [`saved-recipes.json`](src/data/saved-recipes.json).

## Where things are

| Folder | What it holds |
| --- | --- |
| `src/app` | The pages, and the recipe endpoint in `api/generate-recipes` |
| `src/components` | The parts the pages share |
| `src/context` | Accounts, saved recipes and the community, each with a browser version and a Supabase version |
| `src/lib` | The prompt, the checks on recipes, the request limit and moderation |
| `src/data` | The saved examples |
| `tests` | The tests |

## About the project

I designed and built miniChef on my own. The first version comes from my web development internship at **Cylex** in August 2023. In 2026 I rebuilt it with Gemini, accounts, saved recipes, the community page, tests and this demo.

The recipes are written by AI and nobody has tested them, so check them before you cook, above all for allergies and cooking temperatures.

## License

[GNU General Public License v3.0](LICENSE)

Copyright (c) 2023-2026 Moga Vlad-Mihai
