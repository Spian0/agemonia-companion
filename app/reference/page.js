/* eslint-disable @next/next/no-img-element */
'use client';
import { useState } from 'react';
import IconText from '../components/IconText';

// 아이템 토큰 규격 (룰북 p.55): 모양이 같으면 되팔기 가격이 같다
const TOKENS = [
  { star: 1, shape: '원형', img: '/ref/token_1.webp' },
  { star: 3, shape: '삼각형', img: '/ref/token_3.webp' },
  { star: 5, shape: '오각형', img: '/ref/token_5.webp' },
  { star: 10, shape: '큰 원형', img: '/ref/token_10.webp' },
  { star: 20, shape: '육각형', img: '/ref/token_20.webp' },
];

// 상태 (룰북 p.58). tokenless: 카드만 있고 토큰은 없음
const STATUSES = [
  {
    no: 1, name: '은신', img: '/ref/stealth.webp', tokenless: true,
    ally: '적의 공격의 대상이 될 수 없습니다. 다른 아군을 대상으로 한 광역 공격에는 공격을 받을 수 있습니다. 공격을 하거나 범위 1 이내에 적이 있으면 이 상태를 버립니다.',
    enemy: null,
  },
  {
    no: 2, name: '축복', img: '/ref/bless.webp', tokenless: true,
    ally: '능력 체크 또는 공격 굴림 후, 주사위 1개를 추가로 굴려 그 결과를 합산할 수 있습니다. 그렇게 한다면, 이 상태를 버립니다.',
    enemy: null,
  },
  {
    no: 3, name: '출혈', img: '/ref/bleed.webp',
    ally: '매 턴이 시작할 때마다 피해 1을 입습니다. 조작 액션 1회를 소모하여 이 상태를 버릴 수 있습니다.',
    enemy: '매 턴이 시작할 때마다 피해 1을 입습니다. 해당 적이 자신의 턴에 이동하지 않았다면, 이 상태를 버립니다.',
  },
  {
    no: 4, name: '느려짐', img: '/ref/slow.webp',
    ally: '다음 이동 조작/도약 시 이동 횟수/도약 거리가 1 감소합니다. 이후 이 상태를 버립니다.',
    enemy: '다음 이동 시 이동 횟수가 1 감소하고, 이 상태를 버립니다.',
  },
  {
    no: 5, name: '약화', img: '/ref/weaken.webp',
    ally: '다음에 1개 이상의 [red_dice]로 굴림을 수행할 때 주사위 1개를 덜 굴리고, 이 상태를 버립니다.',
    enemy: '다음 공격이 피해를 입히거나 기력을 손실시킨다면, 그 수치를 2 감소시키고, 이 상태를 버립니다.',
  },
  {
    no: 6, name: '속박', img: '/ref/bind.webp',
    ally: '이동 조작 또는 도약을 수행할 수 없습니다. 조작 액션 1회를 소모하여 이 상태를 버릴 수 있습니다.',
    enemy: '다음 이동 시 이동하지 않고 이 상태를 버립니다.',
  },
  {
    no: 7, name: '저주', img: '/ref/curse.webp', tokenless: true,
    ally: '영웅이 수행하는 다음 공격 액션에서 소모하는 모든 기력(액션 비용 포함)은 상처 면으로 뒤집습니다. 해당 공격 후 이 상태를 버립니다.',
    enemy: null,
  },
  {
    no: 8, name: '혼란', img: '/ref/confuse.webp',
    ally: '다음 액션 1회를 수행하지 않고, 이 상태를 버립니다.',
    enemy: '다음 공격에서 공격을 수행하지 않고, 이 상태를 버립니다. 단, 이동은 공격을 수행하는 것처럼 정상적으로 진행합니다.',
  },
  {
    no: 9, name: '기절', img: '/ref/stun.webp',
    ally: '다음 액션 1회를 수행하지 않습니다. 다음 조작 1회도 수행하지 않습니다. 액션, 조작을 모두 수행하지 않았다면, 이 상태를 버립니다.',
    enemy: '다음 턴에, 턴을 수행하지 않고 이 상태를 버립니다.',
  },
  {
    no: 10, name: '지배', img: '/ref/dominate.webp',
    ally: '당신의 다음 턴이 시작할 때, 범위 2 이내의 가장 가까운 다른 아군 한 명이 피해[hp] 2를 입습니다. 동률이라면 도발 수치가 가장 높은 아군이 피해를 입습니다. 피해를 입을 대상이 된 아군과 같은 영역에 있는 다른 영웅은, 원한다면 그 피해를 대신 입을 수 있습니다. 액션을 수행하지 않았다면, 이 상태를 버립니다.',
    enemy: '다음 공격에서 공격을 수행하지 않습니다. 대신 해당 적으로부터 범위 2 이내에 있는 가장 가까운 다른 적(여럿이라면 플레이어가 선택합니다)이 피해[hp] 2를 입습니다. 해당 적이 공격을 수행하지 않았다면, 이 상태를 버립니다. 단, 이동은 공격을 수행하는 것처럼 정상적으로 진행합니다.',
  },
];

export default function ReferencePage() {
  const [open, setOpen] = useState(null);
  const [zoomImg, setZoomImg] = useState(null);

  return (
    <div className="p-2 md:p-6 pb-20 relative min-h-screen bg-[#dccba6] font-serif">
      <div className="max-w-md mx-auto relative">
        <div className="text-center font-extrabold text-2xl mb-4 border-b-4 border-[#5d4037] pb-2 text-[#3e2723] tracking-wider mt-4">
          참조
        </div>

        {/* 아이템 토큰 */}
        <section className="mb-6">
          <h3 className="font-bold text-xl italic text-[#3e2723] mb-1">아이템 토큰 규격</h3>
          <p className="text-xs font-bold text-[#6b5544] mb-3">토큰 모양이 같으면 되팔기 가격이 같습니다.</p>
          <div className="grid grid-cols-5 gap-1.5 bg-[#e9e0d2] p-2 rounded border-2 border-[#a38c6d] shadow-sm">
            {TOKENS.map(t => (
              <button key={t.star} onClick={() => setZoomImg(t.img)} className="flex flex-col items-center">
                <img src={t.img} alt={`${t.star}스타 규격`} className="w-14 h-14 object-contain drop-shadow" />
                <span className="mt-1 text-sm font-extrabold text-[#3e2723] flex items-center"><IconText text={`${t.star}[star]`} /></span>
                <span className="text-[10px] font-bold text-[#8a765f]">{t.shape}</span>
              </button>
            ))}
          </div>
        </section>

        {/* 상태 */}
        <section>
          <h3 className="font-bold text-xl italic text-[#3e2723] mb-1">상태</h3>
          <p className="text-xs font-bold text-[#6b5544] mb-3">눌러서 아군/적에게 미치는 영향과 버리는 시점을 확인하세요.</p>

          <div className="grid grid-cols-5 gap-1.5 mb-4">
            {STATUSES.map(s => (
              <button
                key={s.no}
                onClick={() => { setOpen(s.no); document.getElementById(`status-${s.no}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
                className={`flex flex-col items-center p-1 rounded border-2 ${open === s.no ? 'border-[#5d4037] bg-[#e9e0d2]' : 'border-transparent'}`}
              >
                <img src={s.img} alt={s.name} className="w-12 h-12 object-contain drop-shadow" />
                <span className="text-[11px] font-extrabold text-[#3e2723] mt-0.5">{s.name}</span>
              </button>
            ))}
          </div>

          <div className="space-y-2">
            {STATUSES.map(s => {
              const isOpen = open === s.no;
              return (
                <div key={s.no} id={`status-${s.no}`} className="scroll-mt-4 bg-[#e9e0d2] rounded border-2 border-[#a38c6d] shadow-sm overflow-hidden">
                  <button onClick={() => setOpen(isOpen ? null : s.no)} className="w-full flex items-center gap-3 p-2 text-left">
                    <img src={s.img} alt="" className="w-11 h-11 object-contain drop-shadow shrink-0" />
                    <div className="flex-1">
                      <div className="font-extrabold text-[#3e2723]">
                        <span className="text-[#8a765f] mr-1">{s.no}.</span>{s.name}
                      </div>
                      <div className="text-[10px] font-bold text-[#8a765f]">{s.tokenless ? '카드 (토큰 없음)' : '카드 및 토큰'}</div>
                    </div>
                    <span className="text-[#5d4037] font-bold">{isOpen ? '▲' : '▼'}</span>
                  </button>
                  {isOpen && (
                    <div className="px-3 pb-3 space-y-2 text-sm">
                      <div className="bg-white/50 rounded p-2 border border-[#c5b399]">
                        <div className="text-xs font-extrabold text-[#2e5a3a] mb-1">영향 받는 아군</div>
                        <div className="text-[#3e2723] font-semibold leading-relaxed"><IconText text={s.ally} /></div>
                      </div>
                      <div className="bg-white/50 rounded p-2 border border-[#c5b399]">
                        <div className="text-xs font-extrabold text-[#7a2e2e] mb-1">영향 받는 적</div>
                        <div className="text-[#3e2723] font-semibold leading-relaxed">{s.enemy ? <IconText text={s.enemy} /> : '—'}</div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {zoomImg && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[200] p-8" onClick={() => setZoomImg(null)}>
          <img src={zoomImg} alt="" className="max-w-full max-h-[70vh] object-contain drop-shadow-2xl" />
        </div>
      )}
    </div>
  );
}
