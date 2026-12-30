import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import {
  verificarSessaoAdmin,
  verificarSessaoAssinante,
} from "../../../../lib/auth";

export async function GET() {
  try {
    const admin = await verificarSessaoAdmin();

    if (admin) {
      const usuario = await prisma.usuarios.findUnique({
        where: { id_usuario: admin.userId },
        select: {
          nome: true,
          nivel: true,
        },
      });

      if (usuario?.nivel === "admin") {
        return NextResponse.json({
          autenticado: true,
          nome: usuario.nome,
          nivel: "admin",
        });
      }
    }

    const assinante = await verificarSessaoAssinante();

    if (assinante) {
      const usuario = await prisma.usuarios.findUnique({
        where: { id_usuario: assinante.userId },
        select: {
          nome: true,
          nivel: true,
        },
      });

      if (usuario?.nivel === "assinante") {
        return NextResponse.json({
          autenticado: true,
          nome: usuario.nome,
          nivel: "assinante",
        });
      }
    }

    return NextResponse.json(
      { autenticado: false },
      { status: 401 }
    );
  } catch (error) {
    console.error("Erro ao verificar sessão:", error);

    return NextResponse.json(
      { autenticado: false },
      { status: 500 }
    );
  }
}
