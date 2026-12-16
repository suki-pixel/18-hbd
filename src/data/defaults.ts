import type { FilmFrame, GiftItem, MemoryLocation, SongConfig, TarotCardData, UniverseConfig } from '../types';

export const USER_ASSETS = {
  tarotSheet: '/assets/aistudio/__________unerquicklich_5c00a201.png',
  propsSheet: '/assets/aistudio/___________570b39c2.png',
} as const;

export const ASSET_IMAGES = {
  planetHero: '/src/assets/images/planet_mouse_hero_1797265055372.jpg',
  childhoodMouse: '/src/assets/images/childhood_memory_mouse_1797265056482.jpg',
} as const;

export interface SpriteRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const PROP_CROPS: Record<'envelope' | 'tarotBack' | 'gachaMachine', SpriteRect> = {
  envelope: { x: 48, y: 44, w: 628, h: 758 },
  tarotBack: { x: 716, y: 105, w: 412, h: 710 },
  gachaMachine: { x: 1162, y: 36, w: 610, h: 810 },
};

export const TAROT_CARD_CROPS: Record<string, SpriteRect> = {
  'tarot-wheel': { x: 158, y: 12, w: 352, h: 484 },
  'tarot-sun': { x: 604, y: 12, w: 342, h: 484 },
  'tarot-pentacles-10': { x: 1024, y: 12, w: 356, h: 484 },
  'tarot-cups-9': { x: 158, y: 520, w: 352, h: 486 },
  'tarot-star': { x: 604, y: 520, w: 342, h: 486 },
  'tarot-world': { x: 1024, y: 520, w: 356, h: 486 },
};

export const DEFAULT_SONGS: SongConfig[] = [
  {
    id: 'song-1',
    title: 'Love the Memory',
    subtitle: 'YouTube 原聲曲目 · 溫柔收藏每一段記憶',
    tempoBpm: 84,
    youtubeId: '2f4l-cvE9pQ',
    youtubeUrl: 'https://youtu.be/2f4l-cvE9pQ?si=duefGkH_Pg0DZMBQ',
  },
  {
    id: 'song-2',
    title: 'TOP 的第一首抒情歌',
    subtitle: 'YouTube 原聲曲目 · 十八歲的序曲輕響',
    tempoBpm: 76,
    youtubeId: 'wb-B681nqNM',
    youtubeUrl: 'https://youtu.be/wb-B681nqNM?si=OGOKIkrCgaiLI781',
  },
  {
    id: 'song-3',
    title: '幾分之幾',
    subtitle: 'YouTube 原聲曲目 · 你是我生命裡最溫柔的幾分之幾',
    tempoBpm: 72,
    youtubeId: 'HQ_mU73VhEQ',
    youtubeUrl: 'https://youtu.be/HQ_mU73VhEQ?si=ddGyf1WNwU3PpUUN',
  },
];

export const DEFAULT_MEMORY_LOCATIONS: MemoryLocation[] = [
  {
    id: 'loc-hongkong',
    order: 1,
    name: '香港',
    englishName: 'Hong Kong',
    coordinates: [114.1694, 22.3193],
    dateLabel: 'Memory 01 · Hong Kong',
    memoryText: '維多利亞港的晚風與亮起的霓虹燈光，見證了我們許多閃閃發光又自由自在的日常時刻。',
  },
  {
    id: 'loc-shenzhen',
    order: 2,
    name: '深圳',
    englishName: 'Shenzhen, China',
    coordinates: [114.0579, 22.5431],
    dateLabel: 'Memory 02 · Shenzhen',
    memoryText: '一起逛過的街區、晚霞與數不清的美食小店，把平凡的週末都變成了值得回味的快樂碎片。',
  },
  {
    id: 'loc-guizhou',
    order: 3,
    name: '中國貴州',
    englishName: 'Guizhou, China',
    coordinates: [106.6302, 26.647],
    dateLabel: 'Memory 03 · Guizhou',
    memoryText: '在貴州的山嵐與星夜裡看雲海流動，原來最治癒的風景，是有人一起在遠方抬頭看同一片天空。',
  },
  {
    id: 'loc-zhuhai',
    order: 4,
    name: '珠海',
    englishName: 'Zhuhai, China',
    coordinates: [113.5767, 22.271],
    dateLabel: 'Memory 04 · Zhuhai',
    memoryText: '沿著珠海的海邊慢慢吹風散步，情侶路上的溫柔落日，讓人想把時間停在那一秒。',
  },
  {
    id: 'loc-yingde',
    order: 5,
    name: '廣東英德',
    englishName: 'Yingde, Guangdong',
    coordinates: [113.4153, 24.1862],
    dateLabel: 'Memory 05 · Yingde',
    memoryText: '在英德的青山茶園與微涼空氣裡放慢腳步，收集了大自然送給我們的一整片清甜與寧靜。',
  },
  {
    id: 'loc-seoul',
    order: 6,
    name: '韓國首爾',
    englishName: 'Seoul, South Korea',
    coordinates: [126.978, 37.5665],
    dateLabel: 'Memory 06 · Seoul',
    memoryText: '在首爾的風和街景裡，把並肩走過的街道、咖啡香氣和笑聲，偷偷存進十八歲之前的童話相冊。',
  },
  {
    id: 'loc-busan',
    order: 7,
    name: '韓國釜山',
    englishName: 'Busan, South Korea',
    coordinates: [129.0756, 35.1796],
    dateLabel: 'Memory 07 · Busan',
    memoryText: '看著釜山淡藍色的海岸線和彩色小屋，連海浪拍打的節奏都像在提前慶祝這場成長旅行。',
  },
];

export const DEFAULT_GIFTS: GiftItem[] = [
  {
    id: 'gift-01',
    indexNumber: '01',
    name: 'DIMOO 小猫静悄悄',
    blessing: '願你的十八歲像這隻靜悄悄的小貓一樣，永遠保有軟綿綿的好奇心，遇見所有溫柔的小確幸。',
    capsuleColor: 'blue',
  },
  {
    id: 'gift-02',
    indexNumber: '02',
    name: 'instax pal',
    blessing: '把十八歲往後的每一張笑臉、晚霞和閃閃發光的瞬間，都裝進這個小相機裡好好珍藏吧。',
    capsuleColor: 'pink',
  },
  {
    id: 'gift-03',
    indexNumber: '03',
    name: '鲨鱼夹',
    blessing: '隨手一挽就是好看的日常，願你在忙碌和放鬆的每一天裡，都自在又亮眼。',
    capsuleColor: 'cream',
  },
  {
    id: 'gift-04',
    indexNumber: '04',
    name: '做自己的大女主',
    blessing: '十八歲的第一條法則：永遠站在自己的故事中心，勇敢、清醒、光芒萬丈地做自己的大女主！',
    capsuleColor: 'pink',
  },
  {
    id: 'gift-05',
    indexNumber: '05',
    name: '拼裝',
    blessing: '一塊一塊慢慢拼出屬於自己的小世界，祝你總有耐心與好運，把夢想親手搭建成真。',
    capsuleColor: 'blue',
  },
  {
    id: 'gift-06',
    indexNumber: '06',
    name: '演唱会应急包',
    blessing: '去見所有想見的人、聽所有心動的現場吧！小老鼠已經幫你把熱愛和安心都打包好啦。',
    capsuleColor: 'cream',
  },
  {
    id: 'gift-07',
    indexNumber: '07',
    name: 'tangle',
    blessing: '偶爾心煩或發呆的時候就轉一轉它，願所有小煩惱都能輕鬆解開，心情永遠順滑舒展。',
    capsuleColor: 'blue',
  },
  {
    id: 'gift-08',
    indexNumber: '08',
    name: '慵懒周末',
    blessing: '陽光、微風和乾淨舒服的香氣送給你，別忘了在努力長大的同時，也給自己留出慵懶週末的權利。',
    capsuleColor: 'pink',
  },
  {
    id: 'gift-09',
    indexNumber: '09',
    name: '状元帽',
    blessing: '壓軸好運加冕！祝十八歲的你逢考必過、金榜題名，奔赴心中最閃亮的那片星海！',
    capsuleColor: 'cream',
  },
];

export const DEFAULT_FILM_FRAMES: FilmFrame[] = [
  {
    id: 'film-01',
    indexNumber: '01',
    caption: '那天雨下得好大，傘只夠遮住一半，笑聲卻傳得很遠很遠。',
  },
  {
    id: 'film-02',
    indexNumber: '02',
    caption: '音樂放著最喜歡的歌，我們把普通的午後也過成了閃閃發光的派對。',
  },
  {
    id: 'film-03',
    indexNumber: '03',
    caption: '草莓留了最後一顆給妳，其實一路上每件小事都悄悄記在心裡。',
  },
  {
    id: 'film-04',
    indexNumber: '04',
    caption: '一起走過的城市街道與晚風，把青春的底片填得滿滿當當。',
  },
  {
    id: 'film-05',
    indexNumber: '05',
    caption: '鏡頭還沒對焦好就先笑了起來，這樣自然可愛的瞬間最值得收藏。',
  },
  {
    id: 'film-06',
    indexNumber: '06',
    caption: '每一次並肩看風景的時刻，都在告訴我原來快樂可以這麼簡單。',
  },
  {
    id: 'film-07',
    indexNumber: '07',
    caption: '傍晚的橘色餘暉落在肩上，連空氣都變得軟綿綿的。',
  },
  {
    id: 'film-08',
    indexNumber: '08',
    caption: '分享同一份甜點的時候，連聊天也變得特別甜。',
  },
  {
    id: 'film-09',
    indexNumber: '09',
    caption: '偷偷記下妳每一次眼睛發亮的瞬間，那是世界最可愛的模樣。',
  },
  {
    id: 'film-10',
    indexNumber: '10',
    caption: '走累了就找家小店坐下歇息，只要在一起，迷路也是好玩的冒險。',
  },
  {
    id: 'film-11',
    indexNumber: '11',
    caption: '夜晚亮起的燈火與街景，見證了我們無數次說不完的話題。',
  },
  {
    id: 'film-12',
    indexNumber: '12',
    caption: '轉眼就來到十八歲的門前，回頭看這一路竟然藏了這麼多閃光。',
  },
  {
    id: 'film-13',
    indexNumber: '13',
    caption: '那時候只覺得是普通的一天，現在回頭看，原來早已珍藏了這麼久。',
  },
];

export const TAROT_CARDS: TarotCardData[] = [
  {
    id: 'tarot-wheel',
    numeral: 'X',
    name: '命運之輪',
    englishName: 'The Wheel of Fortune',
    meaning: '積極的改變，好運正在向你靠近。',
    blessing: '十八歲的指針正輕輕轉向最明亮的象限。所有等待的好消息與意想不到的驚喜，都在順時針朝你奔來。',
    motif: 'wheel',
  },
  {
    id: 'tarot-sun',
    numeral: 'XIX',
    name: '太陽',
    englishName: 'The Sun',
    meaning: '成功、喜悅、清晰和活力。',
    blessing: '願你的前方永遠晴朗明亮，每一個清晨都帶著溫暖與元氣，照亮你想去的所有遠方。',
    motif: 'sun',
  },
  {
    id: 'tarot-pentacles-10',
    numeral: 'X',
    name: '星幣10',
    englishName: 'Ten of Pentacles',
    meaning: '情感關係的圓滿、家庭和睦與歸屬感。',
    blessing: '無論走得多遠，身後總有家人與摯友為你亮著一盞燈。你被深深愛著，也永遠擁有安心的港灣。',
    motif: 'pentacles',
  },
  {
    id: 'tarot-cups-9',
    numeral: 'IX',
    name: '聖杯九',
    englishName: 'Nine of Cups',
    meaning: '情感滿足、全方位喜悅與心願達成。',
    blessing: '這是屬於「許願成真」的一張牌。願你心裡悄悄藏著的每一個願望，都能在十八歲一一開花。',
    motif: 'cups',
  },
  {
    id: 'tarot-star',
    numeral: 'XVII',
    name: '星星',
    englishName: 'The Star',
    meaning: '希望、靈感、平靜與夢想實現。',
    blessing: '像小老鼠捧著星光一樣，願你永遠擁有溫柔而堅定的光亮，在漫長歲月裡保持熱愛與平靜。',
    motif: 'star',
  },
  {
    id: 'tarot-world',
    numeral: 'XXI',
    name: '世界',
    englishName: 'The World',
    meaning: '圓滿、完成、成就感及迎接新旅程。',
    blessing: '過去十八年的序章圓滿落幕，更遼闊、更自由的新世界大門正在此刻為你展開，祝你盡興探索！',
    motif: 'world',
  },
];

export const DEFAULT_UNIVERSE_CONFIG: UniverseConfig = {
  songs: DEFAULT_SONGS,
  memoryLocations: DEFAULT_MEMORY_LOCATIONS,
  gifts: DEFAULT_GIFTS,
  filmFrames: DEFAULT_FILM_FRAMES,
  childhoodPhoto: {
    caption: '原來你也曾經是這麼小的小朋友，希望十八歲的你，依然可以一直快樂。',
    yearLabel: 'Childhood Keepsake',
  },
  letter: {
    recipientName: '親愛的壽星',
    salutation: '寫在妳十八歲這一天：',
    body:
      '生日快樂！歡迎來到我為妳準備的十八歲小星球。\n\n' +
      '從小時候那張軟軟糯糯的照片，到一起走過香港、深圳、貴州、珠海、英德、首爾和釜山的那些日子，每一段成長都像夜空裡的星星一樣珍貴。這顆星球裡的小老鼠幫妳把九份心意裝進了扭蛋機，把最美好的祝願寫進了塔羅牌，也陪妳吹熄月亮蛋糕上的燭光、拍下今天的拍立得、拉開記憶膠卷。\n\n' +
      '十八歲不是要立刻變成大人，而是擁有更多勇氣去愛自己、去遇見喜歡的人與風景、去把普通日子過成發光的童話。\n\n' +
      '祝妳永遠自由、快樂、被愛包圍，在自己的小宇宙裡閃閃發光。',
    signature: '永遠為妳加油的人',
    dateLabel: '18th Birthday · Starlight Edition',
  },
};
