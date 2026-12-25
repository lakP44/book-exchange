/* 책 나눔함 그림: 나무 선반 위의 닫힌 우편함과 그 위에서 자는 고양이.
   대문의 방 그림과 나눔함 창이 같은 그림을 쓴다. 몸통 색은 벽과 함께 바뀌는 --mb* 변수에서 온다. */
(() => {
  let n = 0;
  const T = 118; // 도안에서 우편함 뚜껑의 높이
  const CAT = { ko: '치즈', l: '#dcb283', m: '#c08c59', d: '#875831', mark: '#8a5527', pale: '#f1dfc3', in: '#a9705a', ink: '#3b261a', nose: '#a5604f' };
  const HEAD = 'M-9 -23.800C-14.500 -26.400 -21.500 -30.800 -27.300 -34.800C-28.900 -35.900 -30.800 -35.200 -31.200 -33.200C-32.700 -27 -33.200 -20.500 -32.600 -14C-35.200 -9 -36.700 -3.500 -36.900 2C-37 4.800 -37.400 6.800 -38.200 8.600C-37.300 9 -36.400 9.100 -35.500 9C-35.300 10.800 -35.300 12.200 -35.600 13.600C-34.200 13.800 -32.900 13.600 -31.600 13.200C-26 21.500 -14.500 25 0 25S26 21.500 31.600 13.200C32.900 13.600 34.200 13.800 35.600 13.600C35.300 12.200 35.300 10.800 35.500 9C36.400 9.100 37.300 9 38.200 8.600C37.400 6.800 37 4.800 36.900 2C36.700 -3.500 35.200 -9 32.600 -14C33.200 -20.500 32.700 -27 31.200 -33.200C30.800 -35.200 28.900 -35.900 27.300 -34.800C21.500 -30.800 14.500 -26.400 9 -23.800C3.500 -25.400 -3.500 -25.400 -9 -23.800Z';
  const EARIN = 'M-29.600 -17.200C-30.200 -21.800 -29.900 -26.500 -29 -30.600C-24.800 -27.600 -20.300 -24.900 -15.300 -22.600C-20.800 -22 -25.700 -20.300 -29.600 -17.200Z';
  const STRIPE = 'M0 -25.500C1.500 -21.500 1.500 -16.500 0 -11.500C-1.500 -16.500 -1.500 -21.500 0 -25.500ZM-7.800 -25C-5.700 -21 -4.700 -16.700 -4.900 -12.400C-7.400 -15.800 -8.800 -20 -9.200 -24.400ZM7.800 -25C5.700 -21 4.700 -16.700 4.900 -12.400C7.400 -15.800 8.800 -20 9.200 -24.400ZM-15.400 -21.500C-12.400 -18.500 -10.500 -15 -9.800 -11.200C-13 -13.400 -15.700 -16.700 -17.200 -20.600ZM15.400 -21.500C12.400 -18.500 10.500 -15 9.800 -11.200C13 -13.400 15.700 -16.700 17.200 -20.600Z';
  const CHEEK = 'M-37.500 -.800C-33 -1.400 -28.800 -.300 -25.500 2.400C-29.500 2.200 -33.500 2.400 -37.500 3.200ZM-37 7.200C-32.500 5.800 -28.200 6.200 -24.600 8.200C-28.800 8.900 -32.600 10.200 -36 12Z';
  const cat = (c, id, x, y, s, rot) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
      <path d="${HEAD}" fill="url(#${id}f)"/>
      <path d="${EARIN}" fill="url(#${id}e)"/><g transform="scale(-1 1)"><path d="${EARIN}" fill="${c.in}"/><path d="${EARIN}" fill="#1d120c" opacity=".18"/></g>
      <g clip-path="url(#${id}c)">
        <path d="${STRIPE}" fill="${c.mark}" opacity=".62"/><path d="${CHEEK}" fill="${c.mark}" opacity=".5"/><path d="${CHEEK}" transform="scale(-1 1)" fill="${c.mark}" opacity=".5"/>
        <path d="M0 6.500C5 3.500 14.500 6.500 16.500 13.500C18 19.500 11 25.500 0 25.500S-18 19.500 -16.500 13.500C-14.500 6.500 -5 3.500 0 6.500Z" fill="${c.pale}" opacity=".68" filter="url(#rlFur)"/>
        <path d="M14 -44C30 -30 36 0 14 28H48V-44Z" fill="#1d120c" opacity=".2" filter="url(#rlWide)"/>
        <path d="M-44 20C-20 27 20 27 44 18V34H-44Z" fill="#1d120c" opacity=".3" filter="url(#rlSoft)"/>
        <path d="M-29 -35C-22 -30.500 -15 -26.500 -9 -23.800C-3.500 -25.400 3.500 -25.400 9 -23.800" fill="none" stroke="#fff" stroke-width="1.500" opacity=".22"/>
      </g>
      <path d="M-22 .600C-19.300 4.700 -12.600 5.600 -8.800 3.100" fill="none" stroke="${c.ink}" stroke-width="1.700" stroke-linecap="round"/><path d="M22 .600C19.300 4.700 12.600 5.600 8.800 3.100" fill="none" stroke="${c.ink}" stroke-width="1.700" stroke-linecap="round"/>
      <path d="M-3.100 9.700C-1.200 9 1.200 9 3.100 9.700C2.700 11.600 1.200 12.700 0 13C-1.200 12.700 -2.700 11.600 -3.100 9.700Z" fill="${c.nose}"/><path d="M0 13V14.600C-1.200 16.500 -3.700 17 -5.700 16M0 14.600C1.200 16.500 3.700 17 5.700 16" fill="none" stroke="${c.ink}" stroke-width="1" stroke-linecap="round" opacity=".5"/></g>`;
  // 힘을 빼고 테두리에 걸친 앞발
  const paw = (c, id, x, y, rot) => { const p = 'M-8.200 -22C-9.200 -12 -9.800 -2 -9.800 7C-9.800 13.800 -5.400 17 0 17S9.800 13.800 9.800 7C9.800 -2 9.200 -12 8.200 -22Z';
    return `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M-9.800 3V7C-9.800 13.800 -5.400 17 0 17S9.800 13.800 9.800 7V3Z" transform="translate(2.500 3.500)" fill="#050a0c" opacity=".42" filter="url(#rlSoft)"/><path d="${p}" fill="url(#${id}p)"/><path d="M-9.700 5.200C-6.500 7 -3.500 5 0 6.200S6.500 5 9.700 5.200C10.700 13.800 5.400 17 0 17S-10.700 13.800 -9.700 5.200Z" fill="${c.pale}" opacity=".7"/><path d="${p}" fill="url(#rlUnder)"/><path d="M-3.200 11.800C-3.400 13.400 -3.200 14.800 -2.900 16M3.200 11.800C3.400 13.400 3.200 14.800 2.900 16" fill="none" stroke="${c.d}" stroke-width="1" stroke-linecap="round" opacity=".85"/></g>`; };
  const book = (x, w, h, a, t, r = 0, base = 26) => `<g transform="rotate(${r} ${x + w / 2} ${base})"><rect x="${x}" y="${base - h}" width="${w}" height="${h}" rx="1.600" fill="${a}"/><path d="M${x} ${base - h + 9}h${w}M${x} ${base - h + 12.500}h${w}" stroke="${t}" stroke-width="1" opacity=".7"/><rect x="${x + w * .3}" y="${base - h + 21}" width="${w * .4}" height="20" rx=".8" fill="${t}" opacity=".45"/><rect x="${x}" y="${base - h}" width="${w}" height="${h}" rx="1.600" fill="url(#rlSpine)"/></g>`;
  const topDefs = (c, id) => {
    const body = 'M62 1C58 -20 74 -40 104 -45C138 -50.500 172 -45 187 -27C196 -16 197 -6 194 1Z';
    const tail = 'M172 -7C196 -10 205 2 203.500 17C201.500 33 194 42 198 58';
    return `<filter id="rlTail" filterUnits="userSpaceOnUse" x="140" y="-40" width="110" height="140"><feGaussianBlur stdDeviation="2.400"/></filter>
        <linearGradient id="${id}f" gradientUnits="userSpaceOnUse" x1="-32" y1="-24" x2="34" y2="16"><stop stop-color="${c.l}"/><stop offset=".55" stop-color="${c.m}"/><stop offset="1" stop-color="${c.d}"/></linearGradient>
        <linearGradient id="${id}e" x2="1" y2=".6"><stop stop-color="${c.in}"/><stop offset="1" stop-color="${c.d}"/></linearGradient><linearGradient id="${id}p" x2="1" y2=".3"><stop stop-color="${c.l}"/><stop offset="1" stop-color="${c.m}"/></linearGradient>
        <linearGradient id="${id}y" gradientUnits="userSpaceOnUse" x1="92" y1="-50" x2="176" y2="12"><stop stop-color="${c.l}"/><stop offset=".5" stop-color="${c.m}"/><stop offset="1" stop-color="${c.d}"/></linearGradient><linearGradient id="${id}t" gradientUnits="userSpaceOnUse" x1="192" y1="0" x2="208" y2="4"><stop stop-color="${c.m}"/><stop offset="1" stop-color="${c.d}"/></linearGradient>
        <clipPath id="${id}c"><path d="${HEAD}"/></clipPath><clipPath id="${id}b"><path d="${body}"/></clipPath><linearGradient id="${id}h" gradientUnits="userSpaceOnUse" x1="146" y1="-4" x2="172" y2="-30"><stop stop-color="${c.d}" stop-opacity=".8"/><stop offset=".55" stop-color="${c.d}" stop-opacity=".45"/><stop offset="1" stop-color="${c.d}" stop-opacity="0"/></linearGradient>
        <filter id="rlSoft" x="-40%" y="-60%" width="180%" height="240%"><feGaussianBlur stdDeviation="2.200"/></filter><filter id="rlFur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.300"/></filter><filter id="rlWide" x="-60%" y="-40%" width="220%" height="180%"><feGaussianBlur stdDeviation="4.500"/></filter>
        <linearGradient id="rlUnder" x2="0" y2="1"><stop offset=".3" stop-color="#1d120c" stop-opacity=".5"/><stop offset=".66" stop-color="#1d120c" stop-opacity="0"/></linearGradient>
`;
  };
  // 잠든 표시: 머리 옆에서 떠오르는 z 세 개. 움직임을 끈 기기에서는 떠 있는 채로 보인다
  const ZZZ = [[38, -41, .85], [24, -60, 1.15], [6, -83, 1.5]].map(([x, y, s], i) =>
    `<g transform="translate(${x} ${y}) rotate(-8) scale(${s})"><path class="mb-z" style="--i:${i}" d="M0 0H8.500L0 10H8.500" stroke-width="${(2.6 / Math.sqrt(s)).toFixed(2)}"/></g>`).join('');
  const topCat = (c, id) => {
    const body = 'M62 1C58 -20 74 -40 104 -45C138 -50.500 172 -45 187 -27C196 -16 197 -6 194 1Z';
    const tail = 'M172 -7C196 -10 205 2 203.500 17C201.500 33 194 42 198 58';
    return `<ellipse cx="126" cy="-1" rx="74" ry="5" fill="#050a0c" opacity=".55" filter="url(#rlSoft)"/>
        <g class="mb-tail">
        <path d="${tail}" transform="translate(4 5)" fill="none" stroke="#050a0c" stroke-width="13" stroke-linecap="round" opacity=".42" filter="url(#rlTail)"/>
        <path d="${tail}" fill="none" stroke="url(#${id}t)" stroke-width="12.500" stroke-linecap="round"/><path d="M198.400 15L210.300 17M195.600 27.500L207 31.500M192 40.500L203.500 43" stroke="${c.mark}" stroke-width="4.200" opacity=".55"/><path d="M191.300 55C193 50.800 202 50.800 203.800 55L204.200 58C204.200 66 191.800 66 191.800 58Z" fill="${c.pale}" opacity=".8"/></g>
        <path d="${body}" fill="url(#${id}y)"/><g clip-path="url(#${id}b)">
          <path d="M124 -52C130 -42 131 -31 127 -20C135 -29 138 -41 134 -52ZM143 -52C150 -42 151 -31 147 -21C155 -29 158 -41 153 -52ZM163 -50C169 -41 170 -33 167 -25C174 -31 177 -41 173 -50Z" fill="${c.mark}" opacity=".5"/>
          <path d="M148 4C142 -14 154 -30 172 -30C188 -30 199 -18 198 4Z" fill="${c.m}"/><path d="M147.500 2C142 -14 154 -30 172 -30" fill="none" stroke="url(#${id}h)" stroke-width="1.800" stroke-linecap="round"/><path d="M180 -40C198 -24 200 -6 196 6H150C176 2 188 -16 180 -40Z" fill="#1d120c" opacity=".2" filter="url(#rlWide)"/>
          <ellipse cx="92" cy="-14" rx="40" ry="27" fill="#1d120c" opacity=".42" filter="url(#rlWide)"/><path d="M58 -4H200V6H58Z" fill="#1d120c" opacity=".3" filter="url(#rlSoft)"/></g>
        <path d="M148 1C147 -5 153 -8 161 -7.500C169 -7 173 -4 172.500 1Z" fill="${c.pale}" opacity=".9"/><path d="M154 -2.500V.500M159 -3V.500" stroke="${c.d}" stroke-width="1" stroke-linecap="round" opacity=".8"/>
        ${paw(c, id, 62, 3, 7)}${cat(c, id, 86, -23, 1.100, -5)}`;
  };
  // 최종 우편함: 나무 선반 위의 닫힌 우편함. u 는 도안 1칸의 화면 px, 색은 벽과 함께 바뀌는 --mb* 변수
  const tint = (hex, k) => '#' + [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)).toString(16).padStart(2, '0'); }).join('');
  const bookMark = (color, cls) => { const gid = `mbCover-${cls}`, y = v => T + v; return `<g class="mb-clip" clip-path="url(#mbFront)"><g class="mb-book ${cls}" opacity="0"><linearGradient id="${gid}" x2="0" y2="1"><stop stop-color="${tint(color, -.5)}"/><stop offset=".55" stop-color="${color}"/><stop offset="1" stop-color="${tint(color, .12)}"/></linearGradient><g transform="rotate(-2 117 ${T + 66})"><path d="M66 ${y(66)}H170V${y(88)}H66Z" transform="translate(3 4)" fill="#050a0c" opacity=".55" filter="url(#rlSoft)"/>
        <path d="M74 ${y(44)}H160L170 ${y(63)}H64Z" fill="url(#${gid})"/><path d="M98 ${y(50)}H136L139.500 ${y(58)}H94.500Z" fill="#f4dcae" opacity=".85"/>
        <rect x="66" y="${y(64)}" width="102" height="18" fill="url(#mbPages)"/><path d="M66 ${y(68.5)}H168M66 ${y(72.5)}H168M66 ${y(76.5)}H168" stroke="#a88f68" stroke-width=".9" opacity=".5"/>
        <rect x="63" y="${y(62)}" width="108" height="4.200" rx="1.600" fill="${tint(color, .22)}"/><rect x="63" y="${y(81)}" width="108" height="4.600" rx="1.600" fill="${tint(color, -.34)}"/>
        <path d="M144 ${y(74)}H153V${y(94)}L148.500 ${y(90)}L144 ${y(94)}Z" fill="#e3a94c"/><path d="M144 ${y(74)}H153V${y(79)}H144Z" fill="#1a0d05" opacity=".18"/></g></g></g>`; };
  const final = ({ u, compact, label = '책 나눔함', books = [] }) => {
    const c = CAT, id = `rl${++n}`, px = v => (v / u).toFixed(2), y = v => T + v;
    const stop = (o, v, d) => `<stop offset="${o}" style="stop-color:var(--mb${v},${d})"/>`;
    const fs = Math.min(compact ? 11.5 : 13, Math.max(9.8, u * (compact ? 21 : 17.5))), ph = fs * 1.6, pw = fs * 6.1, py = y(113) - ph / u / 2;
    return `<defs>${topDefs(c, id)}
        <linearGradient id="mbBody" x2="1" y2=".18">${stop(0, 1, '#35604f')}${stop(.45, 2, '#26493e')}${stop(1, 3, '#142c28')}</linearGradient><linearGradient id="mbLip" x2="1" y2="0">${stop(0, 4, '#44735f')}${stop(.5, 5, '#2f584a')}${stop(1, 6, '#1a3630')}</linearGradient><linearGradient id="mbTop" x2="1" y2="0">${stop(0, 7, '#5b8d77')}${stop(.55, 8, '#3f6d5b')}${stop(1, 9, '#264a40')}</linearGradient>
        <linearGradient id="mbBrass" x2="1" y2=".3"><stop stop-color="#ecca8c"/><stop offset=".46" stop-color="#c4985a"/><stop offset="1" stop-color="#8a653a"/></linearGradient>
        <linearGradient id="mbPages" x2="0" y2="1"><stop stop-color="#d9c7a3"/><stop offset=".3" stop-color="#fbf2de"/><stop offset="1" stop-color="#e6d6b5"/></linearGradient>
        <clipPath id="mbFront"><rect x="-200" y="${y(39.5)}" width="640" height="500"/></clipPath><clipPath id="mbHole"><rect x="55.500" y="${y(39.5)}" width="123" height="18" rx="2"/></clipPath><linearGradient id="mbPlank" x2="0" y2="1"><stop stop-color="#96704f"/><stop offset=".5" stop-color="#75553d"/><stop offset="1" stop-color="#4d3526"/></linearGradient><linearGradient id="mbPlankTop" x2="1" y2="0"><stop stop-color="#b48c67"/><stop offset="1" stop-color="#7d5c43"/></linearGradient></defs>
      <path d="M24 ${y(141)}H224V${y(156)}H24Z" transform="translate(4 8)" fill="#050a0c" opacity=".42" filter="url(#softBlur)"/><path d="M36 ${y(6)}H206V${y(134)}H36Z" transform="translate(7 5)" fill="#050a0c" opacity=".26" filter="url(#softBlur)"/>
      <path d="M27 ${y(130)}H213L222 ${y(140)}H18Z" fill="url(#mbPlankTop)"/><path d="M34 ${y(133)}H210L214 ${y(139)}H34Z" fill="#1a0d05" opacity=".45" filter="url(#rlSoft)"/>
      <rect x="18" y="${y(139)}" width="204" height="12" rx="2" fill="url(#mbPlank)"/><path d="M20 ${y(139.8)}H220" stroke="#fff4df" stroke-opacity=".3" stroke-width="1.200"/>
      <path d="M36 ${y(6)}H204V${y(133)}Q204 ${y(137)} 200 ${y(137)}H40Q36 ${y(137)} 36 ${y(133)}Z" fill="url(#mbBody)"/><path d="M37 ${y(22)}V${y(135)}" fill="none" stroke="#e4f3ea" style="stroke-opacity:var(--mbRim,.16)" stroke-width="1.600"/><path d="M203.200 ${y(22)}V${y(134)}" fill="none" stroke="#e4f3ea" style="stroke-opacity:var(--mbRimR,.04)" stroke-width="1.400"/><path d="M36 ${y(14)}H204V${y(23)}H36Z" fill="#050a0c" opacity=".26"/>
      <path d="M31 ${y(1)}L41 ${y(-9)}H199L209 ${y(1)}Z" fill="url(#mbTop)"/><rect x="29" y="${y(0)}" width="182" height="17" rx="4" fill="url(#mbLip)"/><path d="M33 ${y(1.2)}H207" stroke="#d6eadd" stroke-opacity=".34" stroke-width="1.200" stroke-linecap="round"/>
      <rect x="50" y="${y(34)}" width="134" height="29" rx="5" fill="url(#mbBrass)"/><rect x="55.500" y="${y(39.5)}" width="123" height="18" rx="2" fill="#0a1411"/><path d="M55.500 ${y(39.5)}H178.500V${y(45)}H55.500Z" fill="#000" opacity=".5"/><path d="M58 ${y(58.6)}H176" stroke="#fbe6b8" stroke-opacity=".55" stroke-width="1.100" stroke-linecap="round"/>
      <g class="shelf-plate" pointer-events="none"><rect class="plate-bg" x="${120 - pw / u / 2}" y="${py.toFixed(2)}" width="${px(pw)}" height="${px(ph)}" rx="${px(ph / 2)}" fill="#0e1f1b" fill-opacity=".6" stroke="#f0d49b" stroke-opacity=".5" stroke-width="${px(1)}"/><text x="120" y="${(py + ph * .715 / u).toFixed(2)}" text-anchor="middle" font-family="Hahmlet,serif" font-weight="600" font-size="${px(fs)}" fill="#fbf0da">${label}</text></g>
      ${books.map(b => bookMark(b.color, b.cls)).join('')}
      <g class="mb-cat" transform="translate(0 ${T})">${topCat(c, id)}<g class="mb-zzz" fill="none" stroke-linecap="round" stroke-linejoin="round" pointer-events="none">${ZZZ}</g></g>`;
  };
  window.exchangeMailbox = { draw: final, T };
})();
