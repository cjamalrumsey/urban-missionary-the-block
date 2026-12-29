# Light Up The Block

An Urban Missionary Immersive Simulation Game. Powered by Urban Missionary University (UMU).

A 3D life-simulation game about being an urban missionary. It runs in a web browser on a computer or phone. It needs the internet, because the 3D engine and fonts load from the web.

## Play it
https://umugame.carljamal.com

## Controls
- The yellow card is your next step. The yellow arrow points to it when it is off screen. Tap a low need to take care of it.
- Phone or tablet: drag the thumb stick to walk, tap the button that pops up to talk or use something, drag the screen to look around, pinch to zoom.
- Computer: W A S D or arrow keys to walk, Enter for the pop-up button, Q and E to turn, or click where you want to go. U turns sound on and off.

- Space pauses, M opens the map, P takes a picture, Esc opens Settings.

## What's in it
- Character creator: 12 people, height, build, voice, shirt, pants, shoes, prints, hats, glasses, chains and bags. Some gear opens as you play.
- A short tour of the screen for new players. Play it again from Settings, How to play.
- 29 short story scenes after chapters, checkpoints and friendships. Watch them again from My life.
- Levels, 31 badges, 20 hidden lights, a shooting game at the hoop and a beat game at The Booth, and photo mode.
- Settings: separate volumes for music, street, voices and effects, a radio with four stations, needs speed, text size, left-handed controls and more.
- Up to five saved games on the shelf, plus saving a game to a file to move it to another device.

## Run a copy on a computer
Browsers won't run it by double-clicking index.html. Open a terminal in this folder and run:

    python3 -m http.server 8140

Then open http://localhost:8140

## What to edit
- js/story.js: chapters, side quests, conversations and quizzes
- js/life.js: weather, daily wishes, street moments, phone calls, weekly gatherings and home items
- js/scenes.js: the story scenes. Each one is a list of who stands where and what they say
- js/tour.js: the words of the walk-through
- js/rewards.js: levels, badges and hidden lights
- js/wear.js: clothes and gear
- js/audio.js: the radio stations, voices and sound effects
- js/moves.js: the Take It Outside missions
- js/data.js: neighbors, traits, items and links
- index.html: the opening screen, the summary, and the "How it works / Why we made it" sheet (assets/how-*.webp are real screens from the game; assets/umu-crest.webp is the UMU shield; assets/open-*.webp is a picture of the live opening shot, drawn by the game)
- style.css: colors and layout

If you ever replace a file in assets/, raise the number in `block-big-1` at the top of sw.js, so returning players get the new one.

Saves stay in the player's own browser. Nothing is sent anywhere.
