import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { verificarSessaoAdmin } from "../../../../lib/auth";

export async function GET() {
  try {
    const sessao = await verificarSessaoAdmin();

    if (!sessao) {
      return NextResponse.json(
        { autenticado: false },
        { status: 401 }
      );
    }

    const usuario = await prisma.usuarios.findUnique({
      where: { id_usuario: sessao.userId },
      select: {
        nome: true,
        nivel: true,
      },
    });

    if (!usuario || usuario.nivel !== "admin") {
      return NextResponse.json(
        { autenticado: false },
        { status: 401 }
      );
    }

    return NextResponse.json({
      autenticado: true,
      nome: usuario.nome,
    });
  } catch (error) {
    console.error("Erro ao verificar sessão:", error);

    return NextResponse.json(
      { autenticado: false },
      { status: 500 }
    );
  }
}
