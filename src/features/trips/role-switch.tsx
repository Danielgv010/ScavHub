"use client";
import { useOptimistic } from "react";
import { ActionForm } from "@/components/action-form";
import { useI18n } from "@/features/i18n/provider";
import { setMember } from "./actions";
import { ROLES, type Role } from "./roles";

/** Moves the highlight as soon as you tap, and moves it back if saving fails. */
export function RoleSwitch({ tripId, userId, role }: { tripId: string; userId: string; role: Role }) {
  const { t } = useI18n();
  const [shown, setShown] = useOptimistic(role);
  return (
    <ActionForm success={t.roleSaved} className="seg" action={async (form) => {
      setShown(form.get("role") as Role);
      await setMember(tripId, form);
    }}>
      <input type="hidden" name="userId" value={userId} />
      {ROLES.map((r) => (
        <button key={r} name="role" value={r} aria-pressed={shown === r} className="seg-item">{t[r]}</button>
      ))}
    </ActionForm>
  );
}
