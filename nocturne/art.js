function svg(body,cls='',view='0 0 64 64'){return `<svg class="${cls}" viewBox="${view}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">${body}</svg>`;}
const icons={
 logo:svg('<path d="M32 3 58 18v29L32 62 6 47V18Z M32 13 49 23v19L32 52 15 42V23Z M32 13v39 M15 23l34 19M49 23 15 42"/><path d="m25 29 7-4 7 4v8l-7 4-7-4Z" fill="currentColor" opacity=".4"/>'),
 rod:svg('<path d="m23 9 8-3 13 48-8 4Z" fill="currentColor" fill-opacity=".08"/><path d="m27 17 8-2m-5 13 8-2m-5 13 8-2M23 9l13 49"/>'),
 disk:svg('<path d="m32 7 20 12v25L32 57 12 44V19Z" fill="currentColor" fill-opacity=".09"/><path d="m32 14 14 9v17l-14 9-14-9V23Z M32 14v35M18 23l28 17M46 23 18 40"/><path d="m27 29 5-3 5 3v6l-5 3-5-3Z" fill="currentColor"/>'),
 core:svg('<path d="m32 3 17 27-17 31L15 30Z" fill="currentColor" fill-opacity=".13"/><path d="M32 3v58M15 30h34M32 12 23 30l9 21 9-21Z"/><path d="M8 10v7m-3-3h7M54 45v7m-4-3h7"/>'),
 shovel:svg('<path d="m20 6 24 0 3 15-15 12-15-12Z" fill="currentColor" fill-opacity=".1"/><path d="M32 9v18M22 16h20M28 31v22h8V31M23 53h18v7H23Z"/><path d="m14 14-5 3m41-3 5 3"/>'),
 shield:svg('<path d="M32 4 53 13v21L32 59 11 34V13Z" fill="currentColor" fill-opacity=".1"/><path d="m32 12 14 8v12L32 49 18 32V20Z M32 12v37M18 20l28 12M46 20 18 32"/><path d="m28 27 4-6 4 6-4 7Z" fill="currentColor"/>'),
 sweep:svg('<path d="m12 5 20 0 3 11-13 10L9 16Z" fill="currentColor" fill-opacity=".1"/><path d="m22 26 21 30 5-4-22-30M14 12h15M39 36c13-3 18-10 18-19M45 40c10 1 15-3 16-8"/><path d="m52 17 5-4 4 5"/>'),
 staff:svg('<path d="m35 3 10 16-10 16-10-16Z" fill="currentColor" fill-opacity=".15"/><path d="M35 3v32M25 19h20M32 34l-7 26h7l6-25M16 10v9m-5-4h10M51 30v10m-5-5h10"/>'),
 gate:svg('<path d="M9 58V22L32 5l23 17v36M18 58V28l14-11 14 11v30M9 23h46M6 58h52M23 31v27m18-27v27M27 44h10"/><path d="M32 22v11m-5-5h10"/>'),
 flame:svg('<path d="M31 5c5 16 19 20 19 34 0 12-8 20-19 20S13 49 13 40c0-11 6-15 9-23 0 10 4 12 7 13 6-8 7-14 2-25Z"/><path d="M32 35c-12 10-9 17 0 19 10-3 8-10 0-19Z" fill="currentColor" fill-opacity=".15"/>'),
 eye:svg('<path d="M4 32 18 17l14-6 14 6 14 15-14 15-14 6-14-6Z"/><circle cx="32" cy="32" r="13"/><path d="m32 20 7 12-7 12-7-12ZM32 3v8m0 42v8M7 9l10 9M47 46l10 9M7 55l10-9M47 18l10-9"/>'),
 lock:svg('<path d="M18 28V17a14 14 0 0 1 28 0v11M12 28h40v31H12Z"/><circle cx="32" cy="42" r="4"/><path d="M32 46v6"/>'),
 sword:svg('<path d="M49 6 58 6 58 15 23 50 14 41Z M9 36l19 19M16 49 6 59"/>'),
 heart:svg('<path d="M32 55 8 31C-5 9 20 0 32 17 44 0 69 9 56 31Z"/>'),
 cards:svg('<path d="M18 6h37v46H18ZM9 15H5v45h37v-4M25 16h23M25 24h23M25 32h13"/>'),
 camp:svg('<path d="M8 58 32 8l24 50ZM32 8v50M22 58l10-22 10 22"/>'),
 hero:svg('<path d="m32 5 12 12-4 16 12 23H12l12-23-4-16Z"/><path d="m20 17 12 10 12-10M24 33l8 8 8-8M32 41v15M26 17h12M9 58h46"/><path d="M32 5v7"/>')
};
function enemyArt(kind){
 const orbit='<g class="rune-orbit faint"><circle cx="160" cy="160" r="115"/><circle cx="160" cy="160" r="108"/><path d="M160 37v20M160 263v20M37 160h20M263 160h20M73 73l15 15M232 232l15 15M73 247l15-15M232 88l15-15"/><path d="m160 45 100 172H60Z M160 275 60 103h200Z"/></g>';
 let body='';
 if(kind==='guardian')body='<path d="m160 38 23 24-7 41-16 16-16-16-7-41Z" fill="#192019"/><path d="m137 62 23 9 23-9M143 84h12m10 0h12M160 72v23l-7 5h14M146 105l-8 19h44l-8-19"/><path d="m138 118-33 19-10 48 22 33 12-36 1 39-25 50 29-11 26 21 26-21 29 11-25-50-1-39 12 36 22-33-10-48-33-19-22 24Z" fill="#172019"/><path d="m105 137 55 23 55-23M130 143l30 17 30-17M160 142v139M130 177l30 15 30-15M130 201l30 13 30-13M129 221l31 18 30-18M138 124l22 18 22-18"/><path d="M95 161 85 195l11 51 9-2 2-51M225 161l10 34-11 51-9-2-2-51"/><path d="m84 179-5 80M72 260h23M83 259v24M203 186l33-4 10 32-11 32-28-12Z" fill="#172019"/><path d="m213 194 16-4 7 23-7 19-14-5Z M136 274l-5 17h18l11-10 11 10h18l-5-17"/><path d="m155 152 5-8 5 8-5 14Z" fill="currentColor"/><path d="M117 44h-8v8m102-8h-8v8M107 272h-8v8m122-8h-8v8" opacity=".5"/>';
 else if(kind==='moth')body='<path d="M151 137C119 64 49 42 31 49c-1 71 26 103 92 116-65 14-76 53-67 79 52-6 82-28 95-70M169 137c32-73 102-95 120-88 1 71-26 103-92 116 65 14 76 53 67 79-52-6-82-28-95-70" fill="#251e17"/><path d="M44 62c21 46 61 75 107 91M276 62c-21 46-61 75-107 91M44 62l72 60-22-67M276 62l-72 60 22-67M72 228l58-47-2 28M248 228l-58-47 2 28"/><path d="m160 99 12 31-5 96-7 23-7-23-5-96Z" fill="#2d2117"/><path d="m150 109-17-29-19-9m56 38 17-29 19-9M155 132h10M154 151h12M154 172h12M154 194h12M156 218h8"/><circle cx="86" cy="119" r="13"/><circle cx="234" cy="119" r="13"/><path d="m86 110 5 9-5 9-5-9Zm148 0 5 9-5 9-5-9Z" fill="currentColor"/>';
 else body='<path d="M160 55 251 106l-6 102-85 52-85-52-6-102Z" fill="#1c1925"/><path d="M160 72 235 115l-5 84-70 43-70-43-5-84Z M160 55v205M69 106l176 102M251 106 75 208" opacity=".5"/><path d="m83 156 42-31 35-10 35 10 42 31-42 31-35 10-35-10Z" fill="#131614"/><circle cx="160" cy="156" r="32"/><circle cx="160" cy="156" r="23"/><path d="m160 132 11 24-11 24-11-24Z" fill="currentColor" fill-opacity=".3"/><path d="m160 21 9 17-9 17-9-17ZM160 260l9 17-9 17-9-17ZM39 146l9 10-9 10-9-10ZM281 146l9 10-9 10-9-10Z M107 233l-16 39m122-39 16 39M105 78 91 47m124 31 14-31"/>';
 return svg(orbit+body,`enemy-art ${kind}`,'0 0 320 320');
}
const bg=svg('<path d="M10 330V30h80v300M20 50h60M28 50v260m44-260v260M0 30h100M0 15h100M0 310h100M510 330V30h80v300m-70-280h60m-52 0v260m44-260v260M500 30h100M500 15h100M500 310h100M100 100l200-85 200 85M105 113l195-82 195 82M111 330v-70h378v70M125 270h350M150 330v-50m50 50v-50m50 50v-50m50 50v-50m50 50v-50m50 50v-50m50 50v-50"/>','pillars','0 0 600 340');

export {svg,icons,enemyArt,bg};
Object.assign(icons,{
 bolt:svg('<path d="m37 4-22 32h16l-4 24 23-34H33Z"/><path d="M8 17h9M48 47h9M8 45l7-4M48 16l7-4"/>'),
 horse:svg('<path d="m17 51 3-18-6-5 9-13 3-10 9 9 12 7 3 10-13 5-4 15ZM23 15l12-1M36 23l2 1M20 33l15 5M17 51h25"/>'),
 cart:svg('<path d="M9 18h40l-5 25H15ZM6 10h7l5 33M19 49h25M49 23l10-3"/><circle cx="21" cy="52" r="5"/><circle cx="42" cy="52" r="5"/><path d="M24 20v20M35 20v20"/>'),
 blade:svg('<path d="M46 5 53 11 28 43 21 36ZM15 33l16 14M24 41 10 56l-4-4 14-15M41 13l5 4"/>'),
 bow:svg('<path d="M15 5q40 27 0 54M15 5l19 27-19 27M8 32h49M48 25l9 7-9 7"/>'),
 string:svg('<path d="M22 6c27 12-19 18 8 28s-18 13 10 24M12 6h19M31 58h18"/>'),
 leaf:svg('<path d="M9 51C4 24 24 10 55 8c0 28-12 44-41 42ZM10 55l33-34M21 44l-1-17M30 34l15-1"/>'),
 fang:svg('<path d="M11 10q20 13 42 0c-5 22-16 36-33 47 5-19 3-32-9-47ZM22 21l18-1"/>'),
 bell:svg('<path d="M13 44c8-4 5-18 10-25 6-9 19-4 20 4 1 8 0 16 8 21ZM18 49h28M27 54q5 8 10 0M29 13V7h7v6"/>'),
 gear:svg('<path d="m25 6 14 0 2 9 8 4 8-1 4 13-7 6-1 8 4 7-11 8-8-4-9 0-7 5-11-8 4-9-1-7-8-5 4-14 10 1 7-5Z"/><circle cx="32" cy="33" r="11"/>'),
 crystal:svg('<path d="m32 4 20 19-20 37L12 23ZM12 23h40M32 4 24 23l8 37 8-37Z"/>'),
 mirror:svg('<path d="M12 5h40v54H12ZM17 10h30v44H17ZM21 38l19-20M25 44l17-18"/>')
});
icons.arc=icons.bow;icons.conductor=icons.bolt;icons.moss=icons.leaf;icons.thorn=icons.fang;
