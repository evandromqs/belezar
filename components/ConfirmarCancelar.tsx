"use client";
import { cancelarAgendamento } from "@/app/actions";

export default function BotaoCancelar({ id }: { id: number }) {
  return (
    <form
      action={cancelarAgendamento}
      onSubmit={(e) => { if (!confirm("Cancelar este agendamento?")) e.preventDefault(); }}
    >
      <input type="hidden" name="id" value={id} />
      <button className="btn perigo peq">Cancelar</button>
    </form>
  );
}
