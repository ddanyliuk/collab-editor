import type { ReactNode } from 'react';
import { useSuperDocCommand, useSuperDocUI } from 'superdoc/ui/react';
import { ToolbarIconButton } from '../ToolbarSharableComponents';

/** Built-in toolbar command ids used in this toolbar that take no payload. */
export type PayloadlessCommandId =
  | 'bold'
  | 'italic'
  | 'underline'
  | 'bullet-list'
  | 'numbered-list'
  | 'clear-formatting'
  | 'undo'
  | 'redo';

interface CommandIconButtonProps {
  id: PayloadlessCommandId;
  label: string;
  icon: ReactNode;
}

/**
 * One toolbar button bound to a payloadless built-in SuperDoc command:
 * `useSuperDocCommand` supplies reactive active/disabled state,
 * `ui.toolbar.execute` dispatches. The controller comes from
 * SuperDocUIProvider — no editor instance is passed in.
 */
export function CommandIconButton({ id, label, icon }: CommandIconButtonProps) {
  const ui = useSuperDocUI();
  const state = useSuperDocCommand(id);
  return (
    <ToolbarIconButton
      attributeName={id}
      ariaLabel={label}
      ariaPressed={state.active === true}
      disabled={!ui || state.disabled}
      isActive={state.active}
      onClick={() => ui?.toolbar.execute(id)}
    >
      {icon}
    </ToolbarIconButton>
  );
}
