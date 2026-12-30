"use client";

import { useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const router = useRouter();

  const [login, setLogin] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [verificando, setVerificando] = useState(true);

  useEffect(() => {
    async function verificarAcesso() {
      try {
        const resposta = await fetch("/api/admin/sessao");

        if (resposta.ok) {
          router.replace("/admin/painel");
          return;
        }
      } catch {
        // Mantém a tela de login disponível.
      }

      setVerificando(false);
    }

    verificarAcesso();
  }, [router]);

  async function entrar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErro("");
    setCarregando(true);

    try {
      const resposta = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ login, senha }),
      });

      const dados = await resposta.json();

      if (!resposta.ok || !dados.sucesso) {
        setErro(dados.mensagem || "Não foi possível entrar.");
        return;
      }

      router.push("/admin/painel");
      router.refresh();
    } catch {
      setErro("Erro de conexão. Tente novamente.");
    } finally {
      setCarregando(false);
    }
  }

  if (verificando) {
    return (
      <main className="admin-login-page">
        <p>Verificando acesso...</p>
      </main>
    );
  }

  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <div className="admin-login-brand">
          <span>DA</span>
          <div>
            <strong>DESENHOS ANTIGOS</strong>
            <small>PAINEL ADMINISTRATIVO</small>
          </div>
        </div>

        <div className="admin-login-heading">
          <span>ÁREA RESTRITA</span>
          <h1>Bem-vindo!</h1>
          <p>Entre com sua conta de administrador.</p>
        </div>

        <form onSubmit={entrar} className="admin-login-form">
          <label htmlFor="admin-login">Login</label>
          <input
            id="admin-login"
            type="text"
            value={login}
            onChange={(event) => setLogin(event.target.value)}
            placeholder="Seu login"
            autoComplete="username"
            maxLength={50}
            required
          />

          <label htmlFor="admin-senha">Senha</label>
          <input
            id="admin-senha"
            type="password"
            value={senha}
            onChange={(event) => setSenha(event.target.value)}
            placeholder="Sua senha"
            autoComplete="current-password"
            maxLength={200}
            required
          />

          {erro && <p className="admin-login-error">{erro}</p>}

          <button type="submit" disabled={carregando}>
            {carregando ? "ENTRANDO..." : "ACESSAR PAINEL"}
          </button>
        </form>

        <a href="/" className="admin-login-back">
          ← Voltar ao catálogo
        </a>
      </section>
    </main>
  );
}
