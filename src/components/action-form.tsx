"use client";
import { unstable_rethrow } from "next/navigation";
import { useTransition } from "react";
import { useI18n } from "@/features/i18n/provider";
import { useCloseModal } from "./modal";
import { useToast } from "./toast";

/** A form for server actions that always tells the user what happened. */
export function ActionForm({ action, success, className, children }: {
  action: (form: FormData) => Promise<unknown>; success: string; className?: string; children: React.ReactNode;
}) {
  const [pending, start] = useTransition();
  const toast = useToast();
  const close = useCloseModal();
  const { t } = useI18n();
  return (
    <form className={className} action={(form) => start(async () => {
      try {
        await action(form);
        toast(success);
        close();
      } catch (error) {
        // Redirects arrive as errors: confirm, then let Next.js navigate.
        try { unstable_rethrow(error); } catch (redirect) { toast(success); throw redirect; }
        toast(t.actionError, true);
      }
    })}>
      <fieldset disabled={pending} className="contents">{children}</fieldset>
    </form>
  );
}
