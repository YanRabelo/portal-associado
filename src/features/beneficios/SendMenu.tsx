import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDownIcon, MailIcon, SendIcon, WhatsAppIcon } from '../../components/icons';

type SendMenuProps = {
  installmentLabel: string;
  onNotify: (message: string) => void;
};

export function SendMenu({ installmentLabel, onNotify }: SendMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const send = (channel: string) => {
    setOpen(false);
    onNotify(`Cobrança da parcela ${installmentLabel} enviada por ${channel}`);
  };

  return (
    <div className="send-menu" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="btn btn--outline"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
      >
        <SendIcon />
        Enviar
        <ChevronDownIcon size={14} />
      </button>
      {open && (
        <div id={menuId} role="menu" className="send-menu__list">
          <button type="button" role="menuitem" onClick={() => send('e-mail')}>
            <MailIcon />
            Enviar por e-mail
          </button>
          <button type="button" role="menuitem" onClick={() => send('WhatsApp')}>
            <WhatsAppIcon />
            Enviar por WhatsApp
          </button>
        </div>
      )}
    </div>
  );
}
