import { exigirUsuario, salaoDoDono } from "@/lib/auth";
import { todos } from "@/lib/db";
import { brl, duracaoTxt } from "@/lib/tempo";
import FormAcao from "@/components/FormAcao";
import { alternarServico, criarServico } from "../../actions";

export default async function Servicos() {
  const u = await exigirUsuario("dono", "/painel");
  const salao = (await salaoDoDono(u.id))!;
  const servicos = await todos("SELECT * FROM servicos WHERE salao_id = ? ORDER BY ativo DESC, nome", salao.id);
  return (
    <div className="grade2" style={{ alignItems: "start" }}>
      <div className="cartao">
        <h3>Novo serviço</h3>
        <FormAcao action={criarServico} rotulo="Adicionar serviço" limpar>
          <div className="campo"><label htmlFor="nome">Nome</label><input id="nome" name="nome" required placeholder="Ex.: Corte feminino" /></div>
          <div className="grade2">
            <div className="campo"><label htmlFor="preco">Preço (R$)</label><input id="preco" name="preco" required inputMode="decimal" placeholder="80,00" /></div>
            <div className="campo"><label htmlFor="duracao">Duração</label>
              <select id="duracao" name="duracao" defaultValue="60">
                {[15, 30, 45, 60, 90, 120, 150, 180, 240].map((m) => <option key={m} value={m}>{duracaoTxt(m)}</option>)}
              </select>
            </div>
          </div>
        </FormAcao>
      </div>
      <div className="cartao">
        <h3>Serviços do salão</h3>
        {servicos.length === 0 ? <p className="suave">Nenhum serviço ainda.</p> : (
          <div className="lista">
            {servicos.map((s) => (
              <div key={s.id} className="linha" style={{ opacity: s.ativo ? 1 : .55 }}>
                <div><b>{s.nome}</b><br /><span className="suave pequeno">{duracaoTxt(s.duracao)} · {brl(s.preco)}{s.ativo ? "" : " · desativado"}</span></div>
                <form action={alternarServico}><input type="hidden" name="id" value={s.id} /><button className="btn sec peq">{s.ativo ? "Desativar" : "Reativar"}</button></form>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
