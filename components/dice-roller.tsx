"use client";

import { DiceRollerPanel } from "@/components/dice-roller/dice-roller-panel";
import { useDiceRollerController } from "@/components/dice-roller/use-dice-roller-controller";

export function DiceRoller() {
  const controller = useDiceRollerController();
  const { VisualThrow, activeVisualThrow } = controller;

  return (
    <>
      {VisualThrow &&
        activeVisualThrow &&
        activeVisualThrow.phase !== "loading" && (
          <VisualThrow
            attemptId={activeVisualThrow.attempt.id}
            dice={activeVisualThrow.attempt.visualDice}
            onResult={controller.handleVisualResult}
            onFinished={controller.handleVisualFinished}
            onError={controller.handleVisualError}
          />
        )}
      <DiceRollerPanel controller={controller} />
    </>
  );
}
