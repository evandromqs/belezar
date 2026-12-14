import { exigirUsuario, salaoDoDono } from "@/lib/auth";
import { todos } from "@/lib/db";
import FormAcao from "@/components/FormAcao";
import { alternarProfissional, criarProfissional, salvarServicosDoProfissional } from "../../actions";

export default async function Profissionais() {
  const u = await exigirUsuario("dono", "/painel");
  const salao = (await salaoDoDono(u.id))!;
  const profs = await todos("SELECT * FROM profissionais WHERE salao_id = ? ORDER BY ativo DESC, nome", salao.id);
  const servicos = await todos("SELECT id, nome FROM servicos WHERE salao_id = ? AND ativo = 1 ORDER BY nome", salao.id);
  const vinc = await todos(`SELECT ps.* FROM profissional_servicos ps JOIN profissionais p ON p.id = ps.profissional_id WHERE p.salao_id = ?`, salao.id);
  return (
    <div className="grade2" style={{ alignItems: "start" }}>
      <div className="cartao">
        <h3>Novo profissional</h3>
        <FormAcao action={criarProfissional} rotulo="Adicionar profissional" limpar>
          <div className="campo"><label htmlFor="nome">Nome</label><input id="nome" name="nome" required /></div>
          <div className="campo"><label htmlFor="esp">Especialidade</label><input id="esp" name="especialidade" placeholder="Ex.: Cabeleireira, Manicure" /></div>
          <p className="pequeno suave">Ele(a) começa fazendo todos os serviços ativos; ajuste na lista ao lado.</p>
        </FormAcao>
      </div>
      <div style={{ display: "grid", gap: 16 }}>
        {profs.length === 0 && <div className="cartao"><p className="suave">Nenhum profissional ainda.</p></div>}
        {profs.map((p) => (
          <div key={p.id} className="cartao" style={{ opacity: p.ativo ? 1 : .55 }}>
            <div className="linha">
              <div><h3 style={{ margin: 0 }}>{p.nome}</h3><span className="suave pequeno">{p.especialidade || "Profissional"}{p.ativo ? "" : " · desativado"}</span></div>
              <form action={alternarProfissional}><input type="hidden" name="id" value={p.id} /><button className="btn sec peq">{p.ativo ? "Desativar" : "Reativar"}</button></form>
            </div>
            {p.ativo && servicos.length > 0 && (
              <FormAcao action={salvarServicosDoProfissional} rotulo="Salvar serviços" classeBotao="btn sec peq">
                <input type="hidden" name="id" value={p.id} />
                <p className="pequeno" style={{ margin: "14px 0 8px", fontWeight: 600 }}>Realiza:</p>
                <div className="dias" style={{ marginBottom: 12 }}>
                  {servicos.map((s) => (
                    <label key={s.id}><input type="checkbox" name="servicos" value={s.id} defaultChecked={vinc.some((v) => v.profissional_id === p.id && v.servico_id === s.id)} /> {s.nome}</label>
                  ))}
                </div>
              </FormAcao>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
