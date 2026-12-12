import { uploadMediaFile } from '../mediaUpload.js';
import React from 'react';
import { parseImageUrl } from '../utils.js';

const { useEffect, useState } = React;

export function ImageUrlDialog({
  open,
  title = 'Alterar imagem',
  currentUrl = '',
  onClose,
  onSave,
}) {
  const [url, setUrl] = useState('');

  useEffect(() => {
    if (open) setUrl('');
  }, [open]);

  if (!open) return null;

  const handleFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    reader.onload = () => setUrl(url);
    uploadMediaFile(file).then(__onMedia).catch((e)=>alert(e.message));
  };

  const save = () => {
    const value = url.trim();
    if (value) onSave(parseImageUrl(value));
  };

  return (
    <div
      className={
        'fixed inset-0 z-[2000] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4'
      }
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className={'w-full max-w-md bg-slate-950 border border-slate-700 rounded-2xl p-5 shadow-2xl'}>
        <h3 className={'text-sm font-black text-white mb-4'}>{title}</h3>
        {currentUrl && (
          <div className={'mb-4 flex items-center gap-3'}>
            <img
              src={parseImageUrl(currentUrl)}
              alt={'Imagem atual'}
              className={'w-12 h-12 rounded-lg object-cover border border-slate-700'}
            />
            <span className={'text-[10px] text-slate-500'}>{'Imagem atual'}</span>
          </div>
        )}
        <input
          type={'text'}
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder={'Cole o link da nova imagem ou envie um arquivo'}
          autoComplete={'off'}
          name={'new-image-url'}
          onCopy={(event) => event.preventDefault()}
          onCut={(event) => event.preventDefault()}
          className={'w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-amber-500'}
        />
        {url.trim() && (
          <div className={'mt-3 text-center'}>
            <div className={'text-[10px] font-black uppercase text-slate-400 mb-1'}>Nova imagem:</div>
            <img src={parseImageUrl(url.trim())} alt="Pré-visualização" className={'mx-auto max-h-44 max-w-full rounded-lg object-contain'} />
          </div>
        )}
        <label className={'mt-3 block'}>
          <span className={'text-[10px] font-black uppercase text-slate-400'}>{'Ou envie um arquivo'}</span>
          <input
            type={'file'}
            accept={'image/*'}
            onChange={handleFile}
            autoComplete={'off'}
            className={'mt-1 block w-full text-xs text-slate-400 file:mr-3 file:border-0 file:rounded-lg file:bg-slate-800 file:px-3 file:py-2 file:text-slate-200'}
          />
        </label>
        <div className={'mt-5 flex justify-end gap-2'}>
          <button
            type={'button'}
            onClick={onClose}
            className={'px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold'}
          >
            {'Cancelar'}
          </button>
          <button
            type={'button'}
            onClick={save}
            disabled={!url.trim()}
            className={'px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-black disabled:opacity-40'}
          >
            {'Salvar'}
          </button>
        </div>
      </div>
    </div>
  );
}
