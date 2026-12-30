"use client";

import { useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

type Desenho = {
  id_desenho: number;
  nome: string;
  ano_lancamento: number | null;
  imagem: string | null;
  video_url: string | null;
};

type TipoOpcao = "estudio" | "criador";

export default function PainelAdmin() {
  const router = useRouter();

  const [nomeAdmin, setNomeAdmin] = useState("");
  const [desenhos, setDesenhos] = useState<Desenho[]>([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);

  const [tipoOpcao, setTipoOpcao] = useState<TipoOpcao | null>(null);
  const [nomeOpcao, setNomeOpcao] = useState("");
  const [salvandoOpcao, setSalvandoOpcao] = useState(false);
  const [mensagemOpcao, setMensagemOpcao] = useState("");

  useEffect(() => {
    async function carregarPainel() {
      try {
        const sessao = await fetch("/api/admin/sessao");

        if (!sessao.ok) {
          router.replace("/admin");
          return;
        }

        const usuario = await sessao.json();
        setNomeAdmin(usuario.nome);

      const resposta = await fetch("/api/admin/desenhos", {
     credentials: "include",
        cache: "no-store",
      });

      const dados = await resposta.json();

        if (dados.sucesso) {
          setDesenhos(dados.desenhos);
        }
      } catch {
        router.replace("/admin");
      } finally {
        setCarregando(false);
      }
    }

    carregarPainel();
  }, [router]);

  async function sair() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin");
    router.refresh();
  }

  async function cadastrarOpcao(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (!tipoOpcao || !nomeOpcao.trim()) {
      setMensagemOpcao("Informe o nome.");
      return;
    }

    setSalvandoOpcao(true);
    setMensagemOpcao("");

    try {
      const resposta = await fetch("/api/admin/opcoes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          tipo: tipoOpcao,
          nome: nomeOpcao.trim(),
        }),
      });

      const dados = await resposta.json();

      if (resposta.status === 401) {
        router.replace("/admin");
        return;
      }

      if (!resposta.ok || !dados.sucesso) {
        setMensagemOpcao(dados.mensagem || "Não foi possível cadastrar.");
        return;
      }

      setMensagemOpcao(
        tipoOpcao === "estudio"
          ? "Estúdio cadastrado com sucesso!"
          : "Criador cadastrado com sucesso!"
      );

      setNomeOpcao("");
    } catch {
      setMensagemOpcao("Erro de conexão ao cadastrar.");
    } finally {
      setSalvandoOpcao(false);
    }
  }

  async function excluirDesenho(desenho: Desenho) {
    const confirmado = window.confirm(
      `Tem certeza que deseja excluir "${desenho.nome}"? Esta ação não poderá ser desfeita.`
    );

    if (!confirmado) return;

    try {
      const resposta = await fetch(
        `/api/admin/desenhos/${desenho.id_desenho}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const dados = await resposta.json();

      if (resposta.status === 401) {
        router.replace("/admin");
        return;
      }

      if (!resposta.ok || !dados.sucesso) {
        alert(dados.mensagem || "Não foi possível excluir o desenho.");
        return;
      }

      setDesenhos((atuais) =>
        atuais.filter(
          (item) => item.id_desenho !== desenho.id_desenho
        )
      );

      alert("Desenho excluído com sucesso!");
    } catch {
      alert("Erro de conexão ao excluir o desenho.");
    }
  }
  const desenhosFiltrados = desenhos.filter((desenho) =>
    desenho.nome.toLowerCase().includes(busca.toLowerCase())
  );

  if (carregando) {
    return <main className="admin-panel-loading">Carregando painel...</main>;
  }

  return (
    <main className="admin-panel">
      <header className="admin-panel-header">
        <div className="admin-panel-brand">
          <span>DA</span>
          <div>
            <strong>DESENHOS ANTIGOS</strong>
            <small>PAINEL ADMINISTRATIVO</small>
          </div>
        </div>

        <div className="admin-panel-user">
          <span>Olá, {nomeAdmin}</span>
          <button onClick={sair}>SAIR</button>
        </div>
      </header>

      <section className="admin-panel-content">
        <div className="admin-panel-title">
          <div>
            <span>GERENCIAMENTO</span>
            <h1>Painel administrativo</h1>
            <p>Gerencie os desenhos, estúdios e criadores do catálogo.</p>
          </div>

          <div className="admin-panel-actions">
            <button
              className="admin-add-button"
              onClick={() => router.push("/admin/desenhos/novo")}
            >
              + ADICIONAR DESENHO
            </button>

            <button
              className="admin-add-button admin-add-secondary"
              onClick={() => {
                setTipoOpcao("estudio");
                setNomeOpcao("");
                setMensagemOpcao("");
              }}
            >
              + ADICIONAR ESTÚDIO
            </button>

            <button
              className="admin-add-button admin-add-secondary"
              onClick={() => {
                setTipoOpcao("criador");
                setNomeOpcao("");
                setMensagemOpcao("");
              }}
            >
              + ADICIONAR CRIADOR
            </button>
          </div>
        </div>

        <div className="admin-stats">
          <article className="admin-stat-card">
            <span>TOTAL DE DESENHOS</span>
            <strong>{desenhos.length}</strong>
            <small>Itens cadastrados no catálogo</small>
          </article>

          <article className="admin-stat-card">
            <span>VÍDEOS CADASTRADOS</span>
            <strong>{desenhos.filter((item) => item.video_url).length}</strong>
            <small>Desenhos com vídeo informado</small>
          </article>

          <article className="admin-stat-card">
            <span>CAPAS CADASTRADAS</span>
            <strong>{desenhos.filter((item) => item.imagem).length}</strong>
            <small>Desenhos com imagem informada</small>
          </article>
        </div>

        <section className="admin-catalog">
          <div className="admin-catalog-heading">
            <div>
              <h2>Catálogo de desenhos</h2>
              <p>{desenhosFiltrados.length} resultado(s)</p>
            </div>

            <input
              type="search"
              placeholder="Pesquisar desenho..."
              value={busca}
              onChange={(event) => setBusca(event.target.value)}
            />
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nome</th>
                  <th>Ano</th>
                  <th>Vídeo</th>
                  <th>Ações</th>
                </tr>
              </thead>

              <tbody>
                {desenhosFiltrados.map((desenho) => (
                  <tr key={desenho.id_desenho}>
                    <td>#{desenho.id_desenho}</td>
                    <td>{desenho.nome}</td>
                    <td>{desenho.ano_lancamento || "—"}</td>
                    <td>
                      <span className={desenho.video_url ? "admin-status-ok" : "admin-status-empty"}>
                        {desenho.video_url ? "Cadastrado" : "Sem vídeo"}
                      </span>
                    </td>
                    <td>
                      <button
                        className="admin-edit-button"
                        onClick={() => router.push(`/admin/desenhos/${desenho.id_desenho}`)}
                      >
                        EDITAR
                      </button>
                      <button
                        className="admin-delete-button"
                        onClick={() => excluirDesenho(desenho)}
                      >
                        EXCLUIR
                      </button>
                    </td>
                  </tr>
                ))}

                {desenhosFiltrados.length === 0 && (
                  <tr>
                    <td colSpan={5}>Nenhum desenho encontrado.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </section>

      {tipoOpcao && (
        <div className="admin-painel-modal-overlay">
          <section
            className="admin-painel-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-opcao-painel"
          >
            <button
              type="button"
              className="admin-painel-modal-close"
              onClick={() => setTipoOpcao(null)}
              aria-label="Fechar"
            >
              ×
            </button>

            <span>CADASTRO ADMINISTRATIVO</span>

            <h2 id="titulo-opcao-painel">
              {tipoOpcao === "estudio"
                ? "Adicionar estúdio"
                : "Adicionar criador"}
            </h2>

            <form onSubmit={cadastrarOpcao}>
              <label htmlFor="nome-opcao-painel">Nome</label>

              <input
                id="nome-opcao-painel"
                value={nomeOpcao}
                onChange={(event) => setNomeOpcao(event.target.value)}
                maxLength={255}
                placeholder={
                  tipoOpcao === "estudio"
                    ? "Digite o nome do estúdio"
                    : "Digite o nome do criador"
                }
                autoFocus
                required
              />

              {mensagemOpcao && (
                <p
                  className={
                    mensagemOpcao.includes("sucesso")
                      ? "admin-painel-modal-success"
                      : "admin-painel-modal-error"
                  }
                  role="status"
                >
                  {mensagemOpcao}
                </p>
              )}

              <div className="admin-painel-modal-actions">
                <button type="submit" disabled={salvandoOpcao}>
                  {salvandoOpcao ? "SALVANDO..." : "SALVAR CADASTRO"}
                </button>

                <button
                  type="button"
                  onClick={() => setTipoOpcao(null)}
                >
                  FECHAR
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

