// js/components/LoadingScreen.js

export function LoadingScreen() {
  return (
    <div
      className={
        'min-h-screen bg-slate-950 flex flex-col items-center justify-center text-amber-500 font-mono space-y-4'
      }
    >
      {[
        <div
          key={'spinner'}
          className={
            'w-16 h-16 border-4 border-amber-500/20 border-t-amber-500 rounded-full animate-spin'
          }
        />,
        <p
          key={'text'}
          className={'tracking-[0.3em] font-black uppercase animate-pulse'}
        >
          {'CARREGANDO REINO...'}
        </p>,
      ]}
    </div>
  );
}
