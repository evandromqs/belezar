import Link from "next/link";
import { todos } from "@/lib/db";
import { hhmm, brl } from "@/lib/tempo";

export const metadata = { title: "Salões" };
export const dynamic = "force-dynamic";

export default async function Saloes({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const termo = `%${q.trim()}%`;
  // Só aparecem salões prontos para receber agendamentos (com serviço e profissional ativos).
  const saloes = await todos(
    `SELECT s.*,
       (SELECT MIN(preco) FROM servicos WHERE salao_id = s.id AND ativo = 1) AS a_partir,
       (SELECT COUNT(*) FROM servicos WHERE salao_id = s.id AND ativo = 1) AS n_servicos
     FROM saloes s
     WHERE (s.nome ILIKE ? OR s.cidade ILIKE ?)
       AND EXISTS (SELECT 1 FROM servicos WHERE salao_id = s.id AND ativo = 1)
       AND EXISTS (SELECT 1 FROM profissionais WHERE salao_id = s.id AND ativo = 1)
     ORDER BY s.fundador DESC, s.nome`, termo, termo);
  return (
    <div className="pagina"><div className="container">
      <h1>Escolha seu salão</h1>
      <form className="linha" style={{ justifyContent: "flex-start", marginBottom: 26 }}>
        <input name="q" defaultValue={q} placeholder="Buscar por nome ou cidade" style={{ maxWidth: 360 }} aria-label="Buscar salão" />
        <button className="btn">Buscar</button>
        {q && <Link href="/saloes" className="btn sec">Limpar</Link>}
      </form>
      {saloes.length === 0 ? (
        <div className="vazio cartao"><h3>Nenhum salão encontrado</h3><p>{q ? "Tente outra busca." : "Ainda não há salões com agenda aberta. Volte em breve!"}</p></div>
      ) : (
        <div className="grade-cartoes">
          {saloes.map((s) => (
            <Link key={s.id} href={`/saloes/${s.slug}`} style={{ textDecoration: "none", color: "inherit" }}>
              <article className="cartao" style={{ height: "100%" }}>
                <div className="linha" style={{ alignItems: "flex-start" }}>
                  <h3 style={{ marginBottom: 4 }}>{s.nome}</h3>
                  {s.fundador ? <span className="etiqueta ouro">Fundador</span> : null}
                </div>
                <p className="suave" style={{ marginBottom: 8 }}>📍 {s.cidade}{s.endereco ? ` · ${s.endereco}` : ""}</p>
                {s.descricao && <p className="pequeno">{s.descricao}</p>}
                <p className="pequeno suave" style={{ margin: 0 }}>{s.n_servicos} serviço(s) · a partir de {brl(s.a_partir)} · {hhmm(s.abre)}–{hhmm(s.fecha)}</p>
              </article>
            </Link>
          ))}
        </div>
      )}
    </div></div>
  );
}
