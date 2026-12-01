# Infinite Estate

An interactive real-estate experience built around a Three.js city scene, property discovery, and room-by-room tours. The project includes a cinematic map introduction ending at Almina Tower in Esenyurt, Istanbul.

## What is included

- Responsive property discovery with search, filters, sorting, favorites, and comparison.
- Property detail pages with image galleries, room navigation, and visit-request forms.
- A persistent Three.js scene with day/night lighting and selectable buildings.
- A skippable geographic intro using MapLibre, OpenStreetMap-based map data, and satellite imagery.

This is a front-end demonstration. Property listings are local sample data, and visit requests are saved in the current browser only; there is no booking backend.

## Stack

- Vue 3, TypeScript, Vite, Vue Router, and Pinia
- Three.js and GSAP
- MapLibre GL for the geographic intro

## Run locally

Use a Node.js version supported by the project (`^22.18.0` or `>=24.12.0`).

```sh
npm install
npm run dev
```

Check types and create a production build:

```sh
npm run build
```

To preview the production build locally:

```sh
npm run build-only
npm run preview
```

## Project layout

```text
src/
  components/
    core/       Three.js scene host
    intro/      Geographic introduction
    property/   Property detail, booking, and media components
  core/         Three.js scene and building models
  data/         Local demonstration listings
  router/       Application routes
  services/     Property data access
  stores/       Property and user state
  views/        Route-level pages
```

## Map data and attribution

The introduction loads map tiles and satellite imagery from external providers. Availability and usage terms are controlled by those providers. Map data attribution is shown in the map control while the introduction is active.
