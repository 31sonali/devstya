"use client";

/**
 * Lightweight zero-dependency shared state read directly inside R3F's useFrame()
 * loop so changing service tabs, process steps, or scroll progress morphs the
 * live 3D ribbon sculpture smoothly at 60fps with ZERO React re-renders.
 */
export const stageStore = {
  /** Active service tab index (0..7) on Home / Services */
  serviceIndex: 0,
  /** Active execution process step index (0..4) */
  processStep: 0,
  /** Current scroll progress (0..1) */
  scroll: 0,
  /** Normalized mouse pointer (-0.5..0.5) */
  pointerX: 0,
  pointerY: 0,
  /** True while transitioning between routes (centers & spins the real 3D ribbon sculpture) */
  transitionActive: false,
};

export function setStageService(index: number) {
  stageStore.serviceIndex = index;
}

export function setStageProcessStep(index: number) {
  stageStore.processStep = index;
}

export function setStageTransition(active: boolean) {
  stageStore.transitionActive = active;
}
