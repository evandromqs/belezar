"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const abas = [
  ["/painel", "Agenda"], ["/painel/servicos", "Serviços"],
  ["/painel/profissionais", "Profissionais"], ["/painel/configuracoes", "Meu salão"],
];
export default function AbasPainel() {
  const p = usePathname();
  return (
    <nav className="abas" aria-label="Painel">
      {abas.map(([h, t]) => <Link key={h} href={h} className={p === h ? "ativa" : ""}>{t}</Link>)}
    </nav>
  );
}
