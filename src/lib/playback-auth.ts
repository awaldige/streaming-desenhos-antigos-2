import { prisma } from "./prisma";
import {
  verificarSessaoAdmin,
  verificarSessaoAssinante,
} from "./auth";

export async function verificarAcessoReproducao() {
  const admin = await verificarSessaoAdmin();

  if (admin && Number.isSafeInteger(admin.userId) && admin.userId > 0) {
    const usuario = await prisma.usuarios.findUnique({
      where: { id_usuario: admin.userId },
      select: { nivel: true },
    });

    if (usuario?.nivel === "admin") {
      return {
        userId: admin.userId,
        role: "admin" as const,
      };
    }
  }

  const assinante = await verificarSessaoAssinante();

  if (assinante) {
    const usuario = await prisma.usuarios.findUnique({
      where: { id_usuario: assinante.userId },
      select: { nivel: true },
    });

    if (usuario?.nivel === "assinante") {
      return {
        userId: assinante.userId,
        role: "assinante" as const,
      };
    }
  }

  return null;
}
