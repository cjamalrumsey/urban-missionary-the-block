# Urban Missionary: The Block

A 3D life-simulation game about being an urban missionary. It runs in a web browser on a computer or phone. It needs the internet, because the 3D engine and fonts load from the web.

## Play it
https://theblock.carljamal.com

## Run a copy on a computer
Browsers won't run it by double-clicking index.html. Open a terminal in this folder and run:

    python3 -m http.server 8140

Then open http://localhost:8140

## What to edit
- js/story.js: chapters, side quests, conversations and quizzes
- js/moves.js: the Take It Outside missions
- js/data.js: neighbors, traits, items and links
- style.css: colors and layout

Saves stay in the player's own browser. Nothing is sent anywhere.
