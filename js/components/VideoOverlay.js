import React, { useEffect, useRef, useState } from 'react';
import { parseVideoUrl } from '../utils.js';

export default function VideoOverlay({ sessionState, isMaster }) {
  const video = sessionState?.video;
  const [closedFor, setClosedFor] = useState(null);
  const [minimized, setMinimized] = useState(false);
  const [muted, setMuted] = useState(true);
  const [volume, setVolume] = useState(0.8);
  const ref = useRef(null);
  const parsed = video?.url ? parseVideoUrl(video.url) : null;
  const startedAt = video?.startedAt || 0;
  const position = video?.position || 0;
  const playing = !!video?.playing;
  useEffect(() => {
    const el = ref.current;
    if (!el || !parsed || parsed.type !== 'file') return;
    const target = playing ? position + Math.max(0, (Date.now() - startedAt) / 1000) : position;
    if (Math.abs((el.currentTime || 0) - target) > 1.5) { try { el.currentTime = target; } catch (e) {} }
    el.volume = volume; el.muted = muted;
    if (playing) el.play().catch(() => {}); else el.pause();
  }, [parsed?.src, playing, startedAt, position, muted, volume]);
  if (!video?.url || !parsed || closedFor === video.url + startedAt) return null;
  const elapsed = playing ? position + Math.max(0, Math.floor((Date.now() - startedAt) / 1000)) : position;
  const embedSrc = parsed.type === 'youtube'
    ? parsed.src + '?autoplay=' + (playing ? 1 : 0) + '&mute=' + (muted ? 1 : 0) + '&start=' + elapsed + '&controls=1&rel=0' + (video.loop ? '&loop=1&playlist=' + parsed.id : '')
    : parsed.src;
  return (
    <div style={{ position: 'fixed', right: 16, bottom: 16, zIndex: 9000, width: minimized ? 220 : 'min(480px, 92vw)', background: '#020617', border: '1px solid #334155', borderRadius: 14, overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,.6)', color: '#e2e8f0' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', fontSize: 13, fontWeight: 700 }}>
        <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{video.title || 'Video da cena'}</span>
        <button onClick={() => setMinimized(!minimized)} title="Minimizar" style={{ background: '#1e293b', color: '#e2e8f0', borderRadius: 8, padding: '4px 8px' }}>{minimized ? '+' : '-'}</button>
        <button onClick={() => setClosedFor(video.url + startedAt)} title="Fechar para mim" style={{ background: '#1e293b', color: '#e2e8f0', borderRadius: 8, padding: '4px 8px' }}>x</button>
      </div>
      {!minimized && (parsed.type === 'file' ? (
        <video ref={ref} src={parsed.src} loop={!!video.loop} playsInline style={{ width: '100%', display: 'block', aspectRatio: '16/9', background: '#000' }} />
      ) : (
        <iframe key={embedSrc} src={embedSrc} title={video.title || 'Video'} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen style={{ width: '100%', display: 'block', aspectRatio: '16/9', border: 0, background: '#000' }} />
      ))}
      {!minimized && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', fontSize: 12 }}>
          {muted ? <button onClick={() => setMuted(false)} style={{ background: '#7c3aed', color: '#fff', borderRadius: 8, padding: '6px 10px', fontWeight: 700 }}>Clique para ativar o som</button> : <button onClick={() => setMuted(true)} style={{ background: '#1e293b', color: '#e2e8f0', borderRadius: 8, padding: '6px 10px' }}>Silenciar</button>}
          <input type="range" min="0" max="1" step="0.05" value={volume} onChange={(e) => { setVolume(Number(e.target.value)); setMuted(false); }} style={{ flex: 1 }} />
        </div>
      )}
    </div>
  );
}
