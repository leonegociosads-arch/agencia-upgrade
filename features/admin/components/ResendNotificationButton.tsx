"use client";

import { useState, useTransition } from "react";
import Alert from "@/features/design-system/components/Alert";
import Button from "@/features/design-system/components/Button";
import { resendLeadNotification, type ResendLeadNotificationResult } from "../actions/resendLeadNotification";

/** Botão de nova tentativa do aviso por e-mail. Só aparece quando o aviso ainda não saiu. */
export default function ResendNotificationButton({ leadId }: { leadId: string }) {
  const [result, setResult] = useState<ResendLeadNotificationResult | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <>
      {result && <Alert tone={result.ok ? "success" : "error"}>{result.message}</Alert>}
      <Button
        type="button"
        size="sm"
        disabled={isPending}
        onClick={() => startTransition(async () => setResult(await resendLeadNotification(leadId)))}
      >
        {isPending ? "Enviando..." : "Enviar aviso agora"}
      </Button>
    </>
  );
}
