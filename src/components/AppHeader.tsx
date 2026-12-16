import './AppHeader.css';
import logo from '../assets/figma/logo-mutua360.png';
import avatar from '../assets/figma/user-avatar.png';
import navInicio from '../assets/figma/nav-inicio.svg';
import navAssociado from '../assets/figma/nav-associado.svg';
import navBeneficios from '../assets/figma/nav-beneficios.svg';
import navServicos from '../assets/figma/nav-servicos.svg';
import navOutros from '../assets/figma/nav-outros.svg';
import chevron from '../assets/figma/chevron.svg';
import chevronActive from '../assets/figma/chevron-active.svg';
import userChevron from '../assets/figma/user-chevron.svg';
import timerSun from '../assets/figma/timer-sun.svg';
import timerMoon from '../assets/figma/timer-moon.svg';
import iconConfig from '../assets/figma/icon-config.svg';
import iconNotification from '../assets/figma/icon-notification.svg';
import iconPlus from '../assets/figma/icon-plus.svg';

type NavItem = {
  label: string;
  icon: string;
  hasMenu: boolean;
  active?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  { label: 'Inicio', icon: navInicio, hasMenu: false },
  { label: 'Associado', icon: navAssociado, hasMenu: true, active: true },
  { label: 'Beneficios', icon: navBeneficios, hasMenu: true },
  { label: 'Serviços', icon: navServicos, hasMenu: true },
  { label: 'Outros', icon: navOutros, hasMenu: true },
];

export function AppHeader() {
  return (
    <header className="app-header">
      <img className="app-header__logo" src={logo} alt="Mútua 360" />
      <span className="app-header__divider" aria-hidden="true" />

      <nav className="app-header__nav" aria-label="Principal">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.label}
            href="#"
            className={`app-header__nav-item${item.active ? ' is-active' : ''}`}
            aria-current={item.active ? 'page' : undefined}
          >
            <img src={item.icon} alt="" width={16} height={16} />
            <span>{item.label}</span>
            {item.hasMenu && (
              <img src={item.active ? chevronActive : chevron} alt="" width={16} height={16} />
            )}
          </a>
        ))}
      </nav>

      <div className="app-header__actions">
        <div className="app-header__session">
          <button type="button" className="session-timer" aria-label="Alternar tema">
            <span className="session-timer__thumb" />
            <img className="session-timer__sun" src={timerSun} alt="" width={16} height={16} />
            <img className="session-timer__moon" src={timerMoon} alt="" width={16} height={16} />
          </button>
          <div className="app-header__icon-buttons">
            <button type="button" className="icon-button" aria-label="Configurações">
              <img src={iconConfig} alt="" />
            </button>
            <button type="button" className="icon-button" aria-label="Notificações">
              <img src={iconNotification} alt="" />
            </button>
          </div>
        </div>

        <span className="app-header__divider" aria-hidden="true" />

        <button type="button" className="cta-button">
          <img src={iconPlus} alt="" width={16} height={16} />
          Solicitar Benefício
        </button>

        <span className="app-header__divider" aria-hidden="true" />

        <button type="button" className="user-menu">
          <img className="user-menu__avatar" src={avatar} alt="" />
          <span className="user-menu__info">
            <span className="user-menu__name">Pedro Lauro</span>
            <span className="user-menu__role">Associado</span>
          </span>
          <img className="user-menu__chevron" src={userChevron} alt="" width={20} height={20} />
        </button>
      </div>
    </header>
  );
}
