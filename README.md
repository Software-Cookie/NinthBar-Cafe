<div align="center">

<img src=".github/assets/banner.svg" alt="Ninth Bar: a scroll-driven 3D story of a specialty coffee cafe" width="100%">

<br>

[![Live site](https://img.shields.io/badge/Live_site-ninth--bar--cafe.vercel.app-c98a45?style=for-the-badge&logo=vercel&logoColor=white)](https://ninth-bar-cafe.vercel.app)
![Next.js](https://img.shields.io/badge/Next.js_16-24150d?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-24150d?style=for-the-badge&logo=react&logoColor=61DAFB)
![Three.js](https://img.shields.io/badge/Three.js-24150d?style=for-the-badge&logo=threedotjs&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_v4-24150d?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)

**[Features](#features) · [Quick start](#quick-start) · [Make it yours](#make-it-yours) · [Deploy](#deploy) · [Project structure](#project-structure)**

</div>

<br>

Ninth Bar is the website of a specialty coffee cafe, told as a 3D story. As you scroll, the camera travels through a
small world of hand-modelled cups and products and follows one cup of coffee from bean to glass: *"It starts with one
bean"*, *"Nine bars of pressure"*, *"Then the milk"*, *"Or pour it over ice"*.

<p align="center">
  <a href="https://ninth-bar-cafe.vercel.app"><img src=".github/assets/screenshot.jpg" alt="Ninth Bar home page: a 3D coffee cup surrounded by floating beans" width="100%"></a>
</p>

## Features

| | |
|---|---|
| **3D scroll story** | Three.js through React Three Fiber, with a camera path driven by scroll position. GSAP and Framer Motion handle the animation, and Lenis smooths the scrolling. |
| **Complete cafe site** | Story, Signature drinks, Menu, About, Gallery and Visit sections, with an order-ahead overlay. |
| **Data-driven menu** | Drinks, descriptions and prices live in [`src/lib/menu.ts`](src/lib/menu.ts). Prices are formatted for the cafe's currency. |
| **Fast on phones** | A device check lowers the 3D detail on weaker phones and tablets so scrolling stays smooth. |
| **One file to rebrand** | Name, address, map, phone, WhatsApp, Instagram, opening hours and currency are all in [`src/lib/site.ts`](src/lib/site.ts). |

## Quick start

**You need:** Node.js 20.9 or newer, and npm.

```bash
git clone https://github.com/Software-Cookie/NinthBar-Cafe.git
cd NinthBar-Cafe
npm install
npm run dev
```

Open **http://localhost:3000** and scroll.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server with hot reload |
| `npm run build` | Builds the production site |
| `npm start` | Serves the production build (run `npm run build` first) |
| `npm run typecheck` | Checks all TypeScript |

## Make it yours

1. Open [`src/lib/site.ts`](src/lib/site.ts) and replace the placeholder details: name, address, map query, phone,
   WhatsApp number (digits only, with country code), Instagram, opening hours and currency.
2. Edit the drinks and prices in [`src/lib/menu.ts`](src/lib/menu.ts).
3. Replace the photos in [`public/images/`](public/images) with your own, keeping the same file names.

Nothing else needs to change.

## Deploy

The site is a standard Next.js app, so it deploys to Vercel with no settings:

1. Push your copy to GitHub.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Click **Deploy**. Every later push to `main` redeploys automatically.

## Project structure

```
src/
  app/                  layout, page and global styles
  components/
    sections/           Nav, Story, Signature, MenuSection, About, Gallery, Visit, Overlays
    three/              StoryCanvas, StoryWorld, Vessels, ProductStage, geometry, materials
    ui/                 motion helpers and providers
  lib/
    site.ts             every business detail (edit this)
    menu.ts             drinks and prices
    store.ts            UI state (Zustand)
    useDevice.ts        picks the right 3D quality for the device
public/images/          photos
```

## Tech stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Three.js with React Three Fiber, GSAP, Framer Motion,
Lenis, Zustand, Lucide icons, and Playwright for browser checks.

<div align="center">
<br>
<img src=".github/assets/footer.svg" width="100%" alt="">
<sub>Built by <a href="https://github.com/Software-Cookie">Sivaprasad Pearlapaati</a> · <a href="https://sivaprasad.live">sivaprasad.live</a></sub>
</div>
