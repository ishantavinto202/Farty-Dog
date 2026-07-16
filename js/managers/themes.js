/* ============================================================
   ===  RESKIN HERE — everything visual lives in THEME  =======
   Swap colors, or drop in your own art via image URLs.
   ballImage: square PNG w/ transparent background (min 128px)
   ============================================================ */
/* ============================================================
   ===  LEVELS — each entry is a full reskin  =================
   The app selects a level via URL: index.html?level=graveyard
   Add a new level = add a new entry. Game code never changes.
   ============================================================ */
const THEMES = {
graveyard: {
  ballImage: "assets/images/graveyard/ball.webp",
  cheeseBallImage: "assets/images/graveyard/cheese-ball.webp",
  bgTop:     "#12061f",
  bgBottom:  "#2c0f4e",
  bgSkyImage: "assets/images/graveyard/bg-sky.webp",
  bgMidImage: "assets/images/graveyard/bg-mid.webp",
  bgForeImage: "assets/images/graveyard/bg-fore.webp",
  skyline:   "rgba(255,255,255,.05)",
  stars:     "rgba(255,255,255,.35)",
  rim:       "#ff5c2b",
  rimLight:  "#ffa06b",
  rimDark:   "#a83a12",
  rimGlow:   "rgba(255,92,43,.45)",
  ballFill:  "#ff8a3d",
  ballSeam:  "#4a1f08",
  scoreText: "#ffffff",
  popupSwish:"#ffd166",
  popupNice: "#9be7ff",
  fartCore:  "rgba(182,242,122,.85)",
  fartEdge:  "rgba(104,200,60,0)",
  treatBase: "#e8d5ae",
  treatLight:"#fdf3dc",
  treatDark: "#b8934f",
  cheeseImage: "assets/images/graveyard/cheese.webp",
  pupImage: "assets/images/graveyard/pup.webp",
  hoopImage: "assets/images/graveyard/hoop.webp",
  hoopRatio: 1.271,
  midFrac: 0.74, foreFrac: 0.20,
},
suburb: {
  bgSkyImage: "assets/images/suburb/bg-sky.webp",
  bgMidImage: "assets/images/suburb/bg-mid.webp",
  bgForeImage: "assets/images/suburb/bg-fore.webp",
  bgTop: "#57aef0", bgBottom: "#8fd0fa",
  midFrac: 0.42, foreFrac: 0.22,
}
};
