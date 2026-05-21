"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { SparkRenderer, SplatMesh } from "@sparkjsdev/spark";
import type { GuidedPreviewPoint, Project } from "@/src/data/projects";

type FeaturedGuidedPreviewProps = {
  project: Project;
};

type PreviewStatus = "loading" | "ready" | "error";

const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function FeaturedGuidedPreview({ project }: FeaturedGuidedPreviewProps) {
  const preview = project.guidedPreview;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLButtonElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const sparkRef = useRef<SparkRenderer | null>(null);
  const splatMeshRef = useRef<SplatMesh | null>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const autoplayTimerRef = useRef<number | null>(null);
  const animationStateRef = useRef<{
    currentTarget: THREE.Vector3;
    transition: {
      startedAt: number;
      durationMs: number;
      fromPosition: THREE.Vector3;
      toPosition: THREE.Vector3;
      fromTarget: THREE.Vector3;
      toTarget: THREE.Vector3;
      fromFov: number;
      toFov: number;
    } | null;
  } | null>(null);

  const [status, setStatus] = useState<PreviewStatus>("loading");
  const [progress, setProgress] = useState(0);
  const [activePointIndex, setActivePointIndex] = useState(0);

  const points = preview?.points ?? [];
  const activePoint = points[activePointIndex] ?? null;

  useEffect(() => {
    if (!preview || !canvasRef.current || !stageRef.current || points.length === 0) {
      setStatus("error");
      return;
    }

    if (!window.WebGL2RenderingContext) {
      setStatus("error");
      return;
    }

    let disposed = false;

    const stageElement = stageRef.current;
    const canvasElement = canvasRef.current;
    const initialPoint = points[0];

    const clearAutoplay = () => {
      if (autoplayTimerRef.current !== null) {
        window.clearTimeout(autoplayTimerRef.current);
        autoplayTimerRef.current = null;
      }
    };

    const setCameraPose = (point: GuidedPreviewPoint) => {
      const camera = cameraRef.current;
      const animationState = animationStateRef.current;

      if (!camera || !animationState) {
        return;
      }

      camera.position.set(point.position[0], point.position[1], point.position[2]);
      camera.fov = point.fov;
      camera.updateProjectionMatrix();

      animationState.currentTarget = new THREE.Vector3(
        point.target[0],
        point.target[1],
        point.target[2]
      );
      camera.lookAt(animationState.currentTarget);
    };

    const resizeRenderer = () => {
      const renderer = rendererRef.current;
      const camera = cameraRef.current;
      const stage = stageRef.current;

      if (!renderer || !camera || !stage) {
        return;
      }

      const width = stage.clientWidth;
      const height = stage.clientHeight;

      if (width === 0 || height === 0) {
        return;
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    const renderer = new THREE.WebGLRenderer({
      canvas: canvasElement,
      antialias: false,
      alpha: false,
      powerPreference: "high-performance"
    });
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const backgroundColor = preview.backgroundColor ?? [0.92, 0.95, 0.9];
    const background = new THREE.Color(
      backgroundColor[0],
      backgroundColor[1],
      backgroundColor[2]
    );
    scene.background = background;
    renderer.setClearColor(background, 1);

    const camera = new THREE.PerspectiveCamera(
      initialPoint.fov,
      Math.max(stageElement.clientWidth, 1) / Math.max(stageElement.clientHeight, 1),
      0.01,
      1000
    );
    cameraRef.current = camera;

    animationStateRef.current = {
      currentTarget: new THREE.Vector3(
        initialPoint.target[0],
        initialPoint.target[1],
        initialPoint.target[2]
      ),
      transition: null
    };

    const spark = new SparkRenderer({
      renderer,
      lodSplatScale: 0.82,
      lodRenderScale: 1.35,
      maxStdDev: Math.sqrt(6)
    });
    sparkRef.current = spark;
    scene.add(spark);

    const splatMesh = new SplatMesh({
      url: project.modelPath,
      lod: true,
      onProgress: (event) => {
        if (disposed || event.type !== "progress") {
          return;
        }

        if (event.lengthComputable && event.total > 0) {
          setProgress(Math.round((event.loaded / event.total) * 100));
        } else {
          setProgress((current) => Math.min(95, current + 4));
        }
      }
    });
    splatMeshRef.current = splatMesh;
    scene.add(splatMesh);

    setCameraPose(initialPoint);
    resizeRenderer();

    if ("ResizeObserver" in window) {
      resizeObserverRef.current = new ResizeObserver(() => {
        resizeRenderer();
      });
      resizeObserverRef.current.observe(stageElement);
    } else {
      window.addEventListener("resize", resizeRenderer);
    }

    renderer.setAnimationLoop(() => {
      const animationState = animationStateRef.current;

      if (!animationState) {
        renderer.render(scene, camera);
        return;
      }

      if (animationState.transition) {
        const transition = animationState.transition;
        const rawT = Math.min(1, (performance.now() - transition.startedAt) / transition.durationMs);
        const t = easeInOutCubic(rawT);

        camera.position.set(
          lerp(transition.fromPosition.x, transition.toPosition.x, t),
          lerp(transition.fromPosition.y, transition.toPosition.y, t),
          lerp(transition.fromPosition.z, transition.toPosition.z, t)
        );

        animationState.currentTarget.set(
          lerp(transition.fromTarget.x, transition.toTarget.x, t),
          lerp(transition.fromTarget.y, transition.toTarget.y, t),
          lerp(transition.fromTarget.z, transition.toTarget.z, t)
        );

        camera.fov = lerp(transition.fromFov, transition.toFov, t);
        camera.updateProjectionMatrix();
        camera.lookAt(animationState.currentTarget);

        if (rawT >= 1) {
          animationState.transition = null;
        }
      }

      renderer.render(scene, camera);
    });

    splatMesh.initialized
      .then(() => {
        if (disposed) {
          return;
        }

        setProgress(100);
        setStatus("ready");
      })
      .catch((error) => {
        console.error(error);

        if (disposed) {
          return;
        }

        setStatus("error");
      });

    return () => {
      disposed = true;
      clearAutoplay();

      renderer.setAnimationLoop(null);

      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect();
        resizeObserverRef.current = null;
      } else {
        window.removeEventListener("resize", resizeRenderer);
      }

      if (splatMeshRef.current) {
        scene.remove(splatMeshRef.current);
        splatMeshRef.current.dispose();
        splatMeshRef.current = null;
      }

      if (sparkRef.current) {
        scene.remove(sparkRef.current);
        sparkRef.current = null;
      }

      renderer.dispose();
      rendererRef.current = null;
      sceneRef.current = null;
      cameraRef.current = null;
      animationStateRef.current = null;
    };
  }, [points, preview, project.modelPath]);

  useEffect(() => {
    if (status !== "ready" || points.length === 0) {
      return;
    }

    const camera = cameraRef.current;
    const animationState = animationStateRef.current;
    const point = points[activePointIndex];

    if (!camera || !animationState || !point) {
      return;
    }

    if (autoplayTimerRef.current !== null) {
      window.clearTimeout(autoplayTimerRef.current);
      autoplayTimerRef.current = null;
    }

    animationState.transition = {
      startedAt: performance.now(),
      durationMs: point.transitionMs ?? preview?.transitionMs ?? 1700,
      fromPosition: camera.position.clone(),
      toPosition: new THREE.Vector3(point.position[0], point.position[1], point.position[2]),
      fromTarget: animationState.currentTarget.clone(),
      toTarget: new THREE.Vector3(point.target[0], point.target[1], point.target[2]),
      fromFov: camera.fov,
      toFov: point.fov
    };

    autoplayTimerRef.current = window.setTimeout(() => {
      setActivePointIndex((currentIndex) => (currentIndex + 1) % points.length);
    }, point.dwellMs ?? preview?.dwellMs ?? 4200);

    return () => {
      if (autoplayTimerRef.current !== null) {
        window.clearTimeout(autoplayTimerRef.current);
        autoplayTimerRef.current = null;
      }
    };
  }, [activePointIndex, points, preview?.dwellMs, preview?.transitionMs, status]);

  const handleAdvance = () => {
    if (status !== "ready" || points.length <= 1) {
      return;
    }

    setActivePointIndex((currentIndex) => (currentIndex + 1) % points.length);
  };

  return (
    <div className="featured-guided-preview">
      <button
        ref={stageRef}
        className="featured-guided-preview__stage"
        type="button"
        onClick={handleAdvance}
        aria-label={`Advance the guided preview for ${project.title}`}
      >
        <canvas
          ref={canvasRef}
          className="featured-guided-preview__canvas"
          aria-hidden="true"
        />

        <img
          className={`featured-guided-preview__poster ${status === "ready" ? "is-hidden" : ""}`}
          src={project.posterPath ?? project.coverImage}
          alt={`${project.title} preview poster`}
        />

        <div className="featured-guided-preview__shade" aria-hidden="true" />

        <div className="featured-guided-preview__badge">
          <span>Guided Preview</span>
          <span>{status === "ready" ? "Auto + click" : "Preparing scene"}</span>
        </div>

        <div className="featured-guided-preview__caption">
          <p className="featured-guided-preview__eyebrow">{project.title}</p>
          <strong>
            {status === "error"
              ? "Preview unavailable"
              : activePoint?.label ?? "Loading featured preview"}
          </strong>
          <span>
            {status === "loading" && `Loading guided preview${progress > 0 ? ` ${progress}%` : "..."}`}
            {status === "ready" && "Click to move to the next camera point"}
            {status === "error" && "Using the poster fallback for now"}
          </span>
        </div>
      </button>
    </div>
  );
}
