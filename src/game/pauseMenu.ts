// Pause menu rules (#38): ESC opens the pause with "Continuar" and "Sair para o início".
// Leaving asks for a short confirmation, with "Não" preselected so a stray Enter never ends a run.

export type PauseScreen = 'menu' | 'confirm';
export type PauseInput = 'up' | 'down' | 'select' | 'back';
export type PauseAction = 'none' | 'resume' | 'exit';

export interface PauseMenuState {
  screen: PauseScreen;
  /** Index of the highlighted option on the current screen. */
  selected: number;
}

export const PAUSE_MENU_OPTIONS = ['CONTINUAR', 'SAIR PARA O INÍCIO'] as const;
export const PAUSE_CONFIRM_OPTIONS = ['SIM, SAIR', 'NÃO'] as const;

const MENU_CONTINUE = 0;
const MENU_EXIT = 1;
const CONFIRM_YES = 0;
const CONFIRM_NO = 1;

export function openPauseMenu(): PauseMenuState {
  return { screen: 'menu', selected: MENU_CONTINUE };
}

export function pauseMenuStep(state: PauseMenuState, input: PauseInput): { state: PauseMenuState; action: PauseAction } {
  const stay = (next: PauseMenuState) => ({ state: next, action: 'none' as const });
  if (input === 'up' || input === 'down') {
    // Both screens have two options, so up and down simply toggle.
    return stay({ ...state, selected: 1 - state.selected });
  }
  if (state.screen === 'menu') {
    if (input === 'back' || state.selected === MENU_CONTINUE) return { state, action: 'resume' };
    return stay({ screen: 'confirm', selected: CONFIRM_NO });
  }
  if (input === 'select' && state.selected === CONFIRM_YES) return { state, action: 'exit' };
  // "Não" or ESC goes back to the pause menu, still on "Sair para o início".
  return stay({ screen: 'menu', selected: MENU_EXIT });
}
