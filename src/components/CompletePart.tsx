"use client";

import { useActionState } from "react";
import { completeTaskAction, type ActionResult } from "@/app/actions/study";

/** marks one part done — the only thing that writes a real "خلصت" for a part */
export function CompletePart({ taskId, label = "خلصت الجزء" }: { taskId: string; label?: string }) {
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(completeTaskAction, {});
  return (
    <form action={formAction} className="plr-actions__btns">
      <input type="hidden" name="taskId" value={taskId} />
      <button className="btn btn--primary" type="submit" disabled={pending}>
        {pending ? "بنحفظ..." : label}
      </button>
      {state.error ? <span className="tiny" style={{ color: "#a3271b" }}>{state.error}</span> : null}
    </form>
  );
}
