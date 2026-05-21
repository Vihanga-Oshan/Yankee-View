import { useState } from "react";

type ModelPreviewProps = {
  title: string;
  src: string;
  autoLoad?: boolean;
  featured?: boolean;
};

export function ModelPreview({
  title,
  src,
  autoLoad = false,
  featured = false
}: ModelPreviewProps) {
  const [isLoaded, setIsLoaded] = useState(autoLoad);

  return (
    <div className={featured ? "model-preview model-preview--featured" : "model-preview"}>
      {isLoaded ? (
        <iframe
          className="model-preview__frame"
          title={`${title} live preview`}
          loading="lazy"
          allow="fullscreen; xr-spatial-tracking"
          src={src}
        />
      ) : (
        <button
          className="model-preview__loader"
          type="button"
          onClick={() => setIsLoaded(true)}
          aria-label={`Load 3D preview for ${title}`}
        >
          <span className="model-preview__orb" aria-hidden="true" />
          <span className="model-preview__eyebrow">3D Splat Preview</span>
          <strong>{title}</strong>
          <span>Load model preview</span>
        </button>
      )}
    </div>
  );
}
