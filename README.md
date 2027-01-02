# Light Up The Block

An Urban Missionary Immersive Simulation Game. Powered by Urban Missionary University (UMU).

A 3D life-simulation game about being an urban missionary. It runs in a web browser on a computer or phone. It needs the internet, because the 3D engine and fonts load from the web.

## Play it
https://game.urbanmissionaryuniversity.com

## Controls
- The card at the top left is your next step. The yellow arrow points to it when it is off screen. The round map shows the streets, and the ring around it is your eight needs.
- The phone (bottom right) holds every menu and the time controls.
- Phone or tablet: drag the thumb stick to walk, tap Run to go faster, tap the button that pops up to talk or use something, drag the screen to look around, pinch to zoom.
- Computer: W A S D or arrow keys to walk, Shift to run, drag to look around, scroll to zoom out, Enter for the pop-up button, Tab for the phone, or click where you want to go. U turns sound on and off.

- Space pauses, M opens the map, P takes a picture, Esc opens Settings.

## What's in it
- Character creator: 24 faces with 9 sliders, any skin color, 18 hairstyles, beards, tattoos (arms, hands, neck), 47 tops, 31 bottoms and 18 shoes. Clothes change fit (as made to oversize or stacked), length, fabric (denim, acid wash, camo, plaid, leather, nylon, mesh and more), color, pockets, waist and belt, with original UMU artwork on the chest, back and legs. Hats, head wraps, chains, earrings, watches, bags, ready-made outfits and saved outfits. They always have an undershirt on while you shape the body.
- Your ride: drive the neighborhood, or give a neighbor a lift. It always stops for people.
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
- js/wear.js: hats, glasses, jewelry and bags; js/fit.js: how clothes fit and fold; js/art.js: the prints and tattoos, all drawn for this game; js/cast.js: what the neighbors wear
- js/body.js and js/maker.js: faces, hair, clothes, and the creator's pages
- js/city.js: street details, signs, billboards, wall paint, birds
- js/film.js: the finish on the picture (shade, glow, color)
- js/hud.js: the round map. js/ride.js: the car
- js/audio.js: the radio stations, voices and sound effects
- js/moves.js: the Take It Outside missions
- js/data.js: neighbors, traits, items and links
- index.html: the opening screen, the summary, and the "How it works / Why we made it" sheet (assets/how-*.webp are real screens from the game; assets/umu-crest.webp is the UMU shield; assets/open-*.webp is a picture of the live opening shot, drawn by the game)
- style.css: colors and layout

If you ever replace a file in assets/, raise the number in `block-big-1` at the top of sw.js, so returning players get the new one.

Saves stay in the player's own browser. Nothing is sent anywhere.
