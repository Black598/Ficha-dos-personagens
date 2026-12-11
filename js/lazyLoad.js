import React from 'react';

// Carrega um componente pesado (export nomeado) so quando ele e montado pela
// primeira vez, ja com o Suspense e um fallback escuro no tema do app.
export function lazyNamed(loader, exportName) {
  const LazyComponent = React.lazy(() =>
    loader().then((mod) => ({ default: mod[exportName] })),
  );
  function LazyNamedComponent(props) {
    return (
      <React.Suspense fallback={<LazyFallback />}>
        <LazyComponent {...props} />
      </React.Suspense>
    );
  }
  LazyNamedComponent.displayName = `Lazy(${exportName})`;
  return LazyNamedComponent;
}

export function LazyFallback() {
  return (
    <div
      role="status"
      aria-label="Carregando"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 90,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '14px',
        background: 'rgba(2, 6, 23, 0.92)',
        color: '#e2e8f0',
        fontFamily: 'inherit',
      }}
    >
      <style>{'@keyframes dd-lazy-spin { to { transform: rotate(360deg); } }'}</style>
      <div
        style={{
          width: '42px',
          height: '42px',
          borderRadius: '50%',
          border: '3px solid rgba(148, 163, 184, 0.35)',
          borderTopColor: '#f59e0b',
          animation: 'dd-lazy-spin 0.8s linear infinite',
        }}
      />
      <p style={{ margin: 0, fontSize: '14px', letterSpacing: '0.08em' }}>Carregando...</p>
    </div>
  );
}
