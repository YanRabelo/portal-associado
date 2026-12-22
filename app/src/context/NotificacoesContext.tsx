import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

export type NotificacaoVariant =
  | 'termo'
  | 'disponivel'
  | 'assinatura_signatario'
  | 'acompanhamento'
  | 'efetivada'

export type NotificacaoAssinatura = {
  id: string
  contrato: string
  nome: string
  variant: NotificacaoVariant
  /** Data limite da ação (dd/mm/aaaa). */
  dataLimite: string | null
  /** Data exibida à direita do item (dd/mm/aaaa). */
  data: string | null
  /** Quando true, a notificação nasce já como visualizada. */
  historica?: boolean
  signatarioNome?: string
  papelSignatario?: 'testemunha' | 'composicao_renda'
}

type SetNotificacoesOpcoes = {
  marcarComoLidas?: string[]
}

type NotificacoesContextValue = {
  notificacoes: NotificacaoAssinatura[]
  naoLidas: number
  setNotificacoes: (items: NotificacaoAssinatura[], opcoes?: SetNotificacoesOpcoes) => void
  marcarComoLida: (id: string) => void
  marcarTodasComoLidas: () => void
  isLida: (id: string) => boolean
  onSelecionar: (item: NotificacaoAssinatura) => void
  registerSelecionar: (handler: (item: NotificacaoAssinatura) => void) => void
}

const NotificacoesContext = createContext<NotificacoesContextValue | null>(null)

export function NotificacoesProvider({ children }: { children: ReactNode }) {
  const [notificacoes, setNotificacoesState] = useState<NotificacaoAssinatura[]>([])
  const [lidas, setLidas] = useState<Set<string>>(() => new Set())
  const selecionarRef = useRef<(item: NotificacaoAssinatura) => void>(() => {})

  const setNotificacoes = useCallback(
    (items: NotificacaoAssinatura[], opcoes?: SetNotificacoesOpcoes) => {
      setNotificacoesState(items)
      const idsAtuais = new Set(items.map((item) => item.id))
      const forcadas = opcoes?.marcarComoLidas ?? items.filter((i) => i.historica).map((i) => i.id)
      setLidas((prev) => {
        const next = new Set<string>()
        for (const id of prev) {
          if (idsAtuais.has(id)) next.add(id)
        }
        for (const id of forcadas) {
          if (idsAtuais.has(id)) next.add(id)
        }
        return next
      })
    },
    [],
  )

  const marcarComoLida = useCallback((id: string) => {
    setLidas((prev) => {
      if (prev.has(id)) return prev
      const next = new Set(prev)
      next.add(id)
      return next
    })
  }, [])

  const marcarTodasComoLidas = useCallback(() => {
    setLidas(new Set(notificacoes.map((item) => item.id)))
  }, [notificacoes])

  const isLida = useCallback((id: string) => lidas.has(id), [lidas])

  const naoLidas = useMemo(
    () => notificacoes.filter((item) => !lidas.has(item.id)).length,
    [notificacoes, lidas],
  )

  const registerSelecionar = useCallback((handler: (item: NotificacaoAssinatura) => void) => {
    selecionarRef.current = handler
  }, [])

  const onSelecionar = useCallback(
    (item: NotificacaoAssinatura) => {
      marcarComoLida(item.id)
      selecionarRef.current(item)
    },
    [marcarComoLida],
  )

  const value = useMemo(
    () => ({
      notificacoes,
      naoLidas,
      setNotificacoes,
      marcarComoLida,
      marcarTodasComoLidas,
      isLida,
      onSelecionar,
      registerSelecionar,
    }),
    [
      notificacoes,
      naoLidas,
      setNotificacoes,
      marcarComoLida,
      marcarTodasComoLidas,
      isLida,
      onSelecionar,
      registerSelecionar,
    ],
  )

  return (
    <NotificacoesContext.Provider value={value}>{children}</NotificacoesContext.Provider>
  )
}

export function useNotificacoes() {
  const ctx = useContext(NotificacoesContext)
  if (!ctx) {
    throw new Error('useNotificacoes deve ser usado dentro de NotificacoesProvider')
  }
  return ctx
}
