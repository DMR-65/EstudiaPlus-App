import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { localAuthRepository } from '@/services/auth.repository';
import { renderApp } from '@/test/renderApp';

describe('perfil local sin contraseña', () => {
  it('exige un nombre visible y no pide contraseña', async () => {
    const user = userEvent.setup();
    renderApp('/login', { authenticated: false });

    expect(screen.queryByLabelText('Contraseña')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Entrar con mi perfil local' }));

    expect(await screen.findByText('Escribe tu nombre o apodo.')).toBeInTheDocument();
    expect(screen.queryByText(/Hola, Martina/)).not.toBeInTheDocument();
  });

  it('guarda un perfil local sin credenciales y sin contraseñas en el almacenamiento', async () => {
    const user = userEvent.setup();
    renderApp('/login', { authenticated: false });

    await user.type(
      screen.getByLabelText('Nombre para tu perfil local'),
      'Martina',
    );
    await user.click(screen.getByRole('button', { name: 'Entrar con mi perfil local' }));

    expect(
      await screen.findByRole('heading', { name: /Hola, Martina/ }),
    ).toBeInTheDocument();
    expect(localAuthRepository.load()?.user).toBe('Martina');

    const stored = JSON.stringify(window.localStorage);
    expect(stored.toLowerCase()).not.toContain('password');
    expect(stored.toLowerCase()).not.toContain('contraseña');
  });

  it('permite salir del dispositivo y limpia la sesión local', async () => {
    const user = userEvent.setup();
    renderApp('/');

    await user.click(screen.getByRole('button', { name: 'Abrir menú de usuario' }));
    await user.click(screen.getByRole('menuitem', { name: 'Salir de este dispositivo' }));

    expect(
      await screen.findByRole('heading', { name: 'Bienvenido a Estudia+' }),
    ).toBeInTheDocument();
    expect(localAuthRepository.load()).toBeNull();
  });

  it('redirige al perfil local cuando se accede a una ruta protegida sin sesión', () => {
    renderApp('/tareas', { authenticated: false });

    expect(
      screen.getByRole('heading', { name: 'Bienvenido a Estudia+' }),
    ).toBeInTheDocument();
  });
});
