import React from 'react';
import { lazyNamed } from '../lazyLoad.js';
import { QuickDiceRoll } from './QuickDiceRoll.js';
const DiceRoller = lazyNamed(() => import('./DiceRoller.js'), 'DiceRoller');
// Lazy: Three.js/fisica so montam apos a primeira abertura do roller.
// Preload em idle apos a mesa carregar, sem bloquear a UI.
// Depois de aberto uma vez, fica montado (cena 3D em cache entre aberturas).
export function DiceOverlayGate(props) {
  const [hasOpened, setHasOpened] = React.useState(false);
  React.useEffect(() => {
    let idleId = null; let timer = null;
    const preload = () => { import('./DiceRoller.js').catch(() => {}); };
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) idleId = window.requestIdleCallback(preload, { timeout: 4000 });
    else timer = setTimeout(preload, 2000);
    return () => { if (idleId !== null && window.cancelIdleCallback) window.cancelIdleCallback(idleId); if (timer) clearTimeout(timer); };
  }, []);
  React.useEffect(() => { if (props.isRollingModalOpen || props.externalRoll) setHasOpened(true); }, [props.isRollingModalOpen, props.externalRoll]);
  const shouldMount = hasOpened || props.isRollingModalOpen || props.externalRoll;
  return (<>{shouldMount && <DiceRoller {...props} />}<QuickDiceRoll rollDice={props.rollDice} recentRolls={props.recentRolls} onOpenRoller={() => props.setIsRollingModalOpen && props.setIsRollingModalOpen(true)} /></>);
}
