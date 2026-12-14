"use client";
import FormAcao from "./FormAcao";
import { entrarNaListaEspera } from "@/app/actions";

export default function ListaEspera() {
  return (
    <FormAcao action={entrarNaListaEspera} rotulo="Entrar na lista de espera" classeBotao="btn ouro grande" limpar>
      <div className="campo"><label htmlFor="le-nome">Seu nome</label><input id="le-nome" name="nome" required autoComplete="name" /></div>
      <div className="grade2">
        <div className="campo"><label htmlFor="le-salao">Nome do salão</label><input id="le-salao" name="salao" required /></div>
        <div className="campo"><label htmlFor="le-cidade">Cidade</label><input id="le-cidade" name="cidade" required /></div>
      </div>
      <div className="grade2">
        <div className="campo"><label htmlFor="le-email">E-mail</label><input id="le-email" name="email" type="email" required autoComplete="email" /></div>
        <div className="campo"><label htmlFor="le-wa">WhatsApp <span className="suave">(opcional)</span></label><input id="le-wa" name="whatsapp" inputMode="tel" autoComplete="tel" /></div>
      </div>
      <p className="pequeno suave">Sem compromisso e sem cartão. Avisamos quando abrir uma vaga fundadora.</p>
    </FormAcao>
  );
}
