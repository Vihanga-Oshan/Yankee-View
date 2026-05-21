export type GuidedPreviewPoint = {
  label: string;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  dwellMs?: number;
  transitionMs?: number;
};

export type GuidedPreview = {
  backgroundColor?: [number, number, number];
  dwellMs?: number;
  transitionMs?: number;
  points: GuidedPreviewPoint[];
};

export type Project = {
  slug: string;
  title: string;
  category: string;
  location: string;
  year: string;
  summary: string;
  heroImage: string;
  coverImage: string;
  modelPath: string;
  embedUrl?: string;
  posterPath?: string;
  settingsPath?: string;
  guidedPreview?: GuidedPreview;
  featured: boolean;
};

export const projects: Project[] = [
  {
    slug: "dorfplatz-interlaken",
    title: "Dorfplatz Interlaken",
    category: "Town Square Capture",
    location: "Interlaken, Switzerland",
    year: "2026",
    summary:
      "A public square captured as a navigable Gaussian splat scene with open circulation, architectural context, and street-level viewing.",
    heroImage: "/hero/iron-sanctuary-hero.svg",
    coverImage: "/covers/iron-sanctuary.svg",
    modelPath: "/models/dorfplatz-interlaken/scene.sog",
    posterPath: "/models/dorfplatz-interlaken/poster.png",
    settingsPath: "/models/dorfplatz-interlaken/settings.json",
    featured: false
  },
  {
    slug: "cactus-garden",
    title: "Cactus Garden",
    category: "Landscape Capture",
    location: "Garden Environment",
    year: "2026",
    summary:
      "A landscape-focused splat reconstruction designed to preserve depth, planting layout, and immersive walkable exploration.",
    heroImage: "/hero/coastline-acre-hero.svg",
    coverImage: "/covers/coastline-acre.svg",
    modelPath: "/models/cactus-garden/scene.sog",
    posterPath: "/models/cactus-garden/poster.png",
    settingsPath: "/models/cactus-garden/settings.json",
    guidedPreview: {
      backgroundColor: [0.92, 0.95, 0.9],
      dwellMs: 4300,
      transitionMs: 1700,
      // position = camera xyz, target = look-at xyz
      points: [
        {
          label: "Garden overview",
          position: [8.937, 4.319, 9.133],
          target: [0.305, -0.434, 0.531],
          fov: 70,
          dwellMs: 4600,
          transitionMs: 1800
        },
        {
          label: "Path edge",
          position: [10.884, 3.972, 7.112],
          target: [0.305, -0.434, 0.531],
          fov: 68
        },
        {
          label: "Planting line",
          position: [6.251, 4.841, 11.287],
          target: [0.305, -0.434, 0.531],
          fov: 72
        }
      ]
    },
    featured: true
  },
  {
    slug: "inside-seem-kirke-denmark",
    title: "Inside Seem Kirke",
    category: "Heritage Interior",
    location: "Seem, Denmark",
    year: "2026",
    summary:
      "A church interior captured as a calm walkthrough scene with architectural detail, soft light, and spatial context.",
    heroImage: "/models/inside-seem-kirke-denmark/poster.png",
    coverImage: "/models/inside-seem-kirke-denmark/poster.png",
    modelPath: "/models/inside-seem-kirke-denmark/scene.sog",
    posterPath: "/models/inside-seem-kirke-denmark/poster.png",
    settingsPath: "/models/inside-seem-kirke-denmark/settings.json",
    featured: false
  },
  {
    slug: "smart-room-colmap-lfs",
    title: "Smart Room",
    category: "Interior Scan",
    location: "Private Room",
    year: "2026",
    summary:
      "A compact room scan prepared for fast browser inspection, useful for interiors, layouts, and real-estate previews.",
    heroImage: "/models/smart-room-colmap-lfs/poster.png",
    coverImage: "/models/smart-room-colmap-lfs/poster.png",
    modelPath: "/models/smart-room-colmap-lfs/scene.sog",
    posterPath: "/models/smart-room-colmap-lfs/poster.png",
    settingsPath: "/models/smart-room-colmap-lfs/settings.json",
    featured: false
  }
];

export const featuredProject =
  projects.find((project) => project.featured) ?? projects[0];
