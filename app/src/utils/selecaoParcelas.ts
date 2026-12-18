import type { Parcela } from '../data/beneficios'

/** Números elegíveis ao lote: apenas situação Aberto, em ordem. */
export function numerosElegiveisLote(parcelas: Parcela[]): number[] {
  return parcelas
    .filter((p) => p.situacao === 'Aberto')
    .map((p) => p.numero)
    .sort((a, b) => a - b)
}

/**
 * Alterna seleção mantendo intervalo contínuo entre elegíveis.
 * Ao marcar uma parcela, inclui automaticamente todas as elegíveis anteriores
 * (desde a primeira em aberto até a marcada / até o fim do intervalo).
 * Desmarcar no meio encolhe pelo fim (mantém números &lt; desmarcada).
 */
export function toggleSelecaoParcela(
  selecionadas: number[],
  numero: number,
  elegiveis: number[],
): number[] {
  if (!elegiveis.includes(numero)) {
    return selecionadas
  }

  const set = new Set(selecionadas)

  if (set.has(numero)) {
    return selecionadas.filter((n) => n < numero).sort((a, b) => a - b)
  }

  const maxAtual = selecionadas.length > 0 ? Math.max(...selecionadas) : numero
  const to = Math.max(maxAtual, numero)
  // Sempre desde a primeira elegível até o fim do intervalo (não pula anteriores).
  return elegiveis.filter((n) => n <= to)
}

export function formatarIntervaloParcelas(numeros: number[]): string {
  if (numeros.length === 0) return ''
  const ordenados = [...numeros].sort((a, b) => a - b)
  const pad = (n: number) => String(n).padStart(2, '0')
  if (ordenados.length === 1) return pad(ordenados[0])
  if (ordenados.length === 2) return `${pad(ordenados[0])} e ${pad(ordenados[1])}`
  return `${pad(ordenados[0])} a ${pad(ordenados[ordenados.length - 1])}`
}
