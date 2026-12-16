import './AppHeader.css'

const navItems = [
  { label: 'Inicio', icon: '/assets/nav-inicio.svg', hasMenu: false },
  { label: 'Associado', icon: '/assets/nav-associado.svg', hasMenu: true, active: true },
  { label: 'Beneficios', icon: '/assets/nav-beneficios.svg', hasMenu: true },
  { label: 'Serviços', icon: '/assets/nav-servicos.svg', hasMenu: true },
  { label: 'Outros', icon: '/assets/nav-outros.svg', hasMenu: true },
]

export function AppHeader() {
  return (
    <header className="app-header">
      <div className="app-header__left">
        <img className="app-header__logo" src="/assets/logo-mutua360.png" alt="Mútua 360" />
        <span className="app-header__divider" />
        <nav className="app-header__nav">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              className={`app-header__nav-item${item.active ? ' is-active' : ''}`}
            >
              <img src={item.icon} alt="" width={16} height={16} />
              <span>{item.label}</span>
              {item.hasMenu && (
                <img
                  src={item.active ? '/assets/chevron-active.svg' : '/assets/chevron.svg'}
                  alt=""
                  width={16}
                  height={16}
                />
              )}
            </button>
          ))}
        </nav>
      </div>

      <div className="app-header__right">
        <div className="app-header__session">
          <div className="theme-switch" role="group" aria-label="Tema">
            <span className="theme-switch__thumb" />
            <img className="theme-switch__sun" src="/assets/timer-sun.svg" alt="" width={16} height={16} />
            <img className="theme-switch__moon" src="/assets/timer-moon.svg" alt="" width={16} height={16} />
          </div>
          <div className="app-header__icons">
            <button type="button" className="icon-circle" aria-label="Configurações">
              <img src="/assets/icon-config.svg" alt="" width={30} height={30} />
            </button>
            <button type="button" className="icon-circle" aria-label="Notificações">
              <img src="/assets/icon-notification.svg" alt="" width={30} height={30} />
            </button>
          </div>
        </div>
        <span className="app-header__divider" />
        <button type="button" className="cta-button">
          <img src="/assets/icon-plus.svg" alt="" width={16} height={16} />
          Solicitar Benefício
        </button>
        <span className="app-header__divider" />
        <div className="user-info">
          <img className="user-info__avatar" src="/assets/avatar.png" alt="" />
          <div className="user-info__text">
            <p className="user-info__name">Pedro Lauro</p>
            <p className="user-info__role">Associado</p>
          </div>
          <img className="user-info__chevron" src="/assets/chevron-user.svg" alt="" width={20} height={20} />
        </div>
      </div>
    </header>
  )
}
