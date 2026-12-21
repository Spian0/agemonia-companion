/* eslint-disable @next/next/no-img-element */
'use client';
import { useEffect, useState } from 'react';

// 기록 보관소 열람 세션은 새로고침해도 이어지도록 브라우저에 종료 시각을 저장한다.
const STORAGE_KEY = 'agemonia_archive_session';

export function loadArchiveSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s || !s.endAt || !s.imageUrl) return null;
    return s;
  } catch {
    return null;
  }
}

export function saveArchiveSession(session) {
  try {
    if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {}
}

function formatTime(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

// 열람 시작 전 확인 창: 비용 지불 확인 + 5분/10분 선택
export function ArchiveStartModal({ request, hasPass, onCancel, onStart }) {
  if (!request) return null;
  const { archive, costText } = request;
  const base = archive.minutes || 5;
  const extended = archive.extendedMinutes || 10;
  const passName = archive.passKeyword || '도서관 이용권';

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[210] p-4 font-serif">
      <div className="bg-gradient-to-br from-[#f3e5ab] via-[#dccba6] to-[#b8a07c] p-6 rounded-sm w-full max-w-xs border border-[#8b6b47] shadow-2xl text-center">
        <h2 className="text-lg font-extrabold text-[#3e2723] mb-3 border-b border-[#8b6b47]/40 pb-3">{archive.title || '기록 보관소 열람'}</h2>
        <p className="text-sm font-bold text-[#5d4037] leading-relaxed mb-4 whitespace-pre-wrap">
          {costText ? `${costText}를 지불했나요?\n` : ''}타이머가 끝나면 페이지가 닫히고,{'\n'}다시 보려면 비용을 또 지불해야 합니다.
        </p>
        <div className="space-y-2">
          <button onClick={() => onStart(base)} className="w-full bg-gradient-to-b from-[#5c3a35] to-[#3a2421] text-[#d4b886] py-2.5 rounded-sm font-bold border border-[#1a140f] shadow-md active:scale-95">
            {base}분 열람 시작
          </button>
          <button
            onClick={() => onStart(extended)}
            disabled={!hasPass}
            className="w-full bg-gradient-to-b from-[#2e4a5c] to-[#1c2a35] text-[#d6dbe0] py-2.5 rounded-sm font-bold border border-[#0f1a20] shadow-md active:scale-95 disabled:opacity-40"
          >
            {extended}분 열람 시작 ({passName})
          </button>
          {!hasPass && (
            <div className="text-[11px] font-bold text-[#8a765f]">파티 일지(키워드)에 &quot;{passName}&quot;이 있어야 {extended}분을 쓸 수 있습니다.</div>
          )}
          <button onClick={onCancel} className="w-full bg-transparent border-2 border-[#8b6b47] text-[#5e4b3c] py-2 rounded-sm font-bold hover:bg-[#8b6b47]/10">취소</button>
        </div>
      </div>
    </div>
  );
}

// 열람 화면: 남은 시간 동안만 페이지를 보여주고, 시간이 끝나면 이미지를 내린다.
export function ArchiveViewer({ session, isOpen, onMinimize, onFinish }) {
  const [now, setNow] = useState(() => Date.now());
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!session) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [session]);

  if (!session) return null;
  const remaining = session.endAt - now;
  const expired = remaining <= 0;

  // 시간이 끝난 경우: 화면을 열어 종료 안내만 보여준다.
  if (expired) {
    return (
      <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[220] p-4 font-serif">
        <div className="bg-gradient-to-br from-[#f3e5ab] via-[#dccba6] to-[#b8a07c] p-6 rounded-sm w-full max-w-xs border border-[#8b6b47] text-center shadow-2xl">
          <div className="text-3xl mb-2">⌛</div>
          <h2 className="text-lg font-extrabold text-[#3e2723] mb-2">열람 시간이 끝났습니다</h2>
          <p className="text-sm font-bold text-[#5d4037] mb-5 leading-relaxed">캠페인 북과 스토리북을 덮으세요.{'\n'}다시 보려면 비용을 다시 지불해야 합니다.</p>
          <button onClick={onFinish} className="w-full bg-gradient-to-b from-[#5c3a35] to-[#3a2421] text-[#d4b886] py-2.5 rounded-sm font-bold border border-[#1a140f] shadow-md active:scale-95">확인</button>
        </div>
      </div>
    );
  }

  // 열람 중이지만 잠시 내려 둔 상태: 하단에 남은 시간 표시줄만 띄운다.
  if (!isOpen) {
    return (
      <button
        onClick={onMinimize}
        className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[95] bg-[#1c2a35] text-[#d4b886] px-4 py-2 rounded-full font-bold shadow-lg border-2 border-[#d4b886] font-serif"
      >
        📜 {session.title || '기록 보관소'} 열람 중 · {formatTime(remaining)} · 다시 보기
      </button>
    );
  }

  const urgent = remaining <= 30000;

  return (
    <div className="fixed inset-0 bg-black z-[220] flex flex-col font-serif select-none" onContextMenu={e => e.preventDefault()}>
      <div className="flex items-center justify-between px-3 py-2 bg-[#1e1915] border-b-2 border-[#5c4a3d] shrink-0">
        <span className={`text-2xl font-extrabold tabular-nums ${urgent ? 'text-red-400 animate-pulse' : 'text-[#d4b886]'}`}>⏳ {formatTime(remaining)}</span>
        <div className="flex items-center gap-1">
          <button onClick={() => setZoom(z => Math.max(1, +(z - 0.5).toFixed(1)))} className="w-9 h-9 rounded bg-[#3e352c] text-[#d4b886] font-bold text-xl">−</button>
          <span className="text-[#d4b886] text-xs font-bold w-10 text-center">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom(z => Math.min(4, +(z + 0.5).toFixed(1)))} className="w-9 h-9 rounded bg-[#3e352c] text-[#d4b886] font-bold text-xl">+</button>
          <button onClick={onMinimize} className="ml-2 px-3 h-9 rounded bg-[#5c3a35] text-[#d4b886] font-bold text-sm">내리기</button>
        </div>
      </div>
      <div className="flex-1 overflow-auto">
        <img
          src={session.imageUrl}
          alt="기록 보관소 페이지"
          draggable={false}
          style={{ width: `${zoom * 100}%`, maxWidth: 'none' }}
          className="block mx-auto pointer-events-none"
        />
      </div>
    </div>
  );
}
