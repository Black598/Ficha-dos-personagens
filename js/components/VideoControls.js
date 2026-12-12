import React, { useState } from 'react';

export default function VideoControls({ sessionState, updateSessionState }) {
  const [url, setUrl] = useState('');
  const [loop, setLoop] = useState(false);
  const video = sessionState?.video;
  const play = () => { if (!url.trim()) return; updateSessionState({ video: { url: url.trim(), title: 'Vídeo da cena', playing: true, position: 0, startedAt: Date.now(), loop } }); };
  const pause = () => { if (!video) return; const pos = (video.position || 0) + (video.playing ? Math.max(0, (Date.now() - (video.startedAt || Date.now())) / 1000) : 0); updateSessionState({ video: { ...video, playing: false, position: pos, startedAt: Date.now() } }); };
  const resume = () => { if (!video) return; updateSessionState({ video: { ...video, playing: true, startedAt: Date.now() } }); };
  const stop = () => updateSessionState({ video: null });
  const seek = (sec) => { if (!video) return; updateSessionState({ video: { ...video, position: Number(sec), startedAt: Date.now() } }); };
  const btn = { padding: '8px 12px', borderRadius: 10, background: '#1e293b', color: '#e2e8f0', fontWeight: 700, fontSize: 12 };
  return (
    <div style={{ border: '1px solid #334155', borderRadius: 14, padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ fontWeight: 800, fontSize: 13 }}>Vídeo sincronizado da cena</div>
      <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Link do YouTube, Google Drive (publico) ou .mp4/.webm" style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #334155', background: '#020617', color: '#f8fafc' }} />
      <label style={{ fontSize: 12, display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} /> Repetir (loop)</label>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button style={{ ...btn, background: '#7c3aed', color: '#fff' }} onClick={play}>Tocar para todos</button>
        {video?.playing ? <button style={btn} onClick={pause}>Pausar</button> : video ? <button style={btn} onClick={resume}>Continuar</button> : null}
        {video && <button style={btn} onClick={stop}>Parar</button>}
      </div>
      {video && <label style={{ fontSize: 12 }}>Buscar (segundos)<input type="range" min="0" max="600" step="5" defaultValue={video.position || 0} onChange={(e) => seek(e.target.value)} style={{ width: '100%' }} /></label>}
      {video && <div style={{ fontSize: 12, color: '#94a3b8' }}>{video.playing ? 'Tocando para todos' : 'Pausado'} - Drive precisa estar publico para os jogadores verem.</div>}
    </div>
  );
}
