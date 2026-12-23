// 着せ替えテーマ。1件 = 画面の色 + 背景の柄 + 書体 + マスの描き方(st)
const svg = (w, h, b) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${b}</svg>`)}")`;
const FONT = {
  maru: ['Zen Maru Gothic', '500;700'], kaku: ['Zen Kaku Gothic New', '500;700'], dot: ['DotGothic16', ''], dela: ['Dela Gothic One', ''],
  shippori: ['Shippori Mincho', '500;700'], decol: ['Kaisei Decol', '500;700'], rock: ['RocknRoll One', ''], hachi: ['Hachi Maru Pop', ''],
  mochiy: ['Mochiy Pop One', ''], reggae: ['Reggae One', ''], antique: ['Zen Antique', ''], klee: ['Klee One', '400;600'],
  stick: ['Stick', ''], potta: ['Potta One', ''], old: ['Zen Old Mincho', '500;700'], mplus: ['M PLUS 1 Code', '500;700'], biz: ['BIZ UDPGothic', '400;700'], yusei: ['Yusei Magic', ''], kiwi: ['Kiwi Maru', '400;500'],
};
const THEMES = [
  { id: 'sakura', name: 'さくら', note: 'シンプルで可愛い', font: 'maru',
    bg: '#fff5f7', img: 'none', ink: '#5b3a45', sub: '#a9808d', pan: '#ffffff', bd: '0', r: 18, sh: '0 3px 10px #e7a3b34d', ac: '#e0647d', ac2: '#ef9a78', on: '#fff', lv: ['#ec8fc6', '#8ea2f5', '#e8b957', '#b168f0'],
    cell: '#ffffff', grid: '#d9bcc4', bold: '#a77f8b', f1: '#ef9aac', f2: '#dd5f78', x: '#54434a', cb: '#ffffff', ci: '#5b3a45', hot: '#f9c4cf', st: 'flat' },
  { id: 'neon', name: 'ネオン', note: '夜の看板みたいに光る', font: 'rock', dk: 1,
    bg: '#07060f', img: 'linear-gradient(#ff2fa011 1px,#0000 1px),linear-gradient(90deg,#22e6ff11 1px,#0000 1px)', sz: '28px 28px', ink: '#f3f0ff', sub: '#9a93c4', pan: '#12101f', bd: '1.5px solid #ff2fa0', r: 12, sh: '0 0 14px #ff2fa066', ac: '#ff2fa0', ac2: '#8b3dff', on: '#fff', lv: ['#ff2fa0', '#22e6ff', '#f7f32b', '#7dff5a'],
    cell: '#0f0d1c', grid: '#352d5e', bold: '#7d5cff', f1: '#22e6ff', f2: '#ff2fa0', x: '#6f67a8', cb: '#15122a', ci: '#eafcff', hot: '#3a1550', st: 'glow' },
  { id: 'dark', name: 'ダーク', note: '余計なものがない黒', font: 'kaku', dk: 1,
    bg: '#121212', img: 'none', ink: '#ececec', sub: '#8d8d8d', pan: '#1e1e1e', bd: '0', r: 12, sh: 'none', ac: '#e8e8e8', ac2: '#bdbdbd', on: '#121212', lv: ['#d6d6d6', '#b4b4b4', '#929292', '#707070'],
    cell: '#1c1c1c', grid: '#383838', bold: '#6a6a6a', f1: '#e4e4e4', f2: '#c9c9c9', x: '#6e6e6e', cb: '#191919', ci: '#ececec', hot: '#343434', st: 'flat' },
  { id: 'japandi', name: 'ジャパンディ', note: '木と生成りの静けさ', font: 'old',
    bg: '#e9e2d6', img: svg(120, 40, `<path d='M0 10q30-6 60 0t60 0M0 27q30 6 60 0t60 0' fill='none' stroke='#cfc3b0' stroke-width='.8'/>`), ink: '#3b342b', sub: '#857a6a', pan: '#f6f1e8', bd: '0', r: 4, sh: '0 1px 0 #c9bca6', ac: '#6f7b5e', ac2: '#8a7a5c', on: '#fff', lv: ['#a98563', '#6f7b5e', '#8f5f4d', '#4c5257'],
    cell: '#f8f4ec', grid: '#d2c6b3', bold: '#8d7f69', f1: '#7d705c', f2: '#4f463a', x: '#a89a85', cb: '#f1eadd', ci: '#3b342b', hot: '#d9ceb9', st: 'flat' },
  { id: 'bauhaus', name: 'バウハウス', note: '赤・青・黄と幾何学', font: 'biz',
    bg: '#f3ecdc', img: svg(160, 160, `<circle cx='30' cy='30' r='22' fill='#e23d28' opacity='.16'/><path d='M100 50h44v44z' fill='#1d4fa3' opacity='.16'/><path d='M20 150a30 30 0 0 1 60 0z' fill='#f2b81f' opacity='.3'/>`), ink: '#161616', sub: '#6b6455', pan: '#fffaf0', bd: '2px solid #161616', r: 0, sh: 'none', ac: '#e23d28', ac2: '#e23d28', on: '#fff', lv: ['#e23d28', '#1d4fa3', '#f2b81f', '#161616'],
    cell: '#fffaf0', grid: '#c9bfa9', bold: '#161616', f1: '#1d4fa3', f2: '#1d4fa3', x: '#e23d28', cb: '#f2b81f', ci: '#161616', hot: '#ffdf7e', st: 'flat' },
  { id: 'bento', name: 'ベントー', note: '仕切りのきいた角丸の箱', font: 'kaku',
    bg: '#e4e6eb', img: 'none', ink: '#1b1c20', sub: '#747883', pan: '#ffffff', bd: '0', r: 24, sh: 'none', ac: '#ff5a36', ac2: '#ff5a36', on: '#fff', lv: ['#ff5a36', '#2f6bff', '#16a37b', '#1b1c20'],
    cell: '#f1f2f5', grid: '#e4e6eb', bold: '#b3b8c4', f1: '#2b2d34', f2: '#1b1c20', x: '#a4a9b5', cb: '#ffffff', ci: '#1b1c20', hot: '#ffd9cf', st: 'soft' },
  { id: 'pixel', name: 'ドット絵', note: '8ビットのゲーム機', font: 'dot', dk: 1,
    bg: '#2b3a67', img: svg(64, 64, `<g fill='#3b4d85'><path d='M8 16h4v-4h8v4h4v4H8zM40 44h4v-4h8v4h4v4H40z'/></g><g fill='#ffe98a'><path d='M48 8h2v2h-2zM16 40h2v2h-2zM28 56h2v2h-2z'/></g>`), ink: '#f8f6e7', sub: '#aebbe8', pan: '#1b2547', bd: '3px solid #f8f6e7', r: 0, sh: '4px 4px 0 #0f1630', ac: '#ff5d5d', ac2: '#ff5d5d', on: '#fff', lv: ['#6fdc6f', '#5dc8ff', '#ffd84d', '#ff5d5d'],
    cell: '#f8f6e7', grid: '#c6c3a6', bold: '#4a5a92', f1: '#4fbf5b', f2: '#2f8f4d', x: '#8b8a78', cb: '#1b2547', ci: '#f8f6e7', hot: '#4b62a8', st: 'bevel' },
  { id: 'memphis', name: 'メンフィス', note: '80年代の元気な柄', font: 'mochiy',
    bg: '#ffe9ef', img: svg(140, 140, `<path d='M10 30l10-10 10 10 10-10 10 10' fill='none' stroke='#00a9a5' stroke-width='4'/><circle cx='105' cy='28' r='9' fill='none' stroke='#ff7a00' stroke-width='4'/><path d='M96 92l22 6-16 16z' fill='#ffd400'/><g fill='#222'><circle cx='24' cy='92' r='2.4'/><circle cx='36' cy='92' r='2.4'/><circle cx='30' cy='102' r='2.4'/><circle cx='42' cy='102' r='2.4'/></g>`), ink: '#222222', sub: '#7c5f68', pan: '#ffffff', bd: '2.5px solid #222', r: 14, sh: '4px 4px 0 #00a9a5', ac: '#ff3d7f', ac2: '#ff7a00', on: '#fff', lv: ['#ff3d7f', '#00a9a5', '#ffb400', '#6b4eff'],
    cell: '#ffffff', grid: '#e0c5cd', bold: '#222222', f1: '#00b8b3', f2: '#00928e', x: '#ff3d7f', cb: '#fff3a8', ci: '#222222', hot: '#ffd400', st: 'soft' },
  { id: 'y2k', name: 'Y2K', note: 'つやつやの未来感', font: 'mplus',
    bg: '#c9dcf2', img: 'linear-gradient(160deg,#eaf4ff 0,#b4cdeb 45%,#e3d8f7 100%)', ink: '#1d2f57', sub: '#5d7199', pan: 'linear-gradient(#ffffff,#d7e4f5 55%,#c1d3ec 56%,#e9f2fd)', bd: '1px solid #8fa8cf', r: 22, sh: '0 2px 5px #4466994d', ac: '#2f7df6', ac2: '#a05cf0', on: '#fff', lv: ['#ff6fb5', '#2f7df6', '#37c871', '#a05cf0'],
    cell: '#f7fbff', grid: '#bdd0ea', bold: '#7a94c0', f1: '#5fb0ff', f2: '#1e63e0', x: '#8ba0c4', cb: '#e9f2fd', ci: '#1d2f57', hot: '#b7d6ff', st: 'gloss' },
  { id: 'midcentury', name: 'ミッドセンチュリー', note: '50年代の家具の色', font: 'stick',
    bg: '#f1e3c6', img: svg(150, 110, `<g fill='none' stroke='#2a6f6b' stroke-width='2' opacity='.35'><path d='M35 15v50M12 28l46 24M58 28L12 52'/></g><g opacity='.5'><circle cx='35' cy='15' r='4' fill='#d9622b'/><circle cx='58' cy='52' r='4' fill='#e0a526'/><circle cx='12' cy='52' r='4' fill='#2a6f6b'/></g><path d='M95 80q22-34 44 0q-22 22-44 0' fill='#d9622b' opacity='.18'/>`), ink: '#3a2a1c', sub: '#8a7050', pan: '#fbf3e0', bd: '0', r: 10, sh: '0 3px 0 #d6bf94', ac: '#d9622b', ac2: '#d9622b', on: '#fff', lv: ['#d9622b', '#2a6f6b', '#d39a1c', '#7a4326'],
    cell: '#fdf7e8', grid: '#dcc79f', bold: '#8a6a42', f1: '#2f807b', f2: '#1f5753', x: '#c29a63', cb: '#fbf3e0', ci: '#3a2a1c', hot: '#f3c877', st: 'soft' },
  { id: 'popart', name: 'ポップアート', note: 'アメコミの網点', font: 'dela',
    bg: '#ffe100', img: 'radial-gradient(#ff4b3e66 24%,#0000 26%)', sz: '14px 14px', ink: '#111111', sub: '#5f5200', pan: '#ffffff', bd: '3px solid #111', r: 4, sh: '5px 5px 0 #111', ac: '#f0283c', ac2: '#f0283c', on: '#fff', lv: ['#f0283c', '#0a78e6', '#ff8a00', '#111111'],
    cell: '#ffffff', grid: '#bdbdbd', bold: '#111111', f1: '#0a78e6', f2: '#0a78e6', x: '#111111', cb: '#ffffff', ci: '#111111', hot: '#ff9aa5', st: 'dots' },
  { id: 'deco', name: 'アールデコ', note: '金の幾何学と深い緑', font: 'antique', dk: 1,
    bg: '#0d2b27', img: svg(80, 40, `<g fill='none' stroke='#c9a24b' opacity='.3'><circle cx='40' cy='40' r='39'/><circle cx='40' cy='40' r='29'/><circle cx='40' cy='40' r='19'/><circle cx='0' cy='20' r='9'/><circle cx='80' cy='20' r='9'/></g>`), ink: '#f4e7c5', sub: '#a99e78', pan: '#123a34', bd: '1.5px solid #c9a24b', r: 2, sh: '0 0 0 3px #0d2b27,0 0 0 4px #c9a24b88', ac: '#c9a24b', ac2: '#e3c57b', on: '#0d2b27', lv: ['#c9a24b', '#5fae9b', '#d98b6a', '#efe0b4'],
    cell: '#0f332e', grid: '#2c5a52', bold: '#c9a24b', f1: '#ecd08a', f2: '#b98d34', x: '#5d8a80', cb: '#0d2b27', ci: '#f4e7c5', hot: '#2f6257', st: 'gem' },
  { id: 'nouveau', name: 'アールヌーヴォー', note: '蔓草とステンドグラス', font: 'decol',
    bg: '#e6e4c8', img: svg(130, 130, `<g fill='none' stroke='#6d8450' stroke-width='2' opacity='.45'><path d='M0 120C40 110 60 70 40 45S5 40 18 62s50 10 62-22S110 5 130 10'/></g><g fill='#6d8450' opacity='.35'><path d='M58 82q22-8 28 12q-22 6-28-12zM92 28q6-20 24-14q-4 18-24 14z'/></g><circle cx='22' cy='56' r='5' fill='#b4533c' opacity='.4'/>`), ink: '#38401f', sub: '#7c805a', pan: '#f6f3dd', bd: '1.5px solid #6d8450', r: 22, sh: 'none', ac: '#5d7a3e', ac2: '#8c9a3c', on: '#fff', lv: ['#b4533c', '#5d7a3e', '#c08f2e', '#4d6e80'],
    cell: '#f8f6e6', grid: '#cfcda6', bold: '#6d8450', f1: '#7d9b58', f2: '#4a6631', x: '#b3a877', cb: '#efecce', ci: '#38401f', hot: '#d6d99c', st: 'leaf' },
  { id: 'victorian', name: 'ヴィクトリアン', note: '葡萄酒色の壁紙', font: 'shippori', dk: 1,
    bg: '#3d1220', img: svg(80, 100, `<g fill='#6b2438' opacity='.7'><path d='M40 8c14 14 14 26 0 40c-14-14-14-26 0-40zM12 40c16-2 24 6 26 20c-16 2-24-6-26-20zM68 40c-16-2-24 6-26 20c16 2 24-6 26-20zM40 62c5 10 5 18 0 28c-5-10-5-18 0-28z'/></g>`), ink: '#f7e6d3', sub: '#c49a94', pan: '#521b2c', bd: '3px double #d3a86a', r: 8, sh: '0 4px 10px #0006', ac: '#d3a86a', ac2: '#d3a86a', on: '#3d1220', lv: ['#d3a86a', '#8fae8b', '#d98a86', '#a58ac0'],
    cell: '#fbf0df', grid: '#ddc3a6', bold: '#8c4a4a', f1: '#9b2f49', f2: '#5f1528', x: '#b8957c', cb: '#521b2c', ci: '#f7e6d3', hot: '#8a3a50', st: 'gem' },
  { id: 'aurora', name: 'オーロラ', note: '北の空の光', font: 'maru', dk: 1,
    bg: '#0b1a33', img: 'radial-gradient(90% 40% at 20% 12%,#2ee6a68c,#0000 70%),radial-gradient(80% 45% at 85% 25%,#8a5cff99,#0000 70%),radial-gradient(90% 40% at 50% 100%,#1f6fb5aa,#0000 70%)', sz: '100% 100%', ink: '#effcff', sub: '#a3bdd6', pan: '#ffffff1c', bd: '1px solid #ffffff33', r: 20, sh: 'none', ac: '#4fe3b0', ac2: '#8a8cff', on: '#0b1a33', lv: ['#4fe3b0', '#6cc4ff', '#b48cff', '#ff9ad5'],
    cell: '#13264a', grid: '#2c4675', bold: '#7fa6d8', f1: '#5df0bb', f2: '#8f7bff', x: '#6581ad', cb: '#1a3158', ci: '#effcff', hot: '#2f6a7d', st: 'soft' },
  { id: 'ethereal', name: 'エーテル', note: '霧のような淡い色', font: 'kiwi',
    bg: '#eef0fb', img: 'radial-gradient(70% 50% at 15% 10%,#ffdff0,#0000 70%),radial-gradient(70% 50% at 90% 40%,#d3e6ff,#0000 70%),radial-gradient(80% 50% at 40% 100%,#e4d8ff,#0000 70%)', sz: '100% 100%', ink: '#4a4a72', sub: '#8d8db3', pan: '#ffffffb8', bd: '1px solid #fff', r: 26, sh: '0 6px 20px #8f8fd033', ac: '#8a83d6', ac2: '#d58fc0', on: '#fff', lv: ['#d58fc0', '#7fa8e0', '#8a83d6', '#6bb7b7'],
    cell: '#ffffff', grid: '#dcdcf1', bold: '#a9a9d2', f1: '#b5a6ee', f2: '#7f8fe0', x: '#b4b4d6', cb: '#ffffff', ci: '#4a4a72', hot: '#e6dcff', st: 'soft' },
  { id: 'western', name: 'ミスティックウエスタン', note: '砂漠の夜と星占い', font: 'reggae', dk: 1,
    bg: '#2a1c3f', img: svg(150, 150, `<g fill='#f0b45a' opacity='.55'><path d='M30 20l3 9 9 3-9 3-3 9-3-9-9-3 9-3zM112 88l2 6 6 2-6 2-2 6-2-6-6-2 6-2z'/><circle cx='80' cy='30' r='1.5'/><circle cx='60' cy='92' r='1.5'/><circle cx='130' cy='40' r='1.5'/></g><path d='M118 14a14 14 0 1 0 10 22a12 12 0 0 1-10-22z' fill='#e8794a' opacity='.5'/><path d='M22 140v-26m0 12h-8v-8m8 14h8v-10' stroke='#5a8a72' stroke-width='5' stroke-linecap='round' fill='none' opacity='.6'/>`), ink: '#fbe6c8', sub: '#b99fb4', pan: '#3b2856', bd: '1.5px solid #f0b45a', r: 8, sh: 'none', ac: '#e8794a', ac2: '#e8794a', on: '#2a1c3f', lv: ['#e8794a', '#5fb09a', '#f0b45a', '#b98be0'],
    cell: '#33224c', grid: '#54407a', bold: '#c08a4a', f1: '#f4bf68', f2: '#e0653a', x: '#7f689f', cb: '#3b2856', ci: '#fbe6c8', hot: '#6b4270', st: 'flat' },
  { id: 'boho', name: 'ボーホー', note: 'テラコッタと織り模様', font: 'klee',
    bg: '#efdccb', img: svg(80, 60, `<g fill='none' stroke='#b9623f' stroke-width='2' opacity='.35'><path d='M0 14l10-10 10 10 10-10 10 10 10-10 10 10 10-10 10 10'/><path d='M20 44l10-10 10 10-10 10zM60 44l10-10 10 10-10 10z'/></g><g fill='#4f7770' opacity='.4'><circle cx='10' cy='44' r='3'/><circle cx='50' cy='44' r='3'/></g>`), ink: '#4d2f22', sub: '#977362', pan: '#fbf1e6', bd: '1.5px dashed #b9623f', r: 14, sh: 'none', ac: '#b9623f', ac2: '#b9623f', on: '#fff', lv: ['#b9623f', '#4f7770', '#c99432', '#7e4a5b'],
    cell: '#fdf6ed', grid: '#e0c7b2', bold: '#a87b60', f1: '#cc7a54', f2: '#9c4a2c', x: '#c1a08a', cb: '#fbf1e6', ci: '#4d2f22', hot: '#f0c4a4', st: 'weave' },
  { id: 'cottage', name: 'コテージコア', note: 'ギンガムと野の花', font: 'kiwi',
    bg: '#f7f4e6', img: 'linear-gradient(90deg,#8fae7a33 50%,#0000 50%),linear-gradient(#8fae7a33 50%,#0000 50%)', sz: '36px 36px', ink: '#46502f', sub: '#87906a', pan: '#fffdf4', bd: '0', r: 16, sh: '0 2px 0 #cfd4b0', ac: '#c0574e', ac2: '#d98a55', on: '#fff', lv: ['#d98a55', '#7f9f64', '#c0574e', '#7c8fb8'],
    cell: '#fffdf6', grid: '#dadbc0', bold: '#93a075', f1: '#96b27b', f2: '#5f7f49', x: '#b9ae8a', cb: '#fffdf4', ci: '#46502f', hot: '#e3e9b9', st: 'weave' },
  { id: 'coquette', name: 'コケット', note: 'リボンとレース', font: 'hachi',
    bg: '#fdeef0', img: svg(96, 96, `<g fill='#e9a3b2' opacity='.5'><path d='M24 24c-14-12-20-6-18 2s10 8 18-2zM24 24c14-12 20-6 18 2s-10 8-18-2zM24 25l-7 16 5-2 2 5 2-5 5 2z'/><circle cx='24' cy='24' r='3.4'/></g><g fill='#d9a441' opacity='.4'><circle cx='72' cy='72' r='2.5'/><circle cx='66' cy='66' r='1.5'/><circle cx='78' cy='66' r='1.5'/></g>`), ink: '#7a3447', sub: '#bb8794', pan: '#fffafa', bd: '2px dotted #e9a3b2', r: 22, sh: 'none', ac: '#c9405f', ac2: '#e58aa0', on: '#fff', lv: ['#e58aa0', '#c9405f', '#c79a4b', '#8e6aa5'],
    cell: '#fffdfd', grid: '#f1d2d9', bold: '#d696a5', f1: '#f0a5b6', f2: '#c9405f', x: '#d3a6b0', cb: '#fffafa', ci: '#7a3447', hot: '#fbd3dc', st: 'soft' },
  { id: 'steam', name: 'スチームパンク', note: '真鍮と歯車とリベット', font: 'antique', dk: 1,
    bg: '#2b2119', img: svg(140, 140, `<g fill='none' stroke='#8a5f2e' opacity='.45'><circle cx='40' cy='44' r='22' stroke-width='6'/><circle cx='40' cy='44' r='29' stroke-width='7' stroke-dasharray='9 9.2'/><circle cx='104' cy='102' r='14' stroke-width='5'/><circle cx='104' cy='102' r='20' stroke-width='6' stroke-dasharray='7 5.6'/></g>`), ink: '#f1dcb8', sub: '#ac9169', pan: '#40301f', bd: '2px solid #a8763a', r: 6, sh: 'inset 0 1px 0 #d9a45a88,0 3px 6px #0008', ac: '#c98b3c', ac2: '#c98b3c', on: '#22180f', lv: ['#c98b3c', '#6f9a8c', '#b85c38', '#d8c49a'],
    cell: '#e6d3ad', grid: '#b99b6a', bold: '#6b4a24', f1: '#b9772f', f2: '#7b4a1c', x: '#96794f', cb: '#40301f', ci: '#f1dcb8', hot: '#7a5227', st: 'rivet' },
  { id: 'vapor', name: 'ヴェイパーウェイヴ', note: '夕日とグリッドの懐かしさ', font: 'mplus', dk: 1,
    bg: '#3a1c71', img: 'repeating-linear-gradient(#0000 0 46px,#ffffff14 46px 48px),linear-gradient(#3a1c71,#d76d9c 60%,#ffaf7b)', sz: 'auto,100% 100%', ink: '#fff4fb', sub: '#ebc6e6', pan: '#4a2585d9', bd: '1px solid #7ff3ff', r: 0, sh: '3px 3px 0 #ff71ce', ac: '#ff71ce', ac2: '#b967ff', on: '#2a0f55', lv: ['#ff71ce', '#5ff0ff', '#fffb96', '#b6a0ff'],
    cell: '#2c1259', grid: '#5b3a96', bold: '#7ff3ff', f1: '#7ff3ff', f2: '#ff8bd6', x: '#9476c9', cb: '#4a2585', ci: '#fff4fb', hot: '#8a3f9e', st: 'gloss' },
  { id: 'brutal', name: 'ブルータリズム', note: '太い線と大きな文字', font: 'dela',
    bg: '#d8ff3e', img: 'none', ink: '#0a0a0a', sub: '#4d5a17', pan: '#ffffff', bd: '4px solid #0a0a0a', r: 0, sh: 'none', ac: '#0a0a0a', ac2: '#0a0a0a', on: '#d8ff3e', lv: ['#ff4f1f', '#3b3bff', '#0a0a0a', '#ff8ad8'],
    cell: '#ffffff', grid: '#0a0a0a', bold: '#0a0a0a', f1: '#0a0a0a', f2: '#0a0a0a', x: '#0a0a0a', cb: '#d8ff3e', ci: '#0a0a0a', hot: '#ffffff', st: 'flat' },
];
const themeById = id => THEMES.find(t => t.id === id) || THEMES[0];
const themeVars = t => ({ '--bg': t.bg, '--img': t.img, '--sz': t.sz || 'auto', '--ink': t.ink, '--sub': t.sub, '--pan': t.pan, '--bd': t.bd === '0' ? '0 solid transparent' : t.bd, '--r': t.r + 'px', '--sh': t.sh, '--ac': t.ac, '--ac2': t.ac2, '--on': t.on, '--sheet': t.pan.startsWith('#') && t.pan.length === 7 ? t.pan : t.bg, '--font': `'${FONT[t.font][0]}','Hiragino Maru Gothic ProN','Hiragino Sans','Noto Sans JP',sans-serif` });
const loadedFonts = new Set();
function loadFont(key) {
  if (loadedFonts.has(key)) return; loadedFonts.add(key);
  const [n, w] = FONT[key], l = document.createElement('link');
  l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?family=${n.replace(/ /g, '+')}${w ? ':wght@' + w : ''}&display=swap`;
  document.head.append(l);
}

// ---- 色の計算とマスの描画 ----
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const rgb = c => `rgb(${c.map(v => Math.round(v)).join()})`;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const lumi = c => (.299 * c[0] + .587 * c[1] + .114 * c[2]) / 255;
const visCache = new Map();
// 絵の色が空きマスの色に埋もれるときは、見分けがつくところまで寄せる
function visible(h, base) {
  const k = h + base; let r = visCache.get(k); if (r) return r;
  const b = hex(base), to = lumi(b) > .5 ? [40, 40, 56] : [245, 245, 255]; let c = hex(h);
  for (let i = 0; i < 12; i++) { if (Math.abs(lumi(c) - lumi(b)) > .3 || Math.hypot(...c.map((v, j) => v - b[j])) > 165) break; c = mix(c, to, .1) }
  visCache.set(k, c); return c;
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r) }
function paintCell(g, t, x, y, s, c) {
  const col = rgb(c), hi = rgb(mix(c, [255, 255, 255], .35)), lo = rgb(mix(c, [0, 0, 0], .28)); g.fillStyle = col;
  switch (t.st) {
    case 'soft': rr(g, x + s * .05, y + s * .05, s * .9, s * .9, s * .22); g.fill(); break;
    case 'glow': g.globalAlpha = .28; rr(g, x - s * .1, y - s * .1, s * 1.2, s * 1.2, s * .3); g.fill(); g.globalAlpha = 1; rr(g, x + s * .08, y + s * .08, s * .84, s * .84, s * .16); g.fill(); g.fillStyle = rgb(mix(c, [255, 255, 255], .6)); rr(g, x + s * .26, y + s * .26, s * .48, s * .48, s * .1); g.fill(); break;
    case 'bevel': { const d = Math.max(1.5, s * .14); g.fillRect(x, y, s, s); g.fillStyle = hi; g.fillRect(x, y, s, d); g.fillRect(x, y, d, s); g.fillStyle = lo; g.fillRect(x, y + s - d, s, d); g.fillRect(x + s - d, y, d, s); break }
    case 'gloss': rr(g, x + s * .04, y + s * .04, s * .92, s * .92, s * .18); g.fill(); g.fillStyle = '#ffffff66'; rr(g, x + s * .12, y + s * .1, s * .76, s * .36, s * .14); g.fill(); break;
    case 'dots': g.fillRect(x, y, s, s); g.fillStyle = '#ffffff70'; g.beginPath(); for (const [a, b] of [[.25, .25], [.75, .25], [.25, .75], [.75, .75]]) { g.moveTo(x + a * s + s * .11, y + b * s); g.arc(x + a * s, y + b * s, s * .11, 0, 7) } g.fill(); break;
    case 'gem': g.fillRect(x, y, s, s); g.fillStyle = hi; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s, y); g.lineTo(x + s / 2, y + s / 2); g.fill(); g.fillStyle = lo; g.beginPath(); g.moveTo(x, y + s); g.lineTo(x + s, y + s); g.lineTo(x + s / 2, y + s / 2); g.fill(); break;
    case 'leaf': rr(g, x + s * .03, y + s * .03, s * .94, s * .94, [s * .5, s * .08, s * .5, s * .08]); g.fill(); g.strokeStyle = hi; g.lineWidth = Math.max(.7, s * .05); g.beginPath(); g.moveTo(x + s * .8, y + s * .2); g.lineTo(x + s * .2, y + s * .8); g.stroke(); break;
    case 'weave': g.fillRect(x, y, s, s); g.strokeStyle = hi; g.lineWidth = Math.max(.7, s * .07); g.beginPath(); for (const k of [.25, .5, .75]) { g.moveTo(x + s * .14, y + k * s); g.lineTo(x + s * .86, y + k * s) } g.stroke(); break;
    case 'rivet': rr(g, x + s * .03, y + s * .03, s * .94, s * .94, s * .1); g.fill(); g.fillStyle = hi; g.fillRect(x + s * .08, y + s * .06, s * .84, s * .08); g.fillStyle = lo; g.beginPath(); for (const [a, b] of [[.2, .28], [.8, .28], [.2, .8], [.8, .8]]) { g.moveTo(x + a * s + s * .07, y + b * s); g.arc(x + a * s, y + b * s, s * .07, 0, 7) } g.fill(); break;
    default: g.fillRect(x, y, s, s);
  }
}
function paintX(g, t, x, y, s) { g.strokeStyle = t.x; g.lineWidth = Math.max(1, s * (t.id === 'brutal' ? .13 : .06)); g.lineCap = 'round'; const p = s * .2; g.beginPath(); g.moveTo(x + p, y + p); g.lineTo(x + s - p, y + s - p); g.moveTo(x + s - p, y + p); g.lineTo(x + p, y + s - p); g.stroke() }

// ---- ホーム画面のアイコンの図柄（1=塗り 2=差し色） ----
const ICON_MOTIFS = {
  heart: { name: 'ハート', g: ['0110110', '1111111', '1111111', '1111111', '0111110', '0011100', '0001000'] },
  star: { name: '星', g: ['0001000', '0001000', '1111111', '0111110', '0111110', '0110110', '1100011'] },
  cat: { name: 'ネコ', g: ['1000001', '1100011', '1111111', '1211121', '1111111', '1112111', '0111110'] },
  ribbon: { name: 'リボン', g: ['1100011', '1110111', '1112111', '0122210', '1112111', '1110111', '1100011'] },
  flower: { name: '花', g: ['0110110', '1111111', '1122211', '0122210', '1122211', '1111111', '0110110'] },
  mush: { name: 'キノコ', g: ['0011100', '0121110', '1111121', '1211111', '0022200', '0022200', '0022200'] },
  invader: { name: 'モンスター', g: ['0100010', '0011100', '0111110', '1121211', '1111111', '1011101', '0100010'] },
  cross: { name: '塗りと×' },
};
function paintIcon(g, t, m, s, bg) { // bg: 背景の柄（読み込み済みの画像の配列）
  const gr = g.createLinearGradient(0, 0, 0, s); gr.addColorStop(0, t.bg); gr.addColorStop(1, rgb(mix(hex(t.bg), t.dk ? [0, 0, 0] : hex(t.f1), t.dk ? .3 : .22))); g.fillStyle = gr; g.fillRect(0, 0, s, s); if (bg) g.drawImage(bg, 0, 0, s, s);
  const c = s * .1, o = s * .15;
  if (m === 'cross') { const C = s * .22, O = s * .17; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { const X = O + x * C, Y = O + y * C; g.fillStyle = t.cell; g.fillRect(X, Y, C, C); if ((x + y) % 2) paintCell(g, t, X, Y, C, hex(t.lv[y + (x > 1 ? 1 : 0)])); else paintX(g, t, X, Y, C) } g.strokeStyle = t.bold; g.lineWidth = s * .008; g.beginPath(); for (let i = 0; i < 4; i++) { g.moveTo(O + i * C, O); g.lineTo(O + i * C, O + 3 * C); g.moveTo(O, O + i * C); g.lineTo(O + 3 * C, O + i * C) } g.stroke(); return }
  g.fillStyle = t.cell; g.fillRect(o - s * .02, o - s * .02, c * 7 + s * .04, c * 7 + s * .04); g.strokeStyle = t.grid; g.lineWidth = s * .003; g.beginPath(); for (let i = 0; i <= 7; i++) { g.moveTo(o + i * c, o); g.lineTo(o + i * c, o + 7 * c); g.moveTo(o, o + i * c); g.lineTo(o + 7 * c, o + i * c) } g.stroke();
  let ac = hex(t.lv.map(h => [h, Math.min(Math.hypot(...hex(h).map((v, i) => v - hex(t.f1)[i])), Math.hypot(...hex(h).map((v, i) => v - hex(t.f2)[i])), Math.hypot(...hex(h).map((v, i) => v - hex(t.cell)[i])))]).sort((a, b) => b[1] - a[1])[0][0]);
  ICON_MOTIFS[m].g.forEach((r, y) => [...r].forEach((v, x) => { if (v !== '0') paintCell(g, t, o + x * c, o + y * c, c, v === '2' ? ac : mix(hex(t.f1), hex(t.f2), y / 6)) }));
}
