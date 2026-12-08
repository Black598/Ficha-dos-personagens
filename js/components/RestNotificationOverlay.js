import React from 'react';
// js/components/RestNotificationOverlay.js
const { useState, useEffect, useRef } = React;
const el = React.createElement;

export function RestNotificationOverlay({ triggerRest, onAcknowledge }) {
  const [isVisible, setIsVisible] = useState(false);
  const [currentRest, setCurrentRest] = useState(null);
  const lastTimestampRef = useRef(null);

  useEffect(() => {
    if (!triggerRest || !triggerRest.timestamp) return;

    // Só exibe se for um timestamp novo e recente (últimos 30 segundos)
    const isRecent = Date.now() - triggerRest.timestamp < 30000;
    if (triggerRest.timestamp !== lastTimestampRef.current && isRecent) {
      lastTimestampRef.current = triggerRest.timestamp;
      setCurrentRest(triggerRest);
      setIsVisible(true);

      // Auto-dismiss após 8 segundos
      const timer = setTimeout(() => {
        setIsVisible(false);
        onAcknowledge?.();
      }, 8000);

      return () => clearTimeout(timer);
    }
  }, [triggerRest, onAcknowledge]);

  if (!isVisible || !currentRest) return null;

  const isLongRest = currentRest.type === 'long';

  return el(
    'div',
    {
      className:
        'fixed inset-0 z-[700] pointer-events-auto flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-fade-in',
    },
    [
      el(
        'div',
        {
          className: `w-full max-w-lg rounded-3xl p-6 md:p-8 border shadow-[0_20px_70px_rgba(0,0,0,0.9)] flex flex-col items-center text-center relative overflow-hidden transition-all transform animate-zoom-in ${
            isLongRest
              ? 'bg-gradient-to-b from-indigo-950/90 via-slate-900/95 to-slate-950 border-indigo-500/50 shadow-indigo-500/20'
              : 'bg-gradient-to-b from-emerald-950/90 via-slate-900/95 to-slate-950 border-emerald-500/50 shadow-emerald-500/20'
          }`,
        },
        [
          // Brilho místico de fundo
          el('div', {
            className: `absolute -top-24 -left-24 w-48 h-48 rounded-full blur-3xl pointer-events-none opacity-40 ${
              isLongRest ? 'bg-indigo-400' : 'bg-emerald-400'
            }`,
          }),
          el('div', {
            className: `absolute -bottom-24 -right-24 w-48 h-48 rounded-full blur-3xl pointer-events-none opacity-40 ${
              isLongRest ? 'bg-purple-500' : 'bg-teal-400'
            }`,
          }),

          // Ícone animado
          el(
            'div',
            {
              className: `w-20 h-20 rounded-3xl flex items-center justify-center text-4xl mb-4 border shadow-inner ${
                isLongRest
                  ? 'bg-indigo-500/20 border-indigo-400/40 text-indigo-300'
                  : 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
              }`,
            },
            isLongRest ? '🏕️' : '☕'
          ),

          // Badge superior
          el(
            'span',
            {
              className: `text-[10px] font-black uppercase tracking-[0.3em] px-3 py-1 rounded-full border mb-3 ${
                isLongRest
                  ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30'
                  : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
              }`,
            },
            isLongRest
              ? 'Avanço de Tempo • 8 Horas'
              : 'Avanço de Tempo • 4 Horas'
          ),

          // Título Principal
          el(
            'h2',
            {
              className: `text-2xl md:text-3xl font-black uppercase tracking-tight mb-2 ${
                isLongRest ? 'text-indigo-200' : 'text-emerald-200'
              }`,
            },
            isLongRest ? 'Descanso Longo Concluído' : 'Descanso Curto Iniciado'
          ),

          // Mensagem descritiva
          el(
            'p',
            {
              className:
                'text-xs md:text-sm text-slate-300 leading-relaxed mb-6 max-w-sm',
            },
            isLongRest
              ? 'O grupo repousou por 8 horas. Os pontos de vida e os espaços de magia foram totalmente restaurados e todas as condições temporárias foram removidas.'
              : 'O grupo tirou uma pausa tática de 4 horas para curar ferimentos leves e recuperar o fôlego. Lembre-se de gastar seus Dados de Vida se necessário.'
          ),

          // Botão de Ação / Confirmação
          el(
            'button',
            {
              onClick: () => {
                setIsVisible(false);
                onAcknowledge?.();
              },
              className: `w-full py-3.5 px-6 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg active:scale-95 ${
                isLongRest
                  ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30'
              }`,
            },
            '⚔️ Continuar Jornada'
          ),

          // Barra de progresso do timer
          el(
            'div',
            {
              className:
                'w-full h-1 bg-slate-800 rounded-full mt-4 overflow-hidden',
            },
            [
              el('div', {
                className: `h-full animate-[progress_8s_linear] ${isLongRest ? 'bg-indigo-400' : 'bg-emerald-400'}`,
              }),
            ]
          ),
        ]
      ),
    ]
  );
}
