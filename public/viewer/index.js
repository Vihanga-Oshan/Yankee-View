import * as THREE from "three";
import { SparkControls, SparkRenderer, SplatLoader, SplatMesh } from "@sparkjsdev/spark";

const pageUrl = new URL(location.href);
const viewerMode = pageUrl.searchParams.get("mode") === "hero" ? "hero" : "full";
const isHeroMode = viewerMode === "hero";

const projects = {
  "cactus-garden": {
    title: "Cactus Garden",
    modelPath: "/models/cactus-garden/scene.sog",
    posterPath: "/models/cactus-garden/poster.png",
    settingsPath: "/models/cactus-garden/settings.json"
  },
  "dorfplatz-interlaken": {
    title: "Dorfplatz Interlaken",
    modelPath: "/models/dorfplatz-interlaken/scene.sog",
    posterPath: "/models/dorfplatz-interlaken/poster.png",
    settingsPath: "/models/dorfplatz-interlaken/settings.json"
  },
  "inside-seem-kirke-denmark": {
    title: "Inside Seem Kirke",
    modelPath: "/models/inside-seem-kirke-denmark/scene.sog",
    posterPath: "/models/inside-seem-kirke-denmark/poster.png",
    settingsPath: "/models/inside-seem-kirke-denmark/settings.json"
  },
  "smart-room-colmap-lfs": {
    title: "Smart Room",
    modelPath: "/models/smart-room-colmap-lfs/scene.sog",
    posterPath: "/models/smart-room-colmap-lfs/poster.png",
    settingsPath: "/models/smart-room-colmap-lfs/settings.json"
  }
};

const QUALITY_LEVELS = {
  low: {
    label: "Low",
    pixelRatioCap: 0.8,
    lodSplatScale: 0.55,
    lodRenderScale: 2.2,
    maxStdDev: Math.sqrt(5)
  },
  medium: {
    label: "Balanced",
    pixelRatioCap: 1,
    lodSplatScale: 0.82,
    lodRenderScale: 1.4,
    maxStdDev: Math.sqrt(6)
  },
  high: {
    label: "High",
    pixelRatioCap: 1.35,
    lodSplatScale: 1.08,
    lodRenderScale: 1,
    maxStdDev: Math.sqrt(8)
  }
};

// Global vertical nudge applied to initial camera Y (meters)
const GLOBAL_CAMERA_Y_NUDGE = 5.0;

const defaultSettings = {
  background: {
    color: [0.04, 0.05, 0.07]
  },
  cameras: []
};

const state = {
  activeProject: null,
  settings: defaultSettings,
  renderer: null,
  spark: null,
  scene: null,
  camera: null,
  controls: null,
  clock: null,
  splatMesh: null,
  qualityKey: "medium",
  qualitySource: "Auto",
  manualQuality: "auto",
  shouldGateLoad: false,
  renderScale: 1,
  progress: 0,
  currentLookTarget: null,
  heroTour: [],
  heroTourIndex: 0,
  heroAdvanceTimer: null,
  cameraTransition: null,
  fpsSample: {
    totalFrames: 0,
    totalSeconds: 0,
    cooldown: 0
  }
};

const shell = document.querySelector(".viewer-shell");
const canvas = document.getElementById("viewerCanvas");
const posterBackdrop = document.getElementById("posterBackdrop");
const projectTitle = document.getElementById("projectTitle");
const networkSummary = document.getElementById("networkSummary");
const qualityChip = document.getElementById("qualityChip");
const networkChip = document.getElementById("networkChip");
const statusCard = document.getElementById("statusCard");
const statusLabel = document.getElementById("statusLabel");
const statusMeta = document.getElementById("statusMeta");
const statusCopy = document.getElementById("statusCopy");
const progressFill = document.getElementById("progressFill");
const loadButton = document.getElementById("loadButton");
const heroPointLabel = document.getElementById("heroPointLabel");

const getRouteSlug = () =>
  decodeURIComponent(location.pathname.replace(/^\/viewer\/?/, "").replace(/\/$/, ""));

const getConnection = () =>
  navigator.connection || navigator.mozConnection || navigator.webkitConnection || null;

const getManualQualityPreference = () => {
  const value = pageUrl.searchParams.get("quality") || localStorage.getItem("berl-view-quality") || "auto";
  return ["auto", "low", "high"].includes(value) ? value : "auto";
};

const persistQualityPreference = (value) => {
  localStorage.setItem("berl-view-quality", value);

  const url = new URL(location.href);

  if (value === "auto") {
    url.searchParams.delete("quality");
  } else {
    url.searchParams.set("quality", value);
  }

  location.href = url.toString();
};

const readProjectSettings = async (project) => {
  if (!project?.settingsPath) {
    return defaultSettings;
  }

  try {
    const response = await fetch(project.settingsPath, { cache: "force-cache" });
    if (!response.ok) {
      return defaultSettings;
    }

    return {
      ...defaultSettings,
      ...(await response.json())
    };
  } catch {
    return defaultSettings;
  }
};

const detectAutoQuality = () => {
  const connection = getConnection();
  const effectiveType = connection?.effectiveType ?? "unknown";
  const saveData = Boolean(connection?.saveData);
  const downlink = connection?.downlink ?? 0;
  const memory = navigator.deviceMemory ?? 4;
  const cpu = navigator.hardwareConcurrency ?? 4;
  const isSmallViewport = window.innerWidth < 768;

  if (
    saveData ||
    effectiveType === "slow-2g" ||
    effectiveType === "2g" ||
    downlink > 0 && downlink < 1.2 ||
    memory <= 2 ||
    cpu <= 4
  ) {
    return {
      qualityKey: "low",
      shouldGateLoad: saveData || effectiveType === "slow-2g" || effectiveType === "2g",
      note: saveData
        ? "Data Saver is on, so the viewer starts in a light preset."
        : "This connection or device looks constrained, so the viewer starts lighter."
    };
  }

  if (effectiveType === "3g" || downlink > 0 && downlink < 4 || isSmallViewport) {
    return {
      qualityKey: "medium",
      shouldGateLoad: false,
      note: "Balanced quality is enabled for smoother loading and rendering."
    };
  }

  return {
    qualityKey: "high",
    shouldGateLoad: false,
    note: "High quality is enabled for this network and device."
  };
};

const resolveQualityProfile = () => {
  state.manualQuality = getManualQualityPreference();

  if (state.manualQuality === "low") {
    return {
      qualityKey: "low",
      qualitySource: "Manual",
      shouldGateLoad: false,
      note: "Low quality was selected manually."
    };
  }

  if (state.manualQuality === "high") {
    return {
      qualityKey: "high",
      qualitySource: "Manual",
      shouldGateLoad: false,
      note: "High quality was selected manually."
    };
  }

  const auto = detectAutoQuality();

  return {
    ...auto,
    qualitySource: "Auto"
  };
};

const updateProgress = (value, label, meta, copy) => {
  state.progress = Math.max(0, Math.min(100, value));
  progressFill.style.width = `${state.progress}%`;
  statusCard.querySelector('[role="progressbar"]').setAttribute("aria-valuenow", String(Math.round(state.progress)));

  if (label) {
    statusLabel.textContent = label;
  }

  if (meta) {
    statusMeta.textContent = meta;
  }

  if (copy) {
    statusCopy.textContent = copy;
  }
};

const applyBackground = () => {
  const backgroundColor = state.settings.background?.color ?? defaultSettings.background.color;
  const color = new THREE.Color(backgroundColor[0], backgroundColor[1], backgroundColor[2]);

  state.scene.background = color;
  state.renderer.setClearColor(color, 1);
};

const applyInitialCamera = () => {
  const initial = state.settings.cameras?.[0]?.initial;
  const fallbackPosition = new THREE.Vector3(0, 1.4, 6);
  const fallbackTarget = new THREE.Vector3(0, 0.8, 0);

  if (initial?.position?.length === 3) {
    state.camera.position.set(initial.position[0], initial.position[1], initial.position[2]);
  } else {
    state.camera.position.copy(fallbackPosition);
  }

  // Apply global vertical nudge to the initial camera position so it starts
  // slightly above model ground for better visibility.
  if (typeof GLOBAL_CAMERA_Y_NUDGE === 'number' && isFinite(GLOBAL_CAMERA_Y_NUDGE)) {
    state.camera.position.y += GLOBAL_CAMERA_Y_NUDGE;
  }

  if (typeof initial?.fov === "number") {
    state.camera.fov = initial.fov;
    state.camera.updateProjectionMatrix();
  }

  const target =
    initial?.target?.length === 3
      ? new THREE.Vector3(initial.target[0], initial.target[1], initial.target[2])
      : fallbackTarget;

  state.currentLookTarget = target.clone();
  state.camera.lookAt(target);
};

const setQualityBadges = (profile) => {
  const connection = getConnection();
  const networkValue = connection?.effectiveType ?? "unknown";

  qualityChip.textContent = `Quality: ${QUALITY_LEVELS[profile.qualityKey].label} (${profile.qualitySource})`;
  networkChip.textContent = `Network: ${networkValue}${connection?.saveData ? " + Save-Data" : ""}`;
  networkSummary.textContent = profile.note;

  document.querySelectorAll("[data-quality]").forEach((button) => {
    const key = button.getAttribute("data-quality");
    const isActive =
      (key === "auto" && state.manualQuality === "auto") ||
      (key === "low" && state.manualQuality === "low") ||
      (key === "high" && state.manualQuality === "high");

    button.classList.toggle("is-active", isActive);
  });
};

const updatePoster = () => {
  if (!state.activeProject?.posterPath) {
    return;
  }

  posterBackdrop.style.backgroundImage = [
    "linear-gradient(180deg, rgba(4, 6, 8, 0.12), rgba(4, 6, 8, 0.78))",
    "radial-gradient(circle at center, rgba(129, 200, 255, 0.18), transparent 34%)",
    `url("${state.activeProject.posterPath}")`
  ].join(", ");
};

const applyPixelRatio = () => {
  const preset = QUALITY_LEVELS[state.qualityKey];
  const nextRatio = Math.min(window.devicePixelRatio || 1, preset.pixelRatioCap) * state.renderScale;
  state.renderer.setPixelRatio(Math.max(0.5, nextRatio));
};

const onResize = () => {
  if (!state.renderer || !state.camera) {
    return;
  }

  state.camera.aspect = window.innerWidth / window.innerHeight;
  state.camera.updateProjectionMatrix();
  applyPixelRatio();
  state.renderer.setSize(window.innerWidth, window.innerHeight, false);
};

const initRenderer = () => {
  state.renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
    powerPreference: "high-performance"
  });
  state.renderer.setSize(window.innerWidth, window.innerHeight, false);

  state.scene = new THREE.Scene();
  state.camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.01, 1000);
  state.camera.up.set(0, -1, 0);
  state.clock = new THREE.Clock();

  const quality = QUALITY_LEVELS[state.qualityKey];

  state.spark = new SparkRenderer({
    renderer: state.renderer,
    lodSplatScale: quality.lodSplatScale,
    lodRenderScale: quality.lodRenderScale,
    maxStdDev: quality.maxStdDev
  });

  state.scene.add(state.spark);

  if (!isHeroMode) {
    state.controls = new SparkControls({ canvas });
  }

  applyPixelRatio();
  applyBackground();
  applyInitialCamera();
};

const clearHeroAdvanceTimer = () => {
  if (!state.heroAdvanceTimer) {
    return;
  }

  window.clearTimeout(state.heroAdvanceTimer);
  state.heroAdvanceTimer = null;
};

const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const setCameraPose = (point) => {
  const position = point.position;
  const target = point.target;

  state.camera.position.set(position[0], position[1], position[2]);

  if (typeof point.fov === "number") {
    state.camera.fov = point.fov;
    state.camera.updateProjectionMatrix();
  }

  state.currentLookTarget = new THREE.Vector3(target[0], target[1], target[2]);
  state.camera.lookAt(state.currentLookTarget);
};

const beginCameraTransition = (point, durationMs = 1700) => {
  const startTarget = state.currentLookTarget?.clone() ?? new THREE.Vector3(0, 0, 0);

  state.cameraTransition = {
    startedAt: performance.now(),
    durationMs,
    fromPosition: state.camera.position.clone(),
    toPosition: new THREE.Vector3(point.position[0], point.position[1], point.position[2]),
    fromTarget: startTarget,
    toTarget: new THREE.Vector3(point.target[0], point.target[1], point.target[2]),
    fromFov: state.camera.fov,
    toFov: typeof point.fov === "number" ? point.fov : state.camera.fov
  };
};

const getFallbackHeroTour = () => {
  const initial = state.settings.cameras?.[0]?.initial;
  const position = initial?.position ?? [8.4, 4.1, 8.9];
  const target = initial?.target ?? [0.3, -0.4, 0.53];
  const fov = initial?.fov ?? 70;

  return [
    {
      label: "Viewpoint 01",
      position,
      target,
      fov,
      dwellMs: 4200
    },
    {
      label: "Viewpoint 02",
      position: [position[0] + 1.9, position[1] - 0.3, position[2] - 2.1],
      target,
      fov,
      dwellMs: 4200
    },
    {
      label: "Viewpoint 03",
      position: [position[0] - 2.3, position[1] + 0.6, position[2] + 2.4],
      target,
      fov,
      dwellMs: 4200
    }
  ];
};

const getHeroTour = () => {
  const points = Array.isArray(state.settings.heroTour) ? state.settings.heroTour : [];
  return points.length > 0 ? points : getFallbackHeroTour();
};

const scheduleHeroAdvance = (delayMs) => {
  clearHeroAdvanceTimer();
  state.heroAdvanceTimer = window.setTimeout(() => {
    goToHeroPoint((state.heroTourIndex + 1) % state.heroTour.length, true);
  }, delayMs);
};

const goToHeroPoint = (index, animate) => {
  if (!state.heroTour.length) {
    return;
  }

  const nextPoint = state.heroTour[index];
  state.heroTourIndex = index;

  if (heroPointLabel) {
    heroPointLabel.textContent = nextPoint.label ?? `Viewpoint ${String(index + 1).padStart(2, "0")}`;
  }

  if (animate) {
    beginCameraTransition(nextPoint, nextPoint.transitionMs ?? 1700);
  } else {
    setCameraPose(nextPoint);
  }

  scheduleHeroAdvance(nextPoint.dwellMs ?? 4200);
};

const setupHeroMode = () => {
  shell.classList.add("is-hero");
  state.heroTour = getHeroTour();
  state.heroTourIndex = 0;
  canvas.style.cursor = "pointer";

  canvas.addEventListener("click", () => {
    goToHeroPoint((state.heroTourIndex + 1) % state.heroTour.length, true);
  });

  goToHeroPoint(0, false);
};

const disposeCurrentSplat = () => {
  if (!state.splatMesh) {
    return;
  }

  state.scene.remove(state.splatMesh);
  state.splatMesh = null;
  state.cameraTransition = null;
  clearHeroAdvanceTimer();
};

const attachFrameAdaptiveScaling = () => {
  const sample = state.fpsSample;

  state.renderer.setAnimationLoop(() => {
    const delta = state.clock.getDelta();
    const now = performance.now();

    if (state.cameraTransition) {
      const { startedAt, durationMs, fromPosition, toPosition, fromTarget, toTarget, fromFov, toFov } =
        state.cameraTransition;
      const rawT = Math.min(1, (now - startedAt) / durationMs);
      const t = easeInOutCubic(rawT);

      state.camera.position.lerpVectors(fromPosition, toPosition, t);

      const lookTarget = new THREE.Vector3().lerpVectors(fromTarget, toTarget, t);
      state.currentLookTarget = lookTarget;
      state.camera.fov = fromFov + (toFov - fromFov) * t;
      state.camera.updateProjectionMatrix();
      state.camera.lookAt(lookTarget);

      if (rawT >= 1) {
        state.cameraTransition = null;
      }
    }

    state.controls?.update(state.camera);
    state.renderer.render(state.scene, state.camera);

    sample.totalFrames += 1;
    sample.totalSeconds += delta;

    if (sample.cooldown > 0) {
      sample.cooldown -= delta;
    }

    if (sample.totalSeconds < 3 || sample.cooldown > 0) {
      return;
    }

    const fps = sample.totalFrames / sample.totalSeconds;
    sample.totalFrames = 0;
    sample.totalSeconds = 0;

    if (fps < 28 && state.renderScale > 0.6) {
      state.renderScale = Math.max(0.6, state.renderScale - 0.12);
      applyPixelRatio();
      sample.cooldown = 4;
      statusCopy.textContent = "The viewer reduced render resolution to keep navigation smoother.";
      return;
    }

    if (fps > 52 && state.renderScale < 1) {
      state.renderScale = Math.min(1, state.renderScale + 0.08);
      applyPixelRatio();
      sample.cooldown = 5;
    }
  });
};

const loadScene = async () => {
  loadButton.classList.add("is-hidden");
  shell.classList.remove("is-error");

  updateProgress(
    8,
    "Preparing scene",
    "8%",
    "Fetching project settings and starting the Spark renderer."
  );

  if (!state.renderer) {
    initRenderer();
    if (isHeroMode) {
      setupHeroMode();
    }
    attachFrameAdaptiveScaling();
    window.addEventListener("resize", onResize);
  }

  disposeCurrentSplat();
  applyBackground();
  applyInitialCamera();

  try {
    console.debug("Attempting to load model:", state.activeProject.modelPath);

    const loader = new SplatLoader();

    updateProgress(
      14,
      "Downloading splats",
      "Starting",
      "The viewer is loading the Gaussian splat asset for this project."
    );

    const packedSplats = await loader.loadAsync(state.activeProject.modelPath, (event) => {
      if (event.type !== "progress") {
        return;
      }

      const progress = event.lengthComputable && event.total > 0
        ? Math.min(82, 14 + (event.loaded / event.total) * 58)
        : 32;

      updateProgress(
        progress,
        "Downloading splats",
        event.lengthComputable
          ? `${Math.round((event.loaded / event.total) * 100)}%`
          : `${Math.round(event.loaded / 1024 / 1024)} MB`,
        "Large scenes can take longer on mobile networks, so the viewer streams progress here."
      );
    });

    updateProgress(
      86,
      "Building adaptive detail",
      "Optimizing",
      "Spark is preparing level-of-detail data so the scene stays responsive."
    );

    const splatMesh = new SplatMesh({
      packedSplats,
      lod: true
    });

    state.splatMesh = splatMesh;
    state.scene.add(splatMesh);

    if (splatMesh.initialized) {
      await splatMesh.initialized;
    }
    // After the splat mesh initializes, try to ensure the initial camera
    // sits above the scene. Many Gaussian-splat captures have model geometry
    // near y=0; if the camera starts below the scene, lift it to a sensible
    // height. Respect explicit `initial` camera in settings unless it
    // clearly places the camera below the model.
    try {
      splatMesh.updateMatrixWorld(true);
      let box = new THREE.Box3().setFromObject(splatMesh);
      if (!box.isEmpty()) {
        const downwardLift = Math.max(0, -box.min.y + 0.5);
        if (downwardLift > 0) {
          splatMesh.position.y += downwardLift;
          splatMesh.updateMatrixWorld(true);
          box = new THREE.Box3().setFromObject(splatMesh);
        }

        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxSize = Math.max(size.x, size.z, 1);
        const desiredY = box.max.y + Math.max(8, size.y * 0.8) + GLOBAL_CAMERA_Y_NUDGE;
        const desiredZ = center.z + maxSize * 2.5;

        console.log('Camera auto-adjust:', {
          boxMin: box.min,
          boxMax: box.max,
          boxSize: size,
          desiredY,
          desiredZ,
          liftApplied: downwardLift
        });

        state.camera.position.set(center.x, desiredY, desiredZ);
        state.camera.lookAt(center);
        state.camera.updateProjectionMatrix();
      } else {
        console.warn('Camera auto-adjust: computed empty bounds for splat mesh');
      }
    } catch (e) {
      console.warn('Could not compute scene bounds to auto-adjust camera', e);
    }

    updateProgress(
      100,
      "Scene ready",
      QUALITY_LEVELS[state.qualityKey].label,
      "The model is live. Use the quality buttons if you want a lighter or sharper render."
    );

    shell.classList.add("is-ready");
  } catch (error) {
    console.error(error);
    shell.classList.add("is-error");
    updateProgress(
      0,
      "Unable to load scene",
      "Error",
      "The poster is still available, but the 3D asset could not be loaded in this browser session."
    );
    loadButton.classList.remove("is-hidden");
  }
};

const setupQualityButtons = () => {
  document.querySelectorAll("[data-quality]").forEach((button) => {
    button.addEventListener("click", () => {
      const value = button.getAttribute("data-quality");
      persistQualityPreference(value);
    });
  });

  document.querySelector('[data-action="reset"]').addEventListener("click", () => {
    applyInitialCamera();
  });

  document.querySelector('[data-action="reload"]').addEventListener("click", async () => {
    await loadScene();
  });
};

const init = async () => {
  const slug = getRouteSlug();
  state.activeProject = projects[slug] ?? projects["cactus-garden"];
  state.settings = await readProjectSettings(state.activeProject);

  // Make the controls compact and vertically stacked on the right side.
  const controlsEl = document.querySelector('.viewer-card--controls');
  if (controlsEl) {
    controlsEl.classList.add('compact');
    // Remove the two visible chips (quality/network) and collapse remaining
    // controls into a hidden dropdown toggled by a small button.
    try {
      const chipRow = controlsEl.querySelector('.chip-row');
      if (chipRow) {
        chipRow.remove();
      }

      // Create toggle button
      const toggle = document.createElement('button');
      toggle.className = 'control-toggle';
      toggle.type = 'button';
      toggle.setAttribute('aria-expanded', 'false');
      toggle.title = 'Open viewer controls';
      toggle.innerHTML = '<span>☰</span>';

      // Create dropdown container and move existing control rows into it
      const dropdown = document.createElement('div');
      dropdown.className = 'control-dropdown is-closed';

      // Move all direct children (quality buttons, reset/reload, help) into dropdown
      const directChildren = Array.from(controlsEl.querySelectorAll(':scope > *'));
      for (const child of directChildren) {
        if (child === toggle || child === dropdown) continue;
        dropdown.appendChild(child);
      }

      // Append toggle and dropdown to controls element
      controlsEl.appendChild(toggle);
      controlsEl.appendChild(dropdown);

      // Toggle handler
      toggle.addEventListener('click', () => {
        const closed = dropdown.classList.toggle('is-closed');
        toggle.setAttribute('aria-expanded', String(!closed));
      });
    } catch (e) {
      console.error('Failed to initialize compact controls dropdown', e);
    }
  }

  projectTitle.textContent = state.activeProject.title;
  document.title = `Berl View - ${state.activeProject.title}`;
  updatePoster();

  const profile = resolveQualityProfile();
  state.qualityKey = profile.qualityKey;
  state.qualitySource = profile.qualitySource;
  state.shouldGateLoad = isHeroMode ? false : profile.shouldGateLoad;

  setQualityBadges(profile);

  if (!window.WebGL2RenderingContext) {
    shell.classList.add("is-error");
    updateProgress(
      0,
      "WebGL2 unavailable",
      "Fallback only",
      "This browser cannot start the Spark renderer, so only the poster fallback is available."
    );
    return;
  }

  if (state.shouldGateLoad) {
    updateProgress(
      0,
      "Connection-aware start",
      "Paused",
      "This device requested a lighter start, so the 3D scene will load when you choose."
    );
    loadButton.classList.remove("is-hidden");
    loadButton.addEventListener("click", () => {
      loadScene();
    }, { once: true });
    return;
  }

  await loadScene();
};

setupQualityButtons();
init();
