"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { sendLeadNotification } from "@/features/notifications/server/sendLeadNotification";
import { requireAdminSession } from "@/lib/auth/adminSession";

export interface ResendLeadNotificationResult {
  ok: boolean;
  message: string;
}

/** Nova tentativa do aviso por e-mail, só para admin. Um aviso já enviado nunca sai de novo. */
export async function resendLeadNotification(leadId: string): Promise<ResendLeadNotificationResult> {
  await requireAdminSession();

  const id = z.uuid().safeParse(leadId);
  if (!id.success) return { ok: false, message: "Identificador de projeto inválido." };

  const outcome = await sendLeadNotification(id.data, "manual");
  revalidatePath(`/admin/leads/${id.data}`);
  switch (outcome) {
    case "sent":
      return { ok: true, message: "Aviso enviado." };
    case "already_sent":
      return { ok: true, message: "Este aviso já tinha sido enviado." };
    case "in_progress":
      return { ok: false, message: "Já existe um envio em andamento. Aguarde dois minutos." };
    case "failed":
      return { ok: false, message: "O aviso não foi enviado. O projeto continua salvo aqui." };
  }
}
