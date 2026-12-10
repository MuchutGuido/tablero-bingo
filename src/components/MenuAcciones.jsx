'use client';
import { useEffect, useId, useRef, useState } from 'react';

/**
 * Botón "⋯" que despliega acciones secundarias.
 * @param {{ items: { texto: string, onClick: () => void, peligroso?: boolean }[] }} props
 */
export default function MenuAcciones({ items }) {
  const [abierto, setAbierto] = useState(false);
  const contenedorRef = useRef(null);
  const botonRef = useRef(null);
  const menuId = useId();

  useEffect(() => {
    if (!abierto) return;
    const alClickFuera = (event) => {
      if (!contenedorRef.current?.contains(event.target)) setAbierto(false);
    };
    const alTeclear = (event) => {
      if (event.key === 'Escape') {
        setAbierto(false);
        botonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', alClickFuera);
    document.addEventListener('keydown', alTeclear);
    return () => {
      document.removeEventListener('pointerdown', alClickFuera);
      document.removeEventListener('keydown', alTeclear);
    };
  }, [abierto]);

  return (
    <div className="menu" ref={contenedorRef}>
      <button
        ref={botonRef}
        type="button"
        className="button-secondary menu__trigger"
        aria-haspopup="true"
        aria-expanded={abierto}
        aria-controls={menuId}
        aria-label="Más opciones"
        title="Más opciones"
        onClick={() => setAbierto((actual) => !actual)}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
          <circle cx="5" cy="12" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="19" cy="12" r="2" />
        </svg>
      </button>

      {abierto ? (
        <div id={menuId} className="menu__list" role="menu">
          {items.map((item) => (
            <button
              key={item.texto}
              type="button"
              role="menuitem"
              className={`menu__item ${item.peligroso ? 'menu__item--danger' : ''}`}
              onClick={() => {
                setAbierto(false);
                item.onClick();
              }}
            >
              {item.texto}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
