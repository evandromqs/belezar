"use client";
import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import type { Estado } from "@/app/actions";

export function Enviar({ children, className = "btn" }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return <button className={className} disabled={pending}>{pending ? "Aguarde…" : children}</button>;
}

/** Formulário ligado a uma server action, com mensagens de erro/sucesso. */
export default function FormAcao({
  action, children, rotulo, className, limpar = false, classeBotao,
}: {
  action: (s: Estado, f: FormData) => Promise<Estado>;
  children: React.ReactNode; rotulo: string; className?: string; limpar?: boolean; classeBotao?: string;
}) {
  const [estado, acao] = useActionState(async (s: Estado, f: FormData) => {
    const r = await action(s, f);
    return r ? { ...r } : r;
  }, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (limpar && estado?.ok) ref.current?.reset(); }, [estado, limpar]);
  return (
    <form action={acao} className={className} ref={ref}>
      {estado?.erro && <div className="aviso erro" role="alert">{estado.erro}</div>}
      {estado?.ok && <div className="aviso ok" role="status">{estado.ok}</div>}
      {children}
      <Enviar className={classeBotao}>{rotulo}</Enviar>
    </form>
  );
}
