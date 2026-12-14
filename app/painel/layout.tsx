import Link from "next/link";
import { exigirUsuario, salaoDoDono } from "@/lib/auth";
import { dataBR } from "@/lib/tempo";
import AbasPainel from "@/components/AbasPainel";
import FormAcao from "@/components/FormAcao";
import CamposSalao from "@/components/CamposSalao";
import { criarSalao } from "../actions";

export const metadata = { title: "Painel do salão" };
export const dynamic = "force-dynamic";

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const u = await exigirUsuario("dono", "/painel");
  const salao = await salaoDoDono(u.id);
  if (!salao) {
    return (
      <div className="pagina"><div className="estreito" style={{ maxWidth: 680 }}>
        <h1>Cadastre seu salão</h1>
        <p className="suave">Olá, {u.nome.split(" ")[0]}! Conte um pouco sobre o seu salão. Depois você adiciona serviços e equipe.</p>
        <div className="cartao">
          <FormAcao action={criarSalao} rotulo="Cadastrar salão">
            <CamposSalao />
          </FormAcao>
        </div>
      </div></div>
    );
  }
  return (
    <div className="pagina"><div className="container">
      <div className="linha" style={{ marginBottom: 18 }}>
        <div>
          <h1 style={{ marginBottom: 4 }}>{salao.nome}</h1>
          <Link href={`/saloes/${salao.slug}`} className="pequeno">Ver página pública de agendamento →</Link>
        </div>
        {salao.fundador ? (
          <div className="aviso info" style={{ margin: 0 }}>
            <b>✦ Plano Fundador</b> · grátis até {dataBR(salao.teste_ate)}<br />
            <span className="pequeno">Depois, R$ 39/mês travado por 12 meses.</span>
          </div>
        ) : null}
      </div>
      <AbasPainel />
      {children}
    </div></div>
  );
}
