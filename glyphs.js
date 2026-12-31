
Object.assign(ico,{
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 conflict:'M12 2 3 6v6q0 6 9 10 9-4 9-10V6zM12 7v5m0 4v.2',
 jobs:'M3 7h18v13H3zM8 7V4h8v3M3 12q9 4 18 0M12 13v3',
 network:'M9 5a3 3 0 1 0 6 0 3 3 0 0 0-6 0M2 18a3 3 0 1 0 6 0 3 3 0 0 0-6 0M16 18a3 3 0 1 0 6 0 3 3 0 0 0-6 0M6 15l4-7m4 0 4 7M8 18h8',
 pivot:'M2 18l6-7 4 4L21 4m-7 0h7v7M3 6h3m-1.5-1.5v3',
 fork:'M4 20v-5q0-3 3-3h7q4 0 4-4V3m-4 4 4-4 4 4M10 12q8 0 8 5v4m-4-4 4 4 4-4',
 up:'M12 20V4m-7 7 7-7 7 7',
 dn:'M12 4v16m-7-7 7 7 7-7',
 mix:'M7 19V4m-4 4 4-4 4 4m6-3v15m-4-4 4 4 4-4',
 na:'M8 8a4 4 0 1 1 6 3.5c-1 .6-2 1-2 3M12 19h.01',
 inflation:'M20 4 4 20M4 6a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M15 18a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
 eur:'M20 6a8 9 0 1 0 0 12M3 10h13M3 14h11',
 cny:'M6 3l6 8 6-8M5 11h14M5 15h14M12 11v10',
 oil:'M12 2c-2 4-7 9-7 13a7 7 0 0 0 14 0c0-4-5-9-7-13M9 15q0 2 2 3',
 credit:'M3 5h18v14H3zM3 9h18M7 15h4',
 ship:'M2 13l10-3 10 3-3 5H5zM6 11V6h12v5M10 6V3h4v3M3 21q2-2 5 0 3-2 6 0 4-2 7 0',
 home:'M2 11 12 3l10 8m-17 0v10h5v-7h4v7h5V11',
 gold:'M3 13h8l2 6H1zM14 13h7l2 6h-8M9 5h6l2 6H7z',
 btc:'M8 5v14M5 5h9c5 0 5 7 0 7H8m6 0c6 0 6 7 0 7H5M10 2v3m4-3v3m-4 14v3m4-3v3',
 usd:'M12 2v20M18 6q-2-2-6-2c-7 0-8 7 0 8s7 8 0 8q-4 0-6-2',
 bars:'M4 20v-7h3v7zM11 20V8h3v12zM18 20V3h3v17z',
 copper:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10',
 check:'M12 3 2 21h20zM12 10v4m0 3v.1'
})
const glyph=(name,color,kind='assetIcon')=>`<span aria-hidden="true" class="${kind}" style="--glyph:${color}">${icon(name,kind==='assetIcon'?17:21)}</span>`
const assetGlyph=j=>glyph(['pivot','home','gold','btc','bars','usd','oil','read','copper','chip'][j],['#6bf4b5','#80c3ff','#ffda67','#ffb74c','#bda1ff','#92edbe','#ffa076','#8ebbff','#ff9655','#76e5ff'][j])
const factorGlyph=i=>glyph(['bank','inflation','eur','cny','oil','bank','credit','inflation','ship','conflict','chip','jobs'][i],['#85baff','#ffae77','#8da1ff','#ff8077','#fec75a','#4ae8c6','#b596ff','#ffac65','#60bffd','#ff9288','#8fe6ff','#b9a1ff'][i],'factorIcon')

