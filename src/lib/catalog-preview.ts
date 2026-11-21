import { Sword, WandSparkles, Heart, Coffee, Search, Telescope, Drama, Smile, Ghost } from "lucide-react";

/* Fictional titles until reader and publishing backends are connected. */
export type Book = { title: string; jp: string; tags: string[]; type: "Manga" | "Light Novel"; rating: string; change: string; art: string; chapter: string; progress: number };
export const books: Book[] = [
  {title:"Nightbound Contract",jp:"夜奏のレイヴン",tags:["Action","Supernatural"],type:"Manga",rating:"4.9",change:"32%",art:"night",chapter:"Ch. 56 — Oath",progress:88},
  {title:"Echoes of the Last Library",jp:"最後の図書館の残響",tags:["Fantasy","Adventure"],type:"Light Novel",rating:"4.8",change:"28%",art:"echo",chapter:"Vol. 2 Ch. 7 — The Sealed Room",progress:45},
  {title:"After School, Still You",jp:"放課後、また君と",tags:["Romance","School"],type:"Manga",rating:"4.9",change:"21%",art:"school",chapter:"Ch. 24 — The Festival Night",progress:72},
  {title:"Re:World Craftsman",jp:"リ・ワールドの職人",tags:["Isekai","Slice of Life"],type:"Light Novel",rating:"4.7",change:"19%",art:"craft",chapter:"Ch. 41 — The City of Artisans",progress:60},
  {title:"The Daughter of the Crimson Clan",jp:"紅蓮の娘",tags:["Historical","Drama"],type:"Manga",rating:"4.8",change:"16%",art:"crimson",chapter:"Ch. 67 — A Choice in the Rain",progress:65},
  {title:"The Sakura Archive",jp:"桜のアーカイブ",tags:["Romance","Fantasy"],type:"Manga",rating:"4.9",change:"24%",art:"sakura",chapter:"Ch. 42 — The Promise at the Old Library",progress:72},
  {title:"Crimson Vow",jp:"紅の誓い",tags:["Action","Drama"],type:"Manga",rating:"4.8",change:"23%",art:"vow",chapter:"Ch. 18 — What I Left Behind",progress:45},
  {title:"Blue Summer Letters",jp:"青い夏の手紙",tags:["Slice of Life","Romance"],type:"Manga",rating:"4.8",change:"20%",art:"summer",chapter:"Ch. 27 — A Letter for You",progress:88},
  {title:"Moonlit Contract",jp:"月の契約",tags:["Fantasy","Mystery"],type:"Manga",rating:"4.7",change:"18%",art:"moonlit",chapter:"Ch. 67 — Under the Same Moon",progress:36},
  {title:"Rising Striker",jp:"ライジング・ストライカー",tags:["Sports","Action"],type:"Manga",rating:"4.7",change:"16%",art:"striker",chapter:"Ch. 92 — Final Whistle",progress:34},
  {title:"Quiet Snowfall",jp:"静かな降雪",tags:["Drama","Romance"],type:"Manga",rating:"4.6",change:"14%",art:"snow",chapter:"Ch. 12 — First Snow",progress:17},
];
export const darkSelection = books.slice(0,5);
export const lightSelection = books.slice(5,11);
export const genres = [
  {name:"Action",jp:"アクション",Icon:Sword}, {name:"Fantasy",jp:"ファンタジー",Icon:WandSparkles},
  {name:"Romance",jp:"恋愛",Icon:Heart}, {name:"Slice of Life",jp:"日常",Icon:Coffee},
  {name:"Mystery",jp:"ミステリー",Icon:Search}, {name:"Sci-Fi",jp:"SF",Icon:Telescope},
  {name:"Drama",jp:"ドラマ",Icon:Drama}, {name:"Comedy",jp:"コメディ",Icon:Smile},
  {name:"Isekai",jp:"異世界",Icon:Ghost}
];
