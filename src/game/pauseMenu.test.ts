import { describe, expect, it } from 'vitest';
import { openPauseMenu, pauseMenuStep } from './pauseMenu';

describe('pause menu', () => {
  it('opens on Continuar, and selecting it or ESC resumes', () => {
    const menu = openPauseMenu();
    expect(menu).toEqual({ screen: 'menu', selected: 0 });
    expect(pauseMenuStep(menu, 'select').action).toBe('resume');
    expect(pauseMenuStep(menu, 'back').action).toBe('resume');
  });

  it('ESC resumes even with Sair para o início highlighted', () => {
    const onExit = pauseMenuStep(openPauseMenu(), 'down').state;
    expect(pauseMenuStep(onExit, 'back').action).toBe('resume');
  });

  it('asks for confirmation before leaving, with Não preselected', () => {
    const onExit = pauseMenuStep(openPauseMenu(), 'down').state;
    const confirm = pauseMenuStep(onExit, 'select');
    expect(confirm).toEqual({ state: { screen: 'confirm', selected: 1 }, action: 'none' });
    // A second Enter right away does not leave: it goes back to the menu.
    expect(pauseMenuStep(confirm.state, 'select')).toEqual({ state: { screen: 'menu', selected: 1 }, action: 'none' });
  });

  it('leaves only on Sim, sair', () => {
    const onExit = pauseMenuStep(openPauseMenu(), 'up').state;
    const confirm = pauseMenuStep(onExit, 'select').state;
    const onYes = pauseMenuStep(confirm, 'up').state;
    expect(pauseMenuStep(onYes, 'select').action).toBe('exit');
    expect(pauseMenuStep(onYes, 'back')).toEqual({ state: { screen: 'menu', selected: 1 }, action: 'none' });
  });
});
