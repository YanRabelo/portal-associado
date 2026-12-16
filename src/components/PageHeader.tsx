import './PageHeader.css';
import helpIcon from '../assets/figma/help-icon.svg';

type PageHeaderProps = {
  title: string;
  subtitle: string;
};

export function PageHeader({ title, subtitle }: PageHeaderProps) {
  return (
    <div className="page-header">
      <div className="page-header__titles">
        <h1 className="page-header__title">{title}</h1>
        <p className="page-header__subtitle">{subtitle}</p>
      </div>
      <div className="page-header__help">
        <p>
          Precisando de ajuda ou visualizar algum tutorial do nosso sistema? veja agora nosso{' '}
          <a href="#">Manual do sistema</a>
        </p>
        <img src={helpIcon} alt="" width={28} height={28} />
      </div>
    </div>
  );
}
