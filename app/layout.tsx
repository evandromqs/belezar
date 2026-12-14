import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { usuarioAtual } from "@/lib/auth";
import { sair } from "./actions";
import Logo from "@/components/Logo";

export const metadata: Metadata = {
  title: { default: "Belezar — Agendamento online para salões de beleza", template: "%s · Belezar" },
  description: "Agenda online para salões de beleza. Seus clientes escolhem serviço, profissional e horário livre; você enche a agenda sem trocar mensagens. Plano Fundador: 30 dias grátis.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#8f1d52" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const u = await usuarioAtual();
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <header className="topo">
          <div className="container">
            <Link href="/" className="logo" aria-label="Belezar, página inicial"><Logo /></Link>
            <nav className="nav" aria-label="Principal">
              <Link href="/saloes" className="nav-saloes">Salões</Link>
              {!u && <Link href="/#plano" className="so-desktop">Para salões</Link>}
              {u?.papel === "cliente" && <Link href="/meus-agendamentos">Meus horários</Link>}
              {u?.papel === "dono" && <Link href="/painel">Painel</Link>}
              {u ? (
                <form action={sair}><button className="link">Sair</button></form>
              ) : (
                <>
                  <Link href="/entrar">Entrar</Link>
                  <Link href="/cadastro" className="btn peq">Criar conta</Link>
                </>
              )}
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="rodape">
          <div className="container linha">
            <span>© {new Date().getFullYear()} Belezar. Feito para quem faz a beleza acontecer.</span>
            <span><Link href="/saloes">Encontrar salão</Link> · <Link href="/#plano">Plano Fundador</Link></span>
          </div>
        </footer>
      </body>
    </html>
  );
}
