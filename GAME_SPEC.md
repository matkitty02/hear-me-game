# Hear Me: Delivery Route: build spec for Claude Code

Course: IKS2053 K-Culture Through Films, final project (Option 1, thematic mapping, as an interactive game).
Film: *Hear Me: Our Summer* (청설, 2024, dir. Cho Sun-ho). Remake of the Taiwanese film *Hear Me* (2009).

## How to use this file

Put this file in an empty folder, open Claude Code there and say:
"Read GAME_SPEC.md and build the game milestone by milestone. Stop after each milestone so I can check it."

---

## 1. What the game is

A short narrative game (about 15 to 20 minutes). The player is **Yong-jun**, who delivers lunchboxes by scooter. Every stop is a real filming location of the film. At each stop:

1. A detailed sketch of the place, in its summer version as seen in the film.
2. A long dialogue scene that explains the film's story and characters, so that someone who hasn't seen the film understands it.
3. Choices that change how Yeo-reum and Ga-eul feel about Yong-jun. They remember what you did.
4. A reveal: the sketch dissolves into Matina's own photo of the place, taken in December 2026.

After the last stop, one of **three endings** plays, depending on the player's choices. One of them is the **canon ending**, which follows the film.

Course requirements the game must meet:
- At least 5 photos taken by Matina on site, shown in the game and the gallery.
- A clear link between each place and the film: which scene was shot there, and what it means in the story.

## 2. Tech stack

- **Vite + TypeScript**, no heavy framework. A simple state machine is enough for a visual-novel structure.
- **Leaflet** for the map, using OpenStreetMap tiles. Keep the attribution visible.
- **Content in JSON** (`/content`), so dialogue can be edited without touching code.
- **Save progress in localStorage**, wrapped in try/catch.
- **Deploy to GitHub Pages**, the same way as the course sample, and generate a QR code for the presentation.
- **No backend at runtime.** OpenAI is only called by a local script at build time (see 4).

```
/content/locations.json     places, addresses, coordinates, film notes, fieldwork notes
/content/dialogue/*.json     one file per location + endings.json
/content/characters.json     character cards ("Who's who")
/public/photos/              Matina's own photos (never AI-generated)
/public/sketches/            generated sketches (committed to the repo)
/public/sprites/             generated character sprites (transparent PNG)
/scripts/generate-art.mjs    calls the OpenAI Images API
/src/                        game code
.env                         OPENAI_API_KEY (in .gitignore, never committed)
```

## 3. Screens

1. **Title.** Shows the title, a one-line premise, Start, Gallery and "Who's who".
2. **Who's who.** Character cards with a sketch, name, one-paragraph description and role in the film. This is for people who haven't seen the film.
3. **Map.** A realistic Leaflet map of Seoul with real coordinates. Apply a CSS filter to the tiles so they match the sketchbook look (for example grayscale plus a slight sepia and contrast). The scooter marker animates along a polyline between stops. Locked stops are greyed out. Group pins by district: Mapo-gu, Seongbuk-gu, Dobong-gu, Songpa-gu. `map-only` pins open a small card with the film note.
4. **Scene.** The sketch background with character sprites layered on top. Below it, a dialogue box with the speaker, a mode tag (spoken / signed (KSL) / written / narration / no sound), the text, and the choices.
5. **Reveal.** The sketch fades into Matina's photo. Add a "then / now" drag slider so the player can compare the two. Show a short fieldwork note: what the place is like now.
6. **Ending.** One of the three endings, then the "Who heard what" epilogue card (see 7).
7. **Gallery.** All the photos, each with its sketch, place name, address and the film scene it belongs to. A **Reset** button sits at the bottom. It opens an in-page confirmation dialog (no browser `confirm()`), then clears the save and goes back to the title.
8. **Credits and sources.** Film credits, the location source (haechi-travel-eng.tistory.com/59), "Photos: Matina Asgari", "Sketches generated from my photos with the OpenAI Images API", map attribution.

Sound: skip for now. Leave a `sound` field in `locations.json` and a small visual sound indicator in the scene: street, quiet, muffled, silence. It goes flat whenever Ga-eul is the focus.

## 4. Art pipeline (OpenAI, build time only)

`scripts/generate-art.mjs`:
- Reads `OPENAI_API_KEY` from `.env`. **Never** put the key in front-end code or commit it.
- Check the current OpenAI Images API docs for the right model name and parameters before writing the script (gpt-image-1 at the time of writing).
- **Backgrounds:** use the image **edit** endpoint with Matina's own photo of each place as input, so the sketch matches the real spot. Prompt template:
  > Turn this photo into a detailed pencil-and-ink urban sketch on white paper. Loose graphite lines, cross-hatching in the shadows, light watercolour washes in pale scooter blue, brick red, leaf green and convenience-store yellow. Bright summer afternoon light, full green leaves, even if the photo is in winter. No people, no readable text, no brand logos. 16:9.
- **Sprites:** generate each character once, full body, on a transparent background, in the same style. Generate 2 or 3 poses per character (standing, sitting, signing). Use the descriptions in `characters.json`. Describe clothes and hair only, and include: "an original illustrated character, not a likeness of any real person".
- Do **not** feed film stills into the API, and do not use actors' names in prompts.
- Cache the results: skip files that already exist. Print the number of images and the estimated cost before running.

Character art descriptions (clothes and hair only):
- **Yong-jun:** early twenties, short dark hair, navy-and-white striped T-shirt, jeans, white sneakers, sometimes a light helmet; carries a lunchbox bag.
- **Yeo-reum:** early twenties, dark hair in a low ponytail, loose white shirt, denim shorts, canvas shoulder bag.
- **Ga-eul:** late teens to early twenties, athletic build, hair tied back, track jacket, big swim bag over one shoulder.

## 5. Story facts the dialogue must teach

Researched on 6 Dec 2026 from Korean and English sources (see Sources). Each fact has a confidence level:
- **[2+]** = two or more independent sources agree. Safe to use.
- **[1]** = one source. Use it, but check it during the rewatch.
- **[?]** = sources disagree or it's my reading of a film still. Must be confirmed by the rewatch before it goes into dialogue.
Don't invent plot facts beyond this list.

### Characters
- **Lee Yong-jun** (Hong Kyung). Philosophy graduate, job seeker, no clear dream. His mother pushes him into delivering for the family lunchbox shop. Learned sign language when he was younger. [2+]
- **Seo Yeo-reum** (Roh Yoon-seo). Ga-eul's older sister. Works part-time jobs, pays for Ga-eul's training and studies international sign language. Her whole life is built around Ga-eul's goal. [2+]
- **Seo Ga-eul** (Kim Min-ju). Younger sister, deaf, a swimmer who trains every single day. She cheers Yong-jun on and quietly makes time for him and her sister to be alone. She also resents that her sister sacrifices so much for her. [2+]
- **Yong-jun's parents**: mother Mi-jeong (Jeong Hye-young), who owns the shop **Mijeong Dosirak**, and father In-cheol (Hyun Bong-sik). Kind, a bit comic. [1: Namuwiki]
- **Jo Jae-jin** (Jung Yong-joo). Yong-jun's friend. Runs a motorcycle repair shop and is close to Yong-jun's parents. Looks like a slacker but has no prejudice about disability. He falls for Ga-eul at first sight, learns some simple signs and goes to confess. This character was invented for the Korean remake. [1: Namuwiki]
- **The sisters' parents** run a guesthouse (pension) close enough to Seoul for a day trip. [1: Namuwiki] In the Taiwanese original the mother had died and the father was abroad. [1]

### Story, in rough film order (confirm the order during the rewatch)
1. Yong-jun delivers lunchboxes to a swimming pool where deaf athletes train, sees Yeo-reum signing with her sister, and falls for her at first sight. [2+]
2. He approaches her in sign language. They become friends. She refuses free help and always wants to pay him back. [2+]
3. Yeo-reum is so busy she barely eats, so Yong-jun makes lunchboxes for her. [2+]
4. **Rude-parent incident at the pool:** a parent treats the deaf athletes rudely. Yong-jun follows him and tells him, in effect, that hearing people listen while Deaf people see. The director based this on a real incident. [2+]
5. **Bus:** the three sign to each other on a packed bus, in silence. [1: cinematographer interview]
6. **Club:** Yong-jun takes the sisters to a club. A loud room is the perfect place to talk in sign. In the film, the music drops only when the camera is on Ga-eul. The director says this is where Yeo-reum first sees Yong-jun as more than a friend. The club scene is not in the original film. [2+]
7. **Walking home at night:** after Ga-eul goes inside, a car comes up behind them and Yeo-reum pulls Yong-jun to the side. [1]
8. **Texts:** Yeo-reum asks which sound he most wants to hear. He types "your voice", then deletes it before sending. [2+]
9. **Swim meet and a date:** the 25th Seoul City Hall swim meet (set on 21 July 2023), then a date. After this, Yeo-reum's view of him changes completely. [1 + director interview]
10. **Confession refused:** Yong-jun confesses and Yeo-reum turns him down. Talking about a future and dreams is too much for someone who has lived only for her family. [1: Cine Lab]
11. **The fire:** fire breaks out in the sisters' building. Ga-eul inhales smoke and goes to hospital, which damages her lungs as a swimmer. Yeo-reum blames herself for being distracted by Yong-jun, tells him she can't look after both of them, and leaves. [2+]
12. **The sisters' fight at the pool:** after the fire, Ga-eul finally explodes at her sister. It's one of the emotional peaks of the film. [1]
13. **Trying to understand:** Yong-jun blocks his ears and walks the streets to feel Yeo-reum's world (a passer-by warns him about a car behind him). Yeo-reum goes underwater in the pool to feel Ga-eul's. [2+]
14. **Visit to the parents:** Yeo-reum asks her mother in sign whether she was afraid of having a disabled child. [1]
15. **Confession at the pool:** Yong-jun finds Yeo-reum in the pool and tells her how he feels. Sources differ on whether he says it **out loud** (thinking she can't hear) or **in sign**. Her face suggests she understood. It may be both. [?]
16. **Ending at the lunchbox shop:** Yong-jun introduces Yeo-reum to his parents, who have written notes to "talk" with her. She answers **out loud**. Everyone is shocked. She is the only hearing person in a deaf family, and she assumed Yong-jun was deaf because he signed from the very first moment. They end up talking about their dreams, and his parents offer her part-time work at the shop. [2+]

Clues the film plants for the twist (good to use as hidden hints in the game): Yeo-reum always drives the scooter and never Ga-eul; the club music only fades on Ga-eul's close-up; Yeo-reum reacts to the car behind them; she stirs in bed before Ga-eul's door opens. [1: viewer analysis on Muko]

Swim goal: Korean sources say Ga-eul is aiming for the national-team selection trials and the Olympics, not the Deaflympics. [2+] Use "national team / Olympics".

## 6. Choice and memory system

- Two hidden meters: `yeoreum` (trust) and `gaeul` (approval). Both start at 0.
- Every choice has effects, for example `{ "yeoreum": +1, "gaeul": 0, "flags": ["signed_first"] }`.
- **Flags = memory.** Later lines check flags and change their wording. Example: if `shouted_once` is set, Yeo-reum signs a line about "the time you yelled in the alley".
- After each stop, a small "She'll remember that" note appears in the corner (no numbers shown), plus a journal entry in Yong-jun's notebook that the player can open.
- The number of stops will grow, so endings use **shares of the maximum possible score**. Compute the maximum at load time from the content files.
- Ending selection, checked in this order:
  - **A. "Our Summer" (canon):** yeoreum ≥ 60% of max AND gaeul ≥ 40% of max AND NOT `shouted_once`
  - **B. "Written on the Lid":** yeoreum ≥ 30% of max
  - **C. "Out of Season":** everything else
- Add a debug panel (dev builds only) that shows the meters and flags, so all three endings can be tested quickly.

## 7. Endings

**A. Canon ending (follows the film).** Play the film's final act beat by beat, in the same order and at the same places as the film, including the reveal that Yeo-reum can hear. The **beat list must come from Matina's rewatch notes** (scene, place, who is there, what happens). Claude Code must not guess any part of it. Write the dialogue in our own words, close in meaning to the film. Do not transcribe the film's script.
  - TODO (Matina): fill `content/dialogue/endings.json → canon.beats` from the rewatch.

**B. "Written on the Lid".** They don't become a couple yet, but Yeo-reum finds a note on a lunchbox lid and writes back. A warm, open ending.

**C. "Out of Season".** Yeo-reum steps back to focus on Ga-eul. Yong-jun rides home alone, and for the first time he knows what he wants to do next. Bittersweet but not punishing.

**Epilogue card (after every ending): "Who heard what".** In 4 or 5 sentences, explain the film's twist and how the film uses sign language, silence and misunderstanding. End with a line for players who haven't seen the film: what to watch for.

## 8. Locations

### 8.1 Stop types

Not every scene is a delivery, so each location in `locations.json` has a `type`:
- `delivery`: the scooter rides in, there's a lunchbox, 12 to 20 beats, 3 choices.
- `conversation`: Yong-jun arrives on foot, a walk-and-talk scene, 10 to 16 beats, 2 or 3 choices.
- `passing`: a short moment (a glance, a ride past, one exchange), 3 to 6 beats, 1 choice or none.
- `map-only`: a pin on the map with the film note but no playable scene. Use this for places Matina doesn't visit, because no photo means no sketch and no reveal.

Story order = film order. Each location gets a `filmOrder` from Matina's rewatch (timestamp), and the game plays stops in that order, whatever district they're in. The map shows all the pins grouped by district.

### 8.2 All locations, with scene notes

Sources: the location list and its film stills come from Haechi's location blog (haechi-travel.tistory.com/592, Korean original of /59). I looked at the stills posted under each address and wrote down what they show. Plot links come from section 5. Confidence: **[seen]** = I saw it in the still for that address; **[?]** = my best guess, confirm during the rewatch.

**Mapo-gu: Hapjeong, Mangwon, Yeonnam (walkable, one fieldwork day)**

| id | Place | Address | What the stills show | Story link | Suggested type |
|---|---|---|---|---|---|
| alley | Huiujeong-ro alley | 438-6, Hapjeong-dong | Long-lens shot down a brick-walled alley; a girl in a helmet pushes the scooter. [seen] | Everyday life with the sisters; the scooter Yeo-reum always drives (twist clue). [?] | passing |
| bench | Samsung Villa garden | 438-9, Hapjeong-dong | Yong-jun and Yeo-reum on a bench by an ivy wall with drinks; Yong-jun seated, Yeo-reum standing. [seen] | A quiet talk while they get to know each other. [?] | conversation |
| huiu-439 | Huiujeong-ro crosswalk corner (cafe on the corner, cherry-blossom road) | 439-8, Hapjeong-dong | Yong-jun and Yeo-reum face each other on a corner; Yeo-reum crosses the crosswalk toward him. [seen] | Possibly the "mirror" scene: Yeo-reum spots Yong-jun walking, the way he once spotted her. [?] A cafe review also names this corner as a filming spot. | conversation |
| huiu-445 | Huiujeong-ro alley | 445-19, Hapjeong-dong | Tree-lined lane between brick walls, a figure with a scooter far down the lane. [seen] | Riding through the neighbourhood. [?] | passing |
| sulgeurida | Sulgeurida (traditional-liquor bar on the riverside road next to Yanghwa Bridge) | 445-9, Hapjeong-dong | Street outside the bar; a girl in white by a scooter on the corner. [seen] | Scooter stop on the street, not inside the bar. [?] | passing |
| huiu-456 | Huiujeong-ro main road | 456-1, Mangwon-dong | Yong-jun riding the delivery scooter straight toward the camera down a wide road. [seen] | Delivery rides. | passing (ride) |
| hyewon | Bangulnae-ro 1-gil, in front of Hyewon Villa | 463-10, Mangwon-dong | A scooter rider coming down a residential street in daylight. [seen] | Delivery / riding. [?] | passing |
| yejian | Bangulnae-ro 1-gil, in front of Yejian Park View | 463-10, Mangwon-dong | **Night.** The three walking together; then Yong-jun and Yeo-reum walking alone between parked cars. [seen] | The walk home after the club, with the car coming up behind them (story step 7). [?, strong match] | conversation |
| yejian-area | Yejian Park View area (rooftop view) | 512, Mangwon-dong | Night view over the neighbourhood rooftops. [seen] | A night establishing shot. | map-only or a background |
| greenworld | Green World Apartment | 464-11, Mangwon-dong | The building from the street; the sisters putting on helmets by the scooter in the ground-floor parking. [seen] | Likely the sisters' home, so possibly the building of the fire. [?] | conversation |
| yeonnam | Donggyo-ro 41-gil | 239-56, Yeonnam-dong | Yong-jun walking alone with his hands over his ears among school students; a car behind him. [seen] | Story step 13: he blocks his ears to feel Yeo-reum's world, and someone warns him about the car. [strong match] | conversation (solo) |
| club | Pacific Club | 363-5, Seogyo-dong | Neon stairs down; the three drinking at the bar; the dance floor; a phone filming dancers. [seen] | The club scene (story step 6). Not in the user's list yet; probably `map-only` unless you can photograph the entrance. | map-only |

**Seongbuk-gu: Samseon-dong (walkable, near Hansung Univ. Station)**

| id | Place | Address | What the stills show | Story link | Suggested type |
|---|---|---|---|---|---|
| store | Emart24 Seongbuk Huimang Branch | 73-3, Samseon-dong 5-ga | Yeo-reum eating alone at the window counter; the scooter parked outside. [seen] | She is so busy she eats on the go (story step 3). Whether she works there is not confirmed. [?] | conversation |
| samseon-2 | Samseongyo-ro | 2-7, Samseon-dong 5-ga | Yong-jun riding with the orange delivery box down a tree-lined road. [seen] | Delivery ride. | passing (ride) |
| samseon-20 | Samseongyo-ro 20-gil | 1-2, Samseon-dong 5-ga | A street with a crosswalk and a scooter in the distance. [seen] | Riding / delivery. [?] | passing |
| samseon-44 | Samseongyo-ro | 44, Samseon-dong 4-ga | A street with a scooter coming and a pedestrian crossing. [seen] | Riding / delivery. [?] | passing |

**Dobong-gu: Ssangmun-dong (far north)**

| id | Place | Address | What the stills show | Story link | Suggested type |
|---|---|---|---|---|---|
| shop | 꿈이있는교회 (listed as "Dreaming Church"; the Korean name means "a church with a dream") | 350-3, Ssangmun-dong | The street outside with a scooter, then a **restaurant interior** where a middle-aged couple welcomes Yeo-reum. [seen] | Almost certainly **Mijeong Dosirak**, the parents' lunchbox shop, and the ending (story step 16). The shop set must be on or next to this address. Check on site. [?, strong match] | delivery (start) + ending |
| cu | CU Ssangmun Jeil Branch | 294-38, Ssangmun-dong | Only the storefront, with a passer-by. [seen] | Unknown. Possibly near the shop for an errand scene. [?] | map-only |

**Other places in the source list (not in Matina's list yet)**

| Place | Address | What the stills show | Story link |
|---|---|---|---|
| Seobu Sports Center indoor pool | Yangju, Gyeonggi | Yong-jun arriving with lunchboxes; the training pool. | **First meeting** (story step 1). |
| Sahmyook Univ. Sports & Culture Center | Gongneung-dong, Nowon-gu | Yong-jun's delivery scooter outside; Yong-jun crouching by Yeo-reum on a bench outside the building. | An early delivery and talk. |
| Seoul Specialized Sign Language Education Center | 32-11, Chungjeong-ro 3-ga, Seodaemun-gu | Yeo-reum in a sign-language class; a recording session in front of a blue screen. | Her international sign-language study. |
| Yeouinaru Station bus stop | Yeouido-dong, Yeongdeungpo-gu | A green city bus at the stop. | **The bus scene** (story step 5). |
| Munhak Park Tae-hwan Aquatics Center | Incheon | A big competition pool. | **The swim meet** (story step 9). |
| Incheon Dowon municipal pool | Incheon | A training pool by day; Yeo-reum alone at the pool at night. | Training, and likely the **night pool / confession** (story steps 13 and 15). [?] |
| Saetgol-ro 41beon-gil | Dowon-dong, Incheon | The sisters in helmets on the scooter. | Riding together. |
| Dasan Ecological Park riverside rest area | Namyangju, Gyeonggi | Yong-jun and Yeo-reum walking a riverside path. | **The date** (story step 9). Roh Yoon-seo mentioned how pretty the lakeside looked. |
| Urban Works Studio (hospital set) | Goyang, Gyeonggi | Emergency entrance; Ga-eul in a hospital bed. | **After the fire** (story step 11). |
| Mulsori Saesori Pension | Yangpyeong, Gyeonggi | Yeo-reum with her mother at a garden table. | **The parents' pension** (story step 14). |
| High Tension Bike | 38-9, Samjeon-dong, Songpa-gu | A motorcycle repair shop; a scooter rider pulls in. | **Jae-jin's repair shop.** [strong match] |

Fieldwork note: the strongest story stops that are easy to reach are `yeonnam` (ears covered), `yejian` (night walk), `bench`, `store` and `huiu-439`. The first-meeting pool, the club and the ending shop are far away or private, so treat them as `map-only` scenes with an illustrated card, unless Matina visits them.

### 8.3 Scene notes template (Matina fills one per location while rewatching)

Claude Code writes dialogue for a stop **only** after its scene notes exist. Until then it creates the stop with a placeholder scene that says "Scene notes needed".

```json
{
  "id": "huiu-456",
  "filmOrder": "00:34:10",
  "type": "conversation",
  "who": ["Yong-jun", "Yeo-reum"],
  "whatHappens": "2 to 4 sentences, in my own words",
  "mood": "e.g. awkward, funny, tense",
  "howTheyTalk": "signed / spoken / written / mixed",
  "storyPoint": "what a new viewer learns here about the film or the characters",
  "fieldwork": { "visited": "2026-12-xx", "photos": ["huiu-456-1.jpg"], "changedSinceFilming": "" }
}
```

### 8.4 Draft dialogue already written

The section 9 drafts were written before this research. Rewrite them so they follow the story steps in section 5: for example, the store scene should show Yeo-reum too busy to eat, not a convenience-store shift, and the bench and alley scenes come early in the friendship.

The drafts in section 9 belong to `alley`, `bench` and `store`. If the rewatch shows that a story beat in them really happens at a different location, move the beat to that stop rather than inventing a reason for it to happen at the wrong place.

## 9. Draft dialogue (first pass, to be expanded)

Each location needs 12 to 20 beats and 3 choices. Modes: `spoken`, `signed`, `written`, `narration`, `silent`. Lines marked [SCENE] must be matched to what actually happens at that place in the film (Matina's rewatch notes) before the final version.

### Stop 1: The alley (Huiujeong-ro)
- narration: Hapjeong-dong, late afternoon. Yong-jun is finished with college and has no plan. His parents run a lunchbox shop, so he delivers lunchboxes.
- narration: His notebook has one line in it: "Find something you actually want." It's been blank under that line for months.
- narration: Down the alley, a girl in a white shirt is pushing a scooter that won't start. [SCENE]
- Yeo-reum (signed): Sorry, is this alley a dead end? My scooter died and I'm late for my sister.
- narration: She signs fast, as if she does it every day. Yong-jun learned sign language as a kid. He hasn't used it in years.
- **Choice 1:** How do you answer?
  - Say it out loud: "It goes through to the main road!" → yeoreum −1, flag `shouted_once`. She frowns and signs "Sorry?" She didn't catch it.
  - Sign it, slowly: "It goes through. Want me to look at the scooter?" → yeoreum +2, flag `signed_first`. Her hands stop for a second, then she grins.
  - Write it on your phone → yeoreum +1. She reads it, nods, and types a polite thank-you.
- Yeo-reum (signed): My sister is Ga-eul. She swims. Really swims, like national-team swims. I'm the one who carries her bag.
- Yeo-reum (signed): She's deaf. Pools are loud for everyone else. For her, they're just water.
- Yong-jun (signed): And you? Do you swim?
- Yeo-reum (signed): Me? I do schedules. Part-time jobs. Lunch, when I remember.
- **Choice 2:** What do you offer?
  - "I deliver lunchboxes. I'll bring you one tomorrow." → yeoreum +1, flag `promised_lunch`.
  - "You should eat more." → yeoreum −1. She raises an eyebrow: everybody tells her that.
  - Fix the scooter without a word → yeoreum +1, gaeul +1 (Ga-eul hears about it later).
- narration: She rides off. He doesn't have her number. He knows the villa at the end of the alley, though.
- **Choice 3:** Write in your notebook:
  - "Learn more signs." → flag `studying`, yeoreum +1 (pays off at stop 2).
  - "Probably never see her again." → no effect.
  - "Lunchbox, 12:30, the villa." → flag `promised_lunch` (if not already set).

### Stop 2: The bench (Samsung Villa)
- narration: The small garden in front of Samsung Villa: pots, ivy, a bench, a no-smoking sign nobody reads.
- If `promised_lunch`: narration: Yong-jun has two lunchboxes. One of them was never on the order list.
- Yeo-reum (signed): You actually came.
- Ga-eul (silent): Ga-eul walks out with her swim bag and stops. She looks at Yong-jun the way a coach looks at a new swimmer.
- Ga-eul (signed): Who is this?
- **Choice 1:** Answer Ga-eul:
  - Sign: "The lunchbox guy. I wanted to see your sister again." → gaeul +2. She laughs at how direct he is.
  - Turn to Yeo-reum and let her explain → gaeul −1. Ga-eul signs to her sister: "He can't talk to me?"
  - Write "Delivery" on the lid → gaeul 0.
- narration: Ga-eul leaves for training. On the way out, she gives Yong-jun a thumbs up behind her sister's back.
- Yeo-reum (signed): She's going to tease me for weeks.
- Yeo-reum (signed): Since we were kids it's been her races, her goals. I'm good at making her dream work.
- **Choice 2:** What do you ask?
  - "And what do you want?" → yeoreum +2. She looks at him for a long time. Nobody has asked her that in a while.
  - "She must be really fast." → yeoreum +1, gaeul +1.
  - Speak slowly and loudly so she can read your lips → yeoreum −2, flag `shouted_once`.
- If `studying`: narration: He uses a sign he practised last night. He gets one handshape wrong, and she corrects it with her fingers on his.
- Yong-jun (signed): I don't know what I want either. I'm 24 and I deliver rice.
- Yeo-reum (signed): You deliver it well.
- **Choice 3:** Before she leaves:
  - Ask for her number → yeoreum +1, flag `has_number`.
  - Say you'll bring lunch every day this week → yeoreum +1, flag `daily_lunch`.
  - Let her go without asking → no effect.
- Yeo-reum (signed): I have a shift tonight. A convenience store in Samseon-dong. Don't come. [SCENE: VERIFY that she works there in the film; otherwise change the reason she's there.]

### Stop 3: The convenience store (Samseon-dong)
- narration: Samseon-dong, the last light of the day. Yong-jun rode across the city anyway.
- narration: Yeo-reum is eating alone at the window counter. She's eating triangle kimbap, not a lunchbox.
- narration: Behind the glass, nobody can hear anything. Speaking or signing, it makes no difference now.
- **Choice 1:** How do you get her attention?
  - Knock and call her name → yeoreum −1. The glass swallows it.
  - If `has_number`: text her "Look up" → yeoreum +2.
  - Write "Dinner?" on your phone and hold it to the glass → yeoreum +1.
- Yeo-reum (signed): I told you not to come.
- Yeo-reum (signed): Ga-eul has selection trials soon. I can't have anything else in my life right now. Not even something nice. [Matches the film's "she pulls away" turn.]
- **Choice 2:** How do you answer?
  - "Then I'll wait until after the trials." → yeoreum +1, gaeul +1.
  - "That's not fair to you." → yeoreum +1 if `asked_what_she_wants`, otherwise −1.
  - Leave the lunchbox on the counter and go → yeoreum 0, flag `left_lunch`.
- If `shouted_once`: Yeo-reum (signed): You know, the first time we met, you yelled at me. I almost walked away.
- **Choice 3:** One last message, written on the lunchbox lid:
  - "Eat first. Then save the world." → yeoreum +1.
  - "I'm not going anywhere." → yeoreum +1, gaeul +1.
  - Leave it blank → no effect.
- narration: The ending plays.

## 10. Game-design extras (in priority order)

1. **Learn real signs.** At 4 or 5 moments, show a short sign illustration (hello, thank you, eat, wait, love) and let the player "sign" it by choosing the right drawing. Check every sign against the National Institute of Korean Language's KSL dictionary. Don't let AI invent sign shapes.
2. **Then / now slider** on every reveal (see 3.5).
3. **Ga-eul's point of view.** One short interlude played as Ga-eul at the pool: all text, no sound indicator, the screen slightly blue. It's the strongest way to show the film's idea.
4. **Yong-jun's notebook.** A journal that fills up with what the characters remember and what the player chose. It doubles as a recap for the presentation.
5. **Fieldwork card per stop.** What the place is like now, the date of the visit, and one thing that changed since filming. This is the "learn their stories" part of the assignment.
6. **Captions always on.** Text-first design fits the film and is accessible by default.
7. **Mobile first.** Big tap targets and a portrait layout, so classmates can play from the QR code.

## 11. Milestones

1. Scaffold, content loading, title, Who's who, and credits.
2. Scene engine: dialogue, modes, choices, meters, flags, journal, save and load.
3. Leaflet map with real coordinates and scooter animation.
4. Reveal, then/now slider, gallery and Reset.
5. Endings and the epilogue card.
6. Art script (dry run first, then the real run after Matina approves the cost).
7. Polish, mobile check, deploy to GitHub Pages, QR code.

## Sources

Film facts and plot:
- Namuwiki, 청설(한국 영화): characters, Mijeong Dosirak, Jo Jae-jin, swim meet, the sisters' parents, differences from the original. https://namu.wiki/w/청설(한국%20영화)
- Brunch review "청설 - 그냥 로맨스 영화": fire, ears covered, pool, ending. https://brunch.co.kr/@4db66fb277b44f5/31
- Nate View plot summary: ending at the parents' shop. https://view.nate.com/enter/view/326713/
- Chosun Ilbo review (via Daum): pool confession out loud, ending reaction. https://v.daum.net/v/P1Vooo5rFS
- Cine Lab review: confession refused, Yeo-reum's goal. https://cinelab.co.kr/insight_sub_details.html?i_id=5754
- Cine21 interview with cinematographer Kang Min-woo: pool scene after the discrimination incident, bus scene, the rude-parent line. https://cine21.com/news/view/?mag_id=106508
- SR Times interview with director Cho Sun-ho: Mangwon and Yeonnam locations, club scene, the mirror scene. http://www.srtimes.kr/news/articleView.html?idxno=165829
- Muko viewer thread: clues for the twist. https://muko.kr/movietalk/12843968
- brunch @pm0105: the sisters' fight at the pool after the fire. https://brunch.co.kr/@pm0105/32
- IFFR 2025, Korea Times (18 Oct 2024), AsianWiki, NYAFF 2025, Wikipedia: basic premise and cast.

Locations:
- Haechi location list with film stills (Korean original): https://haechi-travel.tistory.com/592 (English: /59, map: /591)
- Diningcode, cafe at 439-8 Hapjeong-dong named as a filming spot. https://www.diningcode.com/profile.php?rid=dlublZbarDHm
- Soollife, Sulgeurida's address and setting. https://soollife.com/?p=5235

Course brief: IKS2053 Final Project guide.
