"use client";

import { BackgroundRippleEffect } from "@/components/ui/background-ripple-effect";

type HeroSectionProps = {
  viewerHref: string;
  projectCount: number;
};

export function HeroSection({ viewerHref, projectCount: _projectCount }: HeroSectionProps) {
  return (
    <section className="hero-stage">
      <div className="hero-ripple-shell">
        <div className="hero-ripple-grid" aria-hidden="true">
          <BackgroundRippleEffect rows={18} cols={34} cellSize={62} />
        </div>
        <div className="hero-ripple-glow" aria-hidden="true" />

        <div className="hero-ripple-content">
          <p className="eyebrow">Berl View in Spatial Capture</p>
          <h1>
            Experience the next
            evolution of <span>3D visualization.</span>
          </h1>
          <p className="hero__lede">
            Berl View turns raw points, complex data, and visual concepts into
            immersive 3D reality that feels inevitable.
          </p>
          <div className="hero__actions">
            <a className="button button--solid" href={viewerHref}>
              Launch Viewer
            </a>
            <a
              className="button button--outline hero__button-secondary"
              href="#projects"
            >
              Explore Projects
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
