"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

/** Barra fixa de chamada no celular; some enquanto o Plano Fundador / formulário está na tela. */
export default function CtaFixo({ vagas }: { vagas: number }) {
  const [oculta, setOculta] = useState(false);
  useEffect(() => {
    const alvo = document.getElementById("plano");
    if (!alvo) return;
    const o = new IntersectionObserver(([e]) => setOculta(e.isIntersecting), { threshold: 0.15 });
    o.observe(alvo);
    return () => o.disconnect();
  }, []);
  return (
    <div className={`h-cta-fixo ${oculta ? "oculta" : ""}`}>
      <div>
        <b>Plano Fundador</b>
        <span>{vagas > 0 ? `${vagas} de 10 vagas abertas` : "Entre na lista de espera"}</span>
      </div>
      {vagas > 0
        ? <Link href="/cadastro?tipo=dono" className="btn ouro">Cadastrar salão</Link>
        : <a href="#lista-espera" className="btn ouro">Entrar na lista</a>}
    </div>
  );
}
