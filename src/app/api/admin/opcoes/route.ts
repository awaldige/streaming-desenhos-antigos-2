import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { verificarSessaoAdmin } from "../../../../lib/auth";

async function adminAutorizado() {
  const sessao = await verificarSessaoAdmin();

  if (!sessao) return false;

  const usuario = await prisma.usuarios.findUnique({
    where: { id_usuario: sessao.userId },
    select: { nivel: true },
  });

  return usuario?.nivel === "admin";
}

export async function GET() {
  try {
    if (!(await adminAutorizado())) {
      return NextResponse.json(
        { sucesso: false, mensagem: "Acesso não autorizado." },
        { status: 401 }
      );
    }

    const [estudios, criadores] = await Promise.all([
      prisma.estudios.findMany({
        orderBy: { nome: "asc" },
        select: { id_estudio: true, nome: true },
      }),
      prisma.criadores.findMany({
        orderBy: { nome: "asc" },
        select: { id_criador: true, nome: true },
      }),
    ]);

    return NextResponse.json({
      sucesso: true,
      estudios,
      criadores,
    });
  } catch (error) {
    console.error("Erro ao carregar opções administrativas:", error);

    return NextResponse.json(
      { sucesso: false, mensagem: "Não foi possível carregar as opções." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    if (!(await adminAutorizado())) {
      return NextResponse.json(
        { sucesso: false, mensagem: "Acesso não autorizado." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const tipo = body.tipo;
    const nome = typeof body.nome === "string" ? body.nome.trim() : "";

    if (tipo !== "estudio" && tipo !== "criador") {
      return NextResponse.json(
        { sucesso: false, mensagem: "Tipo de cadastro inválido." },
        { status: 400 }
      );
    }

    if (!nome || nome.length > 255) {
      return NextResponse.json(
        { sucesso: false, mensagem: "Informe um nome de até 255 caracteres." },
        { status: 400 }
      );
    }

    if (tipo === "estudio") {
      const existente = await prisma.estudios.findFirst({
        where: { nome: { equals: nome, mode: "insensitive" } },
        select: { id_estudio: true },
      });

      if (existente) {
        return NextResponse.json(
          { sucesso: false, mensagem: "Este estúdio já está cadastrado." },
          { status: 409 }
        );
      }

      const estudio = await prisma.estudios.create({
        data: { nome },
        select: { id_estudio: true, nome: true },
      });

      return NextResponse.json({
        sucesso: true,
        mensagem: "Estúdio cadastrado com sucesso.",
        estudio,
      });
    }

    const existente = await prisma.criadores.findFirst({
      where: { nome: { equals: nome, mode: "insensitive" } },
      select: { id_criador: true },
    });

    if (existente) {
      return NextResponse.json(
        { sucesso: false, mensagem: "Este criador já está cadastrado." },
        { status: 409 }
      );
    }

    const criador = await prisma.criadores.create({
      data: { nome },
      select: { id_criador: true, nome: true },
    });

    return NextResponse.json({
      sucesso: true,
      mensagem: "Criador cadastrado com sucesso.",
      criador,
    });
  } catch (error) {
    console.error("Erro ao cadastrar opção administrativa:", error);

    return NextResponse.json(
      { sucesso: false, mensagem: "Não foi possível cadastrar." },
      { status: 500 }
    );
  }
}