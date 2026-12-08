// js/components/TalentTooltip.js

export function TalentTooltip({ tooltip }) {
  if (!tooltip.show) return null;

  return (
    <div
      className={
        'fixed z-[9999] pointer-events-none bg-slate-900 border-2 border-amber-500/50 p-5 rounded-3xl shadow-2xl w-72 animate-fade-in'
      }
      style={{
        left: Math.min(tooltip.x + 20, window.innerWidth - 300),
        top: tooltip.above
          ? tooltip.y - 240
          : Math.min(tooltip.y + 20, window.innerHeight - 200),
      }}
    >
      {[
        <div className={'flex items-center gap-2 mb-2'} key={'t-header'}>
          {[
            <span key={'t-star'}>{'⭐'}</span>,
            <p
              className={
                'text-amber-500 font-black uppercase text-xs tracking-tighter'
              }
              key={'t-title'}
            >{`${tooltip.content?.talentName} - NV ${tooltip.content?.lv}`}</p>,
          ]}
        </div>,
        <p
          className={'text-[11px] text-slate-300 italic mb-4 leading-relaxed'}
          key={'t-desc'}
        >{`"${tooltip.content?.desc}"`}</p>,
        <div
          className={'space-y-2 border-t border-slate-800 pt-3'}
          key={'t-footer'}
        >
          {[
            <div
              className={
                'bg-red-950/30 p-2 rounded-xl border border-red-900/30'
              }
              key={'t-req-box'}
            >
              {[
                <p
                  className={
                    'text-[9px] font-black text-red-500 uppercase mb-1'
                  }
                  key={'t-req-lab'}
                >
                  {'Requisito:'}
                </p>,
                <p
                  className={'text-red-200 text-[10px] font-bold'}
                  key={'t-req-val'}
                >
                  {tooltip.content?.req}
                </p>,
              ]}
            </div>,
            <div
              className={
                'bg-green-950/30 p-2 rounded-xl border border-green-900/30'
              }
              key={'t-eff-box'}
            >
              {[
                <p
                  className={
                    'text-[9px] font-black text-green-500 uppercase mb-1'
                  }
                  key={'t-eff-lab'}
                >
                  {'Efeito:'}
                </p>,
                <p
                  className={'text-green-200 text-[10px] font-black'}
                  key={'t-eff-val'}
                >
                  {tooltip.content?.effect}
                </p>,
              ]}
            </div>,
          ]}
        </div>,
      ]}
    </div>
  );
}
