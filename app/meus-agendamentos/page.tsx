import Link from "next/link";
import { exigirUsuario } from "@/lib/auth";
import { todos } from "@/lib/db";
import { agoraMin, brl, dataLonga, hhmm, hoje } from "@/lib/tempo";
import BotaoCancelar from "@/components/ConfirmarCancelar";

export const metadata = { title: "Meus agendamentos" };
export const dynamic = "force-dynamic";

export default async function Meus({ searchParams }: { searchParams: Promise<{ novo?: string }> }) {
  const u = await exigirUsuario("cliente", "/meus-agendamentos");
  const { novo } = await searchParams;
  const todosAg = await todos(
    `SELECT a.*, s.nome AS servico, p.nome AS profissional, sa.nome AS salao, sa.slug, sa.endereco, sa.cidade
     FROM agendamentos a
     JOIN servicos s ON s.id = a.servico_id
     JOIN profissionais p ON p.id = a.profissional_id
     JOIN saloes sa ON sa.id = a.salao_id
     WHERE a.cliente_id = ? ORDER BY a.data, a.inicio`, u.id);
  const h = hoje(), agora = agoraMin();
  const passou = (a: { data: string; fim: number }) => a.data < h || (a.data === h && a.fim <= agora);
  const proximos = todosAg.filter((a) => a.status === "confirmado" && !passou(a as never));
  const historico = todosAg.filter((a) => !proximos.includes(a)).reverse();
  return (
    <div className="pagina"><div className="container" style={{ maxWidth: 860 }}>
      <h1>Meus agendamentos</h1>
      <p className="suave">Olá, {u.nome.split(" ")[0]}!</p>
      {novo && <div className="aviso ok" role="status">Agendamento confirmado! Te esperamos lá. 💜</div>}

      <h2 style={{ fontSize: "1.4rem" }}>Próximos</h2>
      {proximos.length === 0 ? (
        <div className="cartao vazio"><p>Você não tem horários marcados.</p><Link href="/saloes" className="btn">Encontrar um salão</Link></div>
      ) : proximos.map((a) => (
        <article key={a.id} className="cartao" style={{ marginBottom: 14 }}>
          <div className="linha">
            <div>
              <span className="etiqueta ok">Confirmado</span>
              <h3 style={{ margin: "8px 0 2px" }}>{a.servico} · {brl(a.preco)}</h3>
              <p style={{ margin: 0 }}><b>{dataLonga(a.data)}</b>, {hhmm(a.inicio)}–{hhmm(a.fim)} com {a.profissional}</p>
              <p className="suave pequeno" style={{ margin: 0 }}><Link href={`/saloes/${a.slug}`}>{a.salao}</Link> · {a.endereco || a.cidade}</p>
            </div>
            <BotaoCancelar id={a.id} />
          </div>
        </article>
      ))}

      {historico.length > 0 && (
        <>
          <h2 style={{ fontSize: "1.4rem", marginTop: 36 }}>Histórico</h2>
          <div className="cartao lista">
            {historico.map((a) => (
              <div key={a.id} className="linha" style={{ opacity: a.status === "cancelado" ? .6 : 1 }}>
                <div>
                  <b>{a.servico}</b> — {a.salao}<br />
                  <span className="suave pequeno">{dataLonga(a.data)}, {hhmm(a.inicio)} com {a.profissional}</span>
                </div>
                <span className={`etiqueta ${a.status === "cancelado" ? "cinza" : ""}`}>{a.status === "cancelado" ? "Cancelado" : "Concluído"}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div></div>
  );
}
