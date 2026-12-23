// Dikili taşın kaynağı: node docs/gorsel/anit.mjs dik|yatik > anit.html, sonra tarayıcıda saydam zeminle görüntüsü alınır (docs/kaynaklar.md, "Taş ve çizimler").
// Oranlar Kül Tigin'den: en/boy 2:5, yukarı doğru daralan gövde, boyun üçte birine yakın tepe, ortada beş köşeli alan.
// Tepedeki kabartma bilerek seçilmez: araştırmacılar ejder mi kurt mu olduğunda anlaşamıyor.
const yatik = process.argv[2] === 'yatik';
const ISIK = yatik ? 140 : 230; // taş 90° dönünce ışık yine sol üstten gelsin
const TAS = 'M4 1000 L8 700 L5 688 L15 250 L16 192 C16 88 98 7 200 7 C262 7 312 33 345 77 L351 92 L371 128 C380 148 384 170 384 192 L386 318 L380 333 L388 420 L391 640 L396 1000 Z';
const DAMGA = 'M140 22C118 4 84 12 72 48C62 80 68 124 40 138C62 136 72 156 75 178L178 167L209 264M75 178L55 268L26 265M172 38L170 168';
const isik = (egim, kaynak, renk, yukselti, ad) => `<feDiffuseLighting in="${kaynak}" surfaceScale="${egim}" lighting-color="${renk}" result="${ad}"><feDistantLight azimuth="${ISIK}" elevation="${yukselti}"/></feDiffuseLighting>`;
const g = yatik ? 'translate(1000 0) rotate(90)' : '';
const kabartma = `<path stroke-width="32" d="M216 40 C150 22 84 60 58 122"/><path stroke-width="27" d="M58 122 C38 170 62 196 46 238"/><path stroke-width="34" d="M45 244 C41 256 45 264 43 272"/><path stroke-width="19" d="M206 92 C160 74 118 104 106 146 C98 176 116 204 100 236"/><path stroke-width="14" d="M52 176 C74 168 84 190 104 180 M100 236 C93 252 104 260 98 274 M70 226 C76 242 68 256 74 272"/><path stroke-width="10" d="M88 78 L66 62 M54 140 L34 134 M124 118 L108 98 M152 88 L148 66"/>`;
process.stdout.write(`<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:transparent}svg{display:block}</style>
<svg xmlns="http://www.w3.org/2000/svg" width="${yatik ? 1000 : 400}" height="${yatik ? 400 : 1000}" viewBox="0 0 ${yatik ? '1000 400' : '400 1000'}">
<defs>
<path id="g" d="${TAS}"/><clipPath id="k"><use href="#g"/></clipPath>
<linearGradient id="solma" x1="0" y1="0" x2="0" y2="1000" gradientUnits="userSpaceOnUse"><stop offset=".25" stop-color="#fff"/><stop offset=".3" stop-color="#000"/></linearGradient>
<mask id="m" maskUnits="userSpaceOnUse" x="-20" y="-20" width="440" height="1040"><rect x="-20" y="-20" width="440" height="1040" fill="url(#solma)"/></mask>
<filter id="yuzey" filterUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency=".035 .05" numOctaves="5" seed="7" result="n"/>
 <feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .9 .5 0 0 -.2" result="h"/>
 ${isik(1.9, 'h', '#fff', 58, 'l')}
 <feComposite in="l" in2="SourceGraphic" operator="arithmetic" k1="1.14"/>
</filter>
<filter id="kaba" filterUnits="userSpaceOnUse" x="-60" y="-60" width="1120" height="1120" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="4" seed="11" result="n"/>
 <feDisplacementMap in="SourceAlpha" in2="n" scale="18" xChannelSelector="R" yChannelSelector="G" result="d"/>
 <feGaussianBlur in="d" stdDeviation="3.4" result="b"/>
 ${isik(7, 'b', '#e9e2d0', 42, 'l')}
 <feColorMatrix in="l" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 0 1"/>
</filter>
<filter id="kirik" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="5" seed="5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G" result="d"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.4 0 0 0 -.2" result="h"/>${isik(8, 'h', '#fff', 50, 'l')}<feComposite in="l" in2="d" operator="arithmetic" k1="1.05" result="c"/><feComposite in="c" in2="d" operator="in"/></filter>
<filter id="leke" filterUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".006 .004" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .62 0 0 0 0 .55 0 0 0 0 .42 1.6 0 0 0 -.66"/></filter>
</defs>
<g transform="${g}"><g clip-path="url(#k)">
 <rect width="400" height="1000" fill="#4b4a43" filter="url(#yuzey)"/>
 <g style="mix-blend-mode:soft-light" opacity=".95" mask="url(#m)"><g filter="url(#kaba)" fill="none" stroke="#fff" stroke-linecap="round"><g id="s">${kabartma}</g><use href="#s" transform="matrix(-1 0 0 1 400 0)"/></g></g>
 <path d="M134 322 V198 L200 146 L266 198 V322 Z" fill="#4b4a43" filter="url(#yuzey)"/>
 <rect width="400" height="1000" filter="url(#leke)" opacity=".5"/>
 <path d="M134 322 V198 L200 146 L266 198 V322" fill="none" stroke="#12110f" stroke-width="3" opacity=".7"/>
 <path d="M137 322 V200 L200 150 L263 200 V322" fill="none" stroke="#a39c86" stroke-width="1" opacity=".35"/>
 <g transform="translate(158 196) scale(.36)" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${DAMGA}" stroke="#8a836f" stroke-width="17" transform="translate(${yatik ? '4 -3' : '3 4'})"/><path d="${DAMGA}" stroke="#14130f" stroke-width="15"/></g>
 <path d="M392 700 L372 745 L377 800 L360 868 L366 1000 M16 352 L30 420 L22 500 L27 548" fill="none" stroke="#100f0d" stroke-width="1.5" opacity=".6"/>
 <path d="M410 872 L390 892 L384 930 L352 958 L346 1010 L410 1010Z M-10 1010 V950 L20 966 L34 1010Z" fill="#76684f" filter="url(#kirik)"/>
 <use href="#g" fill="none" stroke="#c9c0a8" stroke-width="3" opacity=".3"/>
 <path d="${yatik ? 'M4 1000 L8 700 L5 688 L15 250 L16 192' : 'M384 192 L386 318 L380 333 L388 420 L391 640 L396 1000'}" fill="none" stroke="#000" stroke-width="10" opacity=".35"/>
</g></g></svg>`);
