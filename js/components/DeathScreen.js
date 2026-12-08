import React from 'react';
// DeathScreen.js — usa React global (padrão UMD da app, com imports locais do AudioManager)
import { AudioManager } from '../AudioManager.js';

const _el = React.createElement;
const { useState, useEffect } = React;

// Injeta estilos CSS necessários para as animações cinematográficas de Dark Souls e partículas de fogo
if (typeof document !== 'undefined') {
  const styleId = 'death-screen-styles';
  if (!document.getElementById(styleId)) {
    const styleTag = document.createElement('style');
    styleTag.id = styleId;
    styleTag.textContent = `
            @keyframes ds-fade-in-text {
                0% {
                    opacity: 0;
                    transform: scale(0.85);
                    letter-spacing: 0.1em;
                    filter: blur(12px);
                }
                25% {
                    opacity: 0.1;
                }
                60% {
                    opacity: 1;
                    filter: blur(0px);
                }
                100% {
                    opacity: 1;
                    transform: scale(1.03);
                    letter-spacing: 0.28em;
                }
            }
            @keyframes ds-vignette {
                0% { box-shadow: inset 0 0 100px rgba(0,0,0,1); }
                100% { box-shadow: inset 0 0 150px rgba(0,0,0,0.9); }
            }
            @keyframes fire-rise {
                0% {
                    transform: translateY(0) translateX(0) scale(1);
                    opacity: 0;
                }
                10% {
                    opacity: var(--max-opacity, 0.7);
                }
                90% {
                    opacity: var(--max-opacity, 0.7);
                }
                100% {
                    transform: translateY(-105vh) translateX(var(--drift, 30px)) scale(0.4);
                    opacity: 0;
                }
            }
            @keyframes cinematic-fade-out {
                from { opacity: 1; }
                to { opacity: 0; pointer-events: none; }
            }
            @keyframes panel-fade-in {
                from { opacity: 0; transform: translateY(15px); }
                to { opacity: 1; transform: translateY(0); }
            }
        `;
    document.head.appendChild(styleTag);
  }
}

// Geração de partículas de fogo
const particlesData = Array.from({ length: 45 }, (_, i) => {
  const size = 2 + (i % 4);
  const left = (i * 2.3) % 100;
  const duration = 4.5 + (i % 5);
  const delay = -(i * 0.25);
  const drift = ((i * 19) % 90) - 45; // -45px a +45px
  const opacity = 0.25 + (i % 5) * 0.12;
  return { size, left, duration, delay, drift, opacity };
});

export function DeathScreen({
  onClose,
  onBargain,
  onRoll,
  onRevive,
  modifier,
  maxHP,
}) {
  const [modInput, setModInput] = useState(modifier || 0);
  const [showModInput, setShowModInput] = useState(false);
  const [rolling, setRolling] = useState(false);
  const [diceResult, setDiceResult] = useState(null);
  const [failures, setFailures] = useState(0);
  const [successes, setSuccesses] = useState(0);
  const [phase, setPhase] = useState('idle'); // 'idle' | 'rolled' | 'failed3' | 'revived'
  const [screenPhase, setScreenPhase] = useState('cinematic'); // 'cinematic' | 'interactive'

  // Controle de reprodução de música e transições
  useEffect(() => {
    // Toca a trilha sonora de morte clássica estilo Dark Souls
    try {
      AudioManager.playAmbient(
        'https://www.youtube.com/watch?v=CpaT28qMfis',
        'death_theme',
        0.9
      );
    } catch (e) {
      console.error('[DeathScreen] Erro ao iniciar música:', e);
    }

    // Aguarda 6.2 segundos para a conclusão da introdução cinematográfica alinhada com o clímax do som
    const timer = setTimeout(() => {
      setScreenPhase('interactive');
    }, 6200);

    return () => {
      // Ao fechar ou desmontar, encerra a trilha sonora com um fade suave
      try {
        AudioManager.stopAmbient('death_theme', true);
      } catch (e) {
        console.warn('Falha ao interromper a trilha da tela de morte:', e);
      }
      clearTimeout(timer);
    };
  }, []);

  const isBlocked = failures >= 3;

  const handleRoll = () => {
    if (rolling || isBlocked) return;
    setRolling(true);
    setDiceResult(null);

    setTimeout(() => {
      const rawRoll = Math.floor(Math.random() * 20) + 1;
      const total = rawRoll + modInput;
      const lostPoints = rawRoll === 1 && successes > 0;
      setDiceResult({ raw: rawRoll, total, mod: modInput, lostPoints });
      setRolling(false);

      // Registra no histórico
      if (onRoll) onRoll(total, modInput);

      if (rawRoll === 20) {
        // Crítico (20) — Revive automaticamente com 1/3 do HP
        setPhase('revived');
        if (onRevive) onRevive(1 / 3);
      } else if (rawRoll === 1) {
        // Se tirar 1
        if (successes > 0) {
          // Tem pontos salvos: perde todos os pontos
          setSuccesses(0);
          setPhase('rolled');
        } else {
          // Não tem pontos salvos: não consegue mais fazer rolamentos, apenas a barganha
          setFailures(3);
          setPhase('failed3');
        }
      } else {
        if (total >= 10) {
          // Sucesso
          const newSuccesses = successes + 1;
          setSuccesses(newSuccesses);
          if (newSuccesses >= 3) {
            setPhase('revived');
            if (onRevive) onRevive(1 / 3);
          } else {
            setPhase('rolled');
          }
        } else {
          // Falha
          const newFail = failures + 1;
          setFailures(newFail);
          if (newFail >= 3) {
            setPhase('failed3');
          } else {
            setPhase('rolled');
          }
        }
      }
    }, 900);
  };

  // --- Helpers visuais ---
  const getResultInfo = () => {
    if (!diceResult) return null;
    const t = diceResult.total;
    const r = diceResult.raw;

    if (r === 20) {
      return {
        color: '#22c55e',
        icon: '✨',
        label: 'Crítico! Milagre!',
        sub: `Revivendo com ${Math.floor((parseInt(maxHP) || 10) / 3)} PV (1/3)`,
      };
    }
    if (r === 1) {
      if (diceResult.lostPoints) {
        return {
          color: '#ef4444',
          icon: '💀',
          label: 'Desastre (1)!',
          sub: 'Perdeu todos os pontos salvos!',
        };
      } else {
        return {
          color: '#dc2626',
          icon: '☠️',
          label: 'Condenação (1)!',
          sub: 'Sem pontos salvos. Apenas a barganha!',
        };
      }
    }
    if (t < 10) {
      return {
        color: '#ef4444',
        icon: '💀',
        label: 'Falha!',
        sub: `${3 - failures} falha(s) restante(s)`,
      };
    }
    // Sucesso
    return {
      color: '#22c55e',
      icon: '✨',
      label: 'Sucesso!',
      sub: `${3 - successes} sucesso(s) restante(s)`,
    };
  };

  const resultInfo = getResultInfo();

  // Skull counter dots for failures
  const FailureDots = () =>
    _el(
      'div',
      {
        style: {
          display: 'flex',
          gap: '0.6rem',
          justifyContent: 'center',
          margin: '0.25rem 0',
        },
      },
      ...Array.from({ length: 3 }, (_, i) =>
        _el(
          'div',
          {
            key: i,
            style: {
              width: '1.8rem',
              height: '1.8rem',
              borderRadius: '50%',
              border: `2px solid ${i < failures ? '#ef4444' : 'rgba(239,68,68,0.25)'}`,
              background:
                i < failures
                  ? 'radial-gradient(circle, #dc2626, #7f1d1d)'
                  : 'rgba(239,68,68,0.05)',
              fontSize: '1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: i < failures ? '0 0 12px rgba(239,68,68,0.7)' : 'none',
              transition: 'all 0.4s ease',
            },
          },
          i < failures ? '💀' : ''
        )
      )
    );

  // Heart/Star counter dots for successes
  const SuccessDots = () =>
    _el(
      'div',
      {
        style: {
          display: 'flex',
          gap: '0.6rem',
          justifyContent: 'center',
          margin: '0.25rem 0',
        },
      },
      ...Array.from({ length: 3 }, (_, i) =>
        _el(
          'div',
          {
            key: i,
            style: {
              width: '1.8rem',
              height: '1.8rem',
              borderRadius: '50%',
              border: `2px solid ${i < successes ? '#10b981' : 'rgba(16,185,129,0.25)'}`,
              background:
                i < successes
                  ? 'radial-gradient(circle, #10b981, #065f46)'
                  : 'rgba(16,185,129,0.05)',
              fontSize: '1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow:
                i < successes ? '0 0 12px rgba(16,185,129,0.7)' : 'none',
              transition: 'all 0.4s ease',
            },
          },
          i < successes ? '❤️' : ''
        )
      )
    );

  // FASE 1: Introdução Cinematográfica estilo Dark Souls
  if (screenPhase === 'cinematic') {
    return _el(
      'div',
      {
        style: {
          position: 'fixed',
          inset: 0,
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#000000',
          userSelect: 'none',
          overflow: 'hidden',
          animation: 'ds-vignette 6.2s ease-in-out infinite',
        },
      },
      [
        // Efeito Vignette Cinematográfico
        _el('div', {
          key: 'vignette',
          style: {
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background:
              'radial-gradient(circle, transparent 30%, rgba(0,0,0,0.95) 100%)',
          },
        }),

        // Texto "VOCÊ MORREU"
        _el(
          'h1',
          {
            key: 'death-title',
            style: {
              fontSize: '3.6rem',
              fontWeight: 400,
              fontFamily: "'Cinzel', 'Times New Roman', Garamond, serif",
              color: '#b91c1c',
              textTransform: 'uppercase',
              textAlign: 'center',
              lineHeight: 1,
              textShadow:
                '0 0 35px rgba(185, 28, 28, 0.85), 0 0 70px rgba(185, 28, 28, 0.4)',
              animation:
                'ds-fade-in-text 6.2s cubic-bezier(0.1, 0.8, 0.2, 1) forwards',
            },
          },
          'VOCÊ MORREU'
        ),

        // Botão sutil para pular a introdução cinematográfica
        _el(
          'button',
          {
            key: 'skip-intro',
            onClick: () => setScreenPhase('interactive'),
            style: {
              position: 'absolute',
              bottom: '2.5rem',
              right: '2.5rem',
              background: 'none',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              padding: '0.4rem 0.9rem',
              borderRadius: '4px',
              color: 'rgba(255, 255, 255, 0.35)',
              fontSize: '0.7rem',
              cursor: 'pointer',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              transition: 'all 0.3s ease',
            },
            onMouseEnter: (e) => {
              e.target.style.color = '#ffffff';
              e.target.style.borderColor = 'rgba(255, 255, 255, 0.4)';
            },
            onMouseLeave: (e) => {
              e.target.style.color = 'rgba(255, 255, 255, 0.35)';
              e.target.style.borderColor = 'rgba(255, 255, 255, 0.15)';
            },
          },
          'Pular'
        ),
      ]
    );
  }

  // FASE 2: Painel Interativo com partículas de fogo subindo
  return _el(
    'div',
    {
      style: {
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background:
          'radial-gradient(ellipse at center, rgba(16,0,0,0.98) 0%, rgba(0,0,0,1) 100%)',
        overflow: 'hidden',
      },
    },
    [
      // Partículas de Fogo (Ember Particles) subindo
      _el(
        'div',
        {
          key: 'fire-container',
          style: {
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            overflow: 'hidden',
          },
        },
        particlesData.map((p, i) =>
          _el('div', {
            key: i,
            style: {
              position: 'absolute',
              bottom: '-12px',
              left: `${p.left}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              borderRadius: '50%',
              background:
                i % 3 === 0
                  ? 'radial-gradient(circle, #f97316 20%, #ea580c 100%)'
                  : i % 3 === 1
                    ? 'radial-gradient(circle, #ef4444 20%, #b91c1c 100%)'
                    : 'radial-gradient(circle, #facc15 20%, #ca8a04 100%)',
              animation: `fire-rise ${p.duration}s linear infinite`,
              animationDelay: `${p.delay}s`,
              boxShadow:
                '0 0 10px rgba(239, 68, 68, 0.8), 0 0 20px rgba(239, 68, 68, 0.4)',
              filter: 'blur(0.5px)',
              '--drift': `${p.drift}px`,
              '--max-opacity': p.opacity,
            },
          })
        )
      ),

      // Painel central interativo com fade-in suave
      _el(
        'div',
        {
          key: 'interactive-panel',
          style: {
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '1.1rem',
            width: '100%',
            maxWidth: '360px',
            padding: '0 1.5rem',
            textAlign: 'center',
            animation:
              'panel-fade-in 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards',
          },
        },
        [
          // Crânio
          _el(
            'div',
            {
              key: 'skull',
              style: {
                fontSize: '4.5rem',
                filter: `drop-shadow(0 0 ${isBlocked ? 60 : 28}px rgba(220,38,38,0.9))`,
                animation: 'pulse 2.2s ease-in-out infinite',
              },
            },
            isBlocked ? '☠️' : '💀'
          ),

          // Título principal
          _el('div', { key: 'titles' }, [
            _el(
              'h1',
              {
                key: 't',
                style: {
                  fontSize: '2.2rem',
                  fontWeight: 900,
                  color: '#dc2626',
                  textTransform: 'uppercase',
                  letterSpacing: '0.15em',
                  textShadow: '0 0 40px rgba(220,38,38,0.9)',
                  lineHeight: 1,
                },
              },
              isBlocked ? 'SEM SAÍDA' : 'VOCÊ MORREU'
            ),
            _el(
              'p',
              {
                key: 's',
                style: {
                  color: '#94a3b8',
                  marginTop: '0.4rem',
                  fontSize: '0.8rem',
                  letterSpacing: '0.08em',
                },
              },
              isBlocked
                ? 'Apenas o diabo pode salvá-lo agora...'
                : 'O diabo aguarda sua decisão...'
            ),
          ]),

          // Divisor
          _el('div', {
            key: 'sep',
            style: {
              width: '80%',
              height: '1px',
              background:
                'linear-gradient(to right, transparent, #dc2626, transparent)',
            },
          }),

          // Contadores de sucesso e falha
          _el(
            'div',
            {
              key: 'counters',
              style: {
                display: 'flex',
                gap: '2rem',
                justifyContent: 'center',
                width: '100%',
              },
            },
            [
              _el('div', { key: 'successes-col' }, [
                _el(
                  'p',
                  {
                    key: 'lbl-succ',
                    style: {
                      color: '#64748b',
                      fontSize: '0.65rem',
                      letterSpacing: '0.15em',
                      textTransform: 'uppercase',
                      marginBottom: '0.4rem',
                    },
                  },
                  'Sucessos'
                ),
                _el(SuccessDots, { key: 'dots-succ' }),
              ]),
              _el('div', { key: 'failures-col' }, [
                _el(
                  'p',
                  {
                    key: 'lbl-fail',
                    style: {
                      color: '#64748b',
                      fontSize: '0.65rem',
                      letterSpacing: '0.15em',
                      textTransform: 'uppercase',
                      marginBottom: '0.4rem',
                    },
                  },
                  'Falhas'
                ),
                _el(FailureDots, { key: 'dots-fail' }),
              ]),
            ]
          ),

          // Resultado do dado
          diceResult &&
            _el(
              'div',
              {
                key: 'result',
                style: {
                  padding: '0.9rem 1.8rem',
                  borderRadius: '1rem',
                  border: `1px solid ${resultInfo.color}40`,
                  background: 'rgba(0,0,0,0.5)',
                  backdropFilter: 'blur(10px)',
                  transition: 'all 0.5s ease',
                  width: '100%',
                },
              },
              [
                _el(
                  'div',
                  { key: 'icon', style: { fontSize: '1.5rem' } },
                  resultInfo.icon
                ),
                _el(
                  'div',
                  {
                    key: 'num',
                    style: {
                      fontSize: '2.8rem',
                      fontWeight: 900,
                      color: resultInfo.color,
                      lineHeight: 1,
                    },
                  },
                  diceResult.mod !== 0
                    ? `${diceResult.total} (${diceResult.raw}${diceResult.mod >= 0 ? '+' : ''}${diceResult.mod})`
                    : diceResult.total
                ),
                _el(
                  'div',
                  {
                    key: 'lbl',
                    style: {
                      color: '#94a3b8',
                      fontSize: '0.8rem',
                      marginTop: '0.25rem',
                    },
                  },
                  resultInfo.label
                ),
                _el(
                  'div',
                  {
                    key: 'sub',
                    style: {
                      color: resultInfo.color + 'bb',
                      fontSize: '0.72rem',
                      marginTop: '0.15rem',
                    },
                  },
                  resultInfo.sub
                ),
              ]
            ),

          // --- AÇÕES ---
          _el(
            'div',
            {
              key: 'actions',
              style: {
                display: 'flex',
                flexDirection: 'column',
                gap: '0.65rem',
                width: '100%',
              },
            },
            [
              // Adicionar modificador (só aparece se não bloqueado e não reviveu)
              !isBlocked &&
                phase !== 'revived' &&
                _el('div', { key: 'mod-section' }, [
                  _el(
                    'button',
                    {
                      key: 'mod-btn',
                      onClick: () => setShowModInput((v) => !v),
                      style: {
                        width: '100%',
                        padding: '0.65rem 1.2rem',
                        borderRadius: '0.7rem',
                        background: showModInput
                          ? 'rgba(245,158,11,0.2)'
                          : 'rgba(245,158,11,0.08)',
                        border: '1px solid rgba(245,158,11,0.35)',
                        color: '#f59e0b',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                        letterSpacing: '0.04em',
                        transition: 'all 0.2s',
                      },
                    },
                    `🎲 Adicionar Valor ao Dado${modInput !== 0 ? ` (${modInput >= 0 ? '+' : ''}${modInput})` : ''}`
                  ),

                  showModInput &&
                    _el(
                      'div',
                      {
                        key: 'mod-row',
                        style: {
                          display: 'flex',
                          gap: '0.5rem',
                          marginTop: '0.4rem',
                          alignItems: 'center',
                          justifyContent: 'center',
                        },
                      },
                      [
                        _el(
                          'button',
                          {
                            key: '-',
                            onClick: () => setModInput((v) => v - 1),
                            style: {
                              width: '2.4rem',
                              height: '2.4rem',
                              borderRadius: '0.5rem',
                              background: 'rgba(255,255,255,0.08)',
                              border: '1px solid rgba(255,255,255,0.15)',
                              color: 'white',
                              fontSize: '1.2rem',
                              cursor: 'pointer',
                            },
                          },
                          '−'
                        ),
                        _el(
                          'div',
                          {
                            key: 'val',
                            style: {
                              minWidth: '3rem',
                              textAlign: 'center',
                              fontSize: '1.4rem',
                              fontWeight: 900,
                              color: modInput >= 0 ? '#4ade80' : '#f87171',
                            },
                          },
                          modInput >= 0 ? `+${modInput}` : modInput
                        ),
                        _el(
                          'button',
                          {
                            key: '+',
                            onClick: () => setModInput((v) => v + 1),
                            style: {
                              width: '2.4rem',
                              height: '2.4rem',
                              borderRadius: '0.5rem',
                              background: 'rgba(255,255,255,0.08)',
                              border: '1px solid rgba(255,255,255,0.15)',
                              color: 'white',
                              fontSize: '1.2rem',
                              cursor: 'pointer',
                            },
                          },
                          '+'
                        ),
                      ]
                    ),
                ]),

              // Barganha com o diabo (sempre disponível)
              _el(
                'button',
                {
                  key: 'bargain',
                  onClick: onBargain,
                  style: {
                    width: '100%',
                    padding: isBlocked ? '1rem 1.5rem' : '0.65rem 1.2rem',
                    borderRadius: '0.7rem',
                    background: isBlocked
                      ? 'rgba(139,92,246,0.25)'
                      : 'rgba(139,92,246,0.1)',
                    border: `${isBlocked ? 2 : 1}px solid rgba(139,92,246,${isBlocked ? 0.8 : 0.35})`,
                    color: '#a78bfa',
                    fontWeight: isBlocked ? 900 : 700,
                    fontSize: isBlocked ? '1rem' : '0.85rem',
                    cursor: 'pointer',
                    letterSpacing: '0.04em',
                    transition: 'all 0.3s',
                    boxShadow: isBlocked
                      ? '0 0 30px rgba(139,92,246,0.4)'
                      : 'none',
                  },
                },
                isBlocked
                  ? '😈 Fazer Pacto com o Diabo'
                  : '😈 Solicitar Barganha com o Diabo'
              ),

              // Rolar dado (bloqueado se 3 falhas ou já reviveu)
              !isBlocked &&
                phase !== 'revived' &&
                _el(
                  'button',
                  {
                    key: 'roll',
                    onClick: handleRoll,
                    disabled: rolling,
                    style: {
                      width: '100%',
                      padding: '0.9rem 1.5rem',
                      borderRadius: '0.7rem',
                      background: rolling
                        ? 'rgba(220,38,38,0.05)'
                        : 'linear-gradient(135deg, rgba(220,38,38,0.3), rgba(185,28,28,0.25))',
                      border: '2px solid rgba(220,38,38,0.55)',
                      color: '#fca5a5',
                      fontWeight: 900,
                      fontSize: '0.95rem',
                      cursor: rolling ? 'not-allowed' : 'pointer',
                      letterSpacing: '0.07em',
                      textTransform: 'uppercase',
                      transition: 'all 0.2s',
                      boxShadow: rolling
                        ? 'none'
                        : '0 0 18px rgba(220,38,38,0.3)',
                      opacity: rolling ? 0.6 : 1,
                    },
                  },
                  rolling ? '🎲 Rolando...' : '🎲 Rolar Dado de Morte'
                ),

              // Botão dispensar (só aparece se puder)
              phase !== 'revived' &&
                !isBlocked &&
                onClose &&
                _el(
                  'button',
                  {
                    key: 'close',
                    onClick: onClose,
                    style: {
                      marginTop: '0.25rem',
                      background: 'none',
                      border: 'none',
                      color: '#475569',
                      fontSize: '0.72rem',
                      cursor: 'pointer',
                      letterSpacing: '0.08em',
                      textDecoration: 'underline',
                      textUnderlineOffset: '3px',
                    },
                  },
                  'Dispensar (continuar mesmo assim)'
                ),
            ]
          ),
        ]
      ),
    ]
  );
}

export default DeathScreen;
