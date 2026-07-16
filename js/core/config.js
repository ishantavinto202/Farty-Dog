/* Level selection — runs after themes.js */
let LEVEL = new URLSearchParams(location.search).get("level") || "suburb";
if (!THEMES[LEVEL]) LEVEL = "suburb";
let THEME; // set by applyLevel below — unsent assets inherit from graveyard
