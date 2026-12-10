'use client';
import { useId, useState } from 'react';
import { NOMBRE_MAX, validarDatosBingo } from '@/lib/juego.mjs';

/** Formulario de nombre (obligatorio) y fecha (opcional) del bingo. */
export default function BingoForm({
  nombreInicial = '',
  fechaInicial = '',
  textoEnviar,
  onEnviar,
  onCancelar,
}) {
  const [nombre, setNombre] = useState(nombreInicial);
  const [fecha, setFecha] = useState(fechaInicial ?? '');
  const [error, setError] = useState('');
  const idNombre = useId();
  const idFecha = useId();
  const idError = useId();

  const handleSubmit = (event) => {
    event.preventDefault();
    const validacion = validarDatosBingo({ nombre, fecha });
    if (!validacion.ok) {
      setError(validacion.error);
      return;
    }
    setError('');
    onEnviar({ nombre: validacion.nombre, fecha: validacion.fecha });
  };

  return (
    <form className="bingo-form" onSubmit={handleSubmit} noValidate>
      <label className="field" htmlFor={idNombre}>
        <span className="field__label">Nombre del bingo</span>
        <input
          id={idNombre}
          className="field__input"
          value={nombre}
          maxLength={NOMBRE_MAX}
          onChange={(event) => setNombre(event.target.value)}
          placeholder="Ej.: Bingo Aniversario Club Atlético"
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? idError : undefined}
          autoComplete="off"
          autoFocus
        />
      </label>

      <label className="field" htmlFor={idFecha}>
        <span className="field__label">
          Fecha <span className="field__optional">(opcional)</span>
        </span>
        <input
          id={idFecha}
          className="field__input"
          type="date"
          value={fecha}
          onChange={(event) => setFecha(event.target.value)}
        />
      </label>

      {error ? (
        <p id={idError} className="field__error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="modal__actions">
        {onCancelar ? (
          <button type="button" className="button-secondary" onClick={onCancelar}>
            Cancelar
          </button>
        ) : null}
        <button type="submit" className="button-primary">
          {textoEnviar}
        </button>
      </div>
    </form>
  );
}
