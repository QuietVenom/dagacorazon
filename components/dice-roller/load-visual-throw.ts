import type { ComponentType } from "react";
import type { VisualThrowProps } from "@/lib/dice-roller/contracts";

let cachedVisualThrow: ComponentType<VisualThrowProps> | undefined;

export async function loadVisualThrow(): Promise<
  ComponentType<VisualThrowProps>
> {
  if (cachedVisualThrow) return cachedVisualThrow;
  const visualModule = await import("@/components/dice-physics-overlay");
  cachedVisualThrow = visualModule.DicePhysicsOverlay;
  return cachedVisualThrow;
}
