# One-off authoring helper: writes content/dialogue/*.json from the research notes
# (research/scene-notes.md, scene-notes.draft.json, canon-beats.draft.json).
# After this first run, edit the JSON files directly; this script is kept as a record only.
import json, os

OUT = os.path.join(os.path.dirname(__file__), '..', 'content', 'dialogue')

def N(text, **kw): return {'mode': 'narration', 'text': text, **kw}
def SG(who, text, **kw): return {'speaker': who, 'mode': 'signed', 'text': text, **kw}
def SP(who, text, **kw): return {'speaker': who, 'mode': 'spoken', 'text': text, **kw}
def W(who, text, **kw): return {'speaker': who, 'mode': 'written', 'text': text, **kw}
def SI(who, text, **kw): return {'speaker': who, 'mode': 'silent', 'text': text, **kw}
def O(text, journal, y=0, g=0, flags=None, reply=None, **kw):
    o = {'text': text}
    e = {}
    if y: e['yeoreum'] = y
    if g: e['gaeul'] = g
    if flags: e['flags'] = flags
    if e: o['effects'] = e
    if reply: o['reply'] = reply
    o['journal'] = journal
    o.update(kw)
    return o
def C(prompt, *options, **kw): return {'choice': prompt, 'options': list(options), **kw}

def write(loc, beats, note):
    d = {'location': loc, 'status': 'research', '_note': note, 'beats': beats}
    with open(os.path.join(OUT, f'{loc}.json'), 'w') as f:
        json.dump(d, f, indent=2, ensure_ascii=False)
        f.write('\n')

SRC = 'Written in our own words from research/scene-notes.md (cross-checked recaps, no rewatch). '

# 1. shop: start of the route (the ending also happens here)
write('shop', [
    N("Ssangmun-dong, a summer morning. Mijeong Dosirak, the family lunchbox shop, smells of rice and sesame oil."),
    N("Yong-jun has a philosophy degree, a stack of job applications and no idea what he actually wants to do."),
    SP('Mi-jeong', "Applications can wait until after lunch. The orders can't. Helmet, son."),
    SP('In-cheol', "Don't argue with her. I lost that argument twenty years ago and I'm still delivering."),
    N("His mother owns the shop, so his mother decides. For now he is the delivery guy."),
    N("He has a notebook with one line written in it: \"Find something you actually want.\" Under it, nothing."),
    C("What do you write under it today?",
      O("\"Something. Anything. Soon.\"", "Something. Anything. Soon."),
      O("\"Deliver the lunchboxes first.\"", "Deliver the lunchboxes first. Think later."),
      O("Leave it blank.", "Left the page blank again.")),
    SP('Mi-jeong', "Today's big order is for a swimming pool. A team that trains there. Don't be late."),
    N("A pool full of hungry swimmers. Twenty lunchboxes in the box on the back of his white scooter."),
    N("He doesn't know it yet, but this delivery is where the whole story starts."),
    SP('In-cheol', "And come back with an empty box!"),
    C("Before you go:",
      O("Wave goodbye in sign, the way you learned at university.", "Signed goodbye to Mom and Dad. They laughed.", y=0, flags=['signs_easily'],
        reply=[N("He learned sign language at university, because an older student told him it works anywhere. He still remembers most of it.")]),
      O("Shout \"See you later!\" over the rice cooker.", "Shouted goodbye over the rice cooker."),
      O("Check the order list twice.", "Checked the order list twice. Twenty lunchboxes.")),
], SRC + "Shop is the start stop and the ending place (spec 8.2). Parents' lines are game dialogue, not film lines; their names come from Namuwiki [1]. University sign-language detail [2] (godlife24, syachi27).")

# 2. huiu-456: ride, remembering the pool (first meeting, map-only pool-seobu)
write('huiu-456', [
    N("Huiujeong-ro, the wide road toward the river. Yong-jun rides straight down the middle of the summer."),
    N("He keeps thinking about the pool. Lunchbox bags in both hands, and on the poolside a young woman timing a swimmer and signing to her."),
    N("The swimmer was her sister. The swimmers there are deaf, and the young woman talked to her in fast, easy sign."),
    N("He asked the sister, still in the water, for the young woman's name and number. The sister grinned and signed: ask her yourself."),
    C("What do you think about on the ride?",
      O("Next time, I'll ask her myself.", "Next time, ask her myself.", y=1),
      O("I don't even know her name.", "Don't even know her name."),
      O("The sister was funny. I liked her.", "Her sister was funny.", g=1)),
], SRC + "First meeting at the pool [2+] (pool-seobu, map-only); 'ask her yourself' [2] (godlife24, note.com). Ride stop placement [?].")

# 3. hyewon: the scooter swap
write('hyewon', [
    N("Bangulnae-ro 1-gil, Mangwon-dong. He's riding a mint scooter that isn't his."),
    N("A few days ago he found the young woman from the pool by the road with a scooter that wouldn't start. He signed that he was the delivery guy from the pool."),
    N("Her name is Yeo-reum. They swapped scooters for a day and swapped numbers too. He took hers to his friend Jae-jin's repair shop."),
    SP('jaejin', "Fixed. Who's the girl? You never wash your own scooter."),
    C("Before you give the scooter back:",
      O("Wash it by hand until it shines.", "Washed her scooter by hand.", y=1, flags=['washed_scooter']),
      O("Tell Jae-jin to mind his own business.", "Told Jae-jin to mind his own business. He didn't."),
      O("Ask Jae-jin to come with you to meet the sisters.", "Jae-jin wants to meet the sisters.", g=1)),
], SRC + "Scooter swap, numbers exchanged, repair at Jae-jin's, washing it by hand [2+] (godlife24, syachi27, note.com). That this ride is the swap is our framing for a filler stop [?]. Jae-jin's line is game dialogue.", )

# 4. bench: friendship
write('bench', [
    N("The small garden in front of Samsung Villa in Hapjeong-dong. Ivy on the wall, a bench, two cups of coffee."),
    N("He has just given Yeo-reum her scooter back, clean and running."),
    SG('yeoreum', "It looks better than when I bought it. What do I owe you? The repair, the washing, all of it."),
    N("She doesn't like owing anyone. She works several part-time jobs and pays for her sister's training herself."),
    C("What do you ask for?",
      O("\"Nothing. Just be my friend.\"", "Asked her to be my friend instead of paying.", y=2, flags=['asked_friendship'],
        reply=[SG('yeoreum', "Friend. That's a strange price. ...All right. Deal.")]),
      O("\"Buy me a coffee and we're even.\"", "Let her buy the coffee.", y=1,
        reply=[N("She looks at the coffee in his hand, then at him, and laughs.")]),
      O("\"Forget it, it was nothing.\"", "Told her it was nothing. She didn't like that.", y=-1,
        reply=[SG('yeoreum', "It wasn't nothing. I'll pay you back. I always do.")])),
    SG('yeoreum', "My sister Ga-eul trains every single day. National team trials, then maybe the Olympics. That's the plan."),
    SG('yeoreum', "I do the schedules, the money, the driving. And in between I study international sign language."),
    C("How do you answer?",
      O("Sign: \"And what do you want?\"", "Asked what she wants. Nobody had asked her in a while.", y=2, flags=['asked_what_she_wants'],
        reply=[N("Her hands stop. She looks at him for a long time, as if nobody has asked her that in years.")]),
      O("Sign: \"She's lucky to have you.\"", "Said Ga-eul is lucky to have her.", y=1, g=1),
      O("Say it out loud, slowly and loudly, so she can read your lips.", "Spoke loudly at her, as if volume would help. Wrong move.", y=-2, flags=['shouted_once'],
        reply=[N("She frowns."), SG('yeoreum', "You don't have to do that. Your signing is fine.")])),
    SG('yongjun', "I don't know what I want either. Right now I deliver rice."),
    SG('yeoreum', "You deliver it well."),
    N("She finishes her coffee, checks the time and stands up. Another job starts in twenty minutes."),
], SRC + "Coffee on the bench, shot early [1] (Xportsnews); repaying him and his asking for friendship instead [2+] (godlife24, syachi27, note.com); her jobs, sign study, Ga-eul's goal [2+].")

# 5. alley: everyday, twist clue
write('alley', [
    N("A brick-walled alley off Huiujeong-ro. A mint scooter comes round the corner."),
    N("Yeo-reum drives, Ga-eul sits behind her with the swim bag. It is always Yeo-reum who drives."),
    C("They pass you. You:",
      O("Sign \"See you!\" as they go.", "Signed hello in the alley. Ga-eul waved back.", y=1, g=1),
      O("Just wave.", "Waved in the alley."),
      O("Pretend you didn't see them.", "Pretended I didn't see them. Stupid.", g=-1)),
], SRC + "Alley still: a rider by a scooter [seen]; the sisters' scooter is mint [seen]. 'Yeo-reum always drives' is a twist clue from viewer analysis [1] (Muko). Placement [?].")

# 6. store: too busy to eat
write('store', [
    N("Samseon-dong, between two of Yeo-reum's jobs. Her mint scooter is parked outside a convenience store."),
    N("Inside, she eats alone at the window counter. A triangle kimbap, standing up, one eye on the clock."),
    N("She barely has time to eat. So Yong-jun has started packing lunchboxes for her."),
    C("How do you get her attention through the glass?",
      O("Text her: \"Look up.\"", "Texted her \"Look up.\" She did.", y=2),
      O("Hold up the lunchbox and wave it.", "Waved a lunchbox at the window.", y=1),
      O("Knock on the glass and call her name.", "Knocked and called her name through the glass.", y=-1,
        reply=[N("A couple of customers turn to look. She keeps eating, then finally notices him waving.")])),
    SG('yeoreum', "Again? You made me lunch again?"),
    SG('yongjun', "The shop makes too much. Somebody has to eat it."),
    SG('yeoreum', "That's a lie. I'll pay for this one."),
    C("She reaches for her wallet. You:",
      O("\"Pay me by eating all of it.\"", "Told her the price is eating all of it.", y=2,
        reply=[N("She opens the lid, looks at the rice, the egg, the spinach. She eats.")]),
      O("Let her pay.", "Let her pay for the lunchbox.", y=1),
      O("\"You can't run on kimbap forever.\"", "Lectured her about kimbap.", y=-1,
        reply=[SG('yeoreum', "Everybody tells me that.")])),
    SG('yeoreum', "Ga-eul's coach called. The trials are getting close. I have three more places to be tonight."),
    C("Write on the lunchbox lid:",
      O("\"Eat first. Then save the world.\"", "On the lid: \"Eat first. Then save the world.\"", y=1),
      O("\"Tomorrow, same time.\"", "On the lid: \"Tomorrow, same time.\"", y=1, flags=['daily_lunch']),
      O("Leave it blank.", "Left the lid blank.")),
    N("She tucks the lid into her bag and rides off. It is Yeo-reum, again, who drives."),
], SRC + "Still: Yeo-reum eating alone at the window, mint scooter outside [seen]. She has no time to eat and he packs lunchboxes for her [2+]. No source says she works at this store, so she doesn't here.")

# 7. samseon-2: ride with the delivery box
write('samseon-2', [
    N("Samseongyo-ro, under the trees. The orange-red delivery box rattles on the back of the scooter."),
    N("Some days he has more lunchboxes in it than orders. One of them is never on the list."),
    N("His mother has noticed. She hasn't said anything. Yet."),
], SRC + "Ride still [seen]. Filler stop, placement [?]. Mother's noticing is game narration, not a film beat.")

# 8. samseon-20: ride, sign study
write('samseon-20', [
    N("Samseongyo-ro 20-gil. A crossing, a red light, a minute to think."),
    N("Yeo-reum told him she studies international sign language in a class between jobs, so she can work with Deaf people from anywhere."),
    N("He wonders when she sleeps."),
], SRC + "Her international sign class [2+] (sign-center, map-only). Filler stop, placement [?].")

# 9. huiu-445: the rude parent (map-only sahmyook)
write('huiu-445', [
    N("A lane between brick walls in Hapjeong-dong. He rides slowly. He is still angry about today."),
    N("At the pool, a parent said deaf swimmers shouldn't share the water with his children. Ga-eul was right there."),
    N("Yong-jun went after him in the car park."),
    C("What did you tell him?",
      O("\"If we are people who hear, Deaf people are people who see.\"", "Told the parent: we hear, they see.", y=2, g=2,
        reply=[N("The man drove off without a word. Yeo-reum had seen it all.")]),
      O("Nothing. You just glared.", "Only glared at the parent.", g=-1),
      O("You yelled at him until he left.", "Yelled at the parent. It felt good for one second.", g=1, flags=['yelled_at_parent'])),
    N("Afterwards he sat quietly a little behind Yeo-reum at the poolside, not saying anything, while she watched her sister swim."),
], SRC + "Rude parent and Yong-jun's line [2] (Cine21, eToday); sitting behind her afterwards [1] (Cine21). Event place is Sahmyook (map-only) [?]; this ride stop is filler placement [?].")

# 10. samseon-44: the bus (map-only)
write('samseon-44', [
    N("Samseongyo-ro. A woman crosses in front of him. He thinks about yesterday's bus."),
    N("It was packed. Ga-eul at one end, Yeo-reum at the other, him in the middle, passing their messages back and forth in sign."),
    N("Nobody else on the bus knew there was a whole conversation going on. Yeo-reum watched him the whole way."),
], SRC + "Bus scene: passing messages between the sisters in sign [2] (cinematographer interview, recaps). Place is Yeouinaru (map-only); this stop is filler [?].")

# 11. greenworld: picking up the sisters
write('greenworld', [
    N("Green World Apartment, Mangwon-dong. The ground-floor parking smells of hot concrete."),
    N("The sisters are putting on their helmets beside the mint scooter. Yong-jun rides in on his white one."),
    SI('gaeul', "Ga-eul looks at him, then at her sister, then back at him, with a very big grin."),
    SG('gaeul', "So you're the lunchbox guy."),
    C("Answer Ga-eul:",
      O("Sign to her directly: \"Guilty. You told me to ask her myself.\"", "Answered Ga-eul myself. She remembered the pool.", g=2,
        reply=[SG('gaeul', "And you did. Good. Took you long enough.")]),
      O("Turn to Yeo-reum and let her explain.", "Let Yeo-reum answer for me. Ga-eul noticed.", g=-1,
        reply=[SG('gaeul', "He can talk to me, you know. He has hands.")]),
      O("Hand her a lunchbox.", "Bribed Ga-eul with a lunchbox.", g=1)),
    SG('yeoreum', "We're going out tonight. Ga-eul said you'd know a place."),
    SG('gaeul', "Somewhere loud. Loud is the best place to talk with your hands. Nobody can hear anybody anyway."),
    C("Where do you suggest?",
      O("\"A club. A really loud one.\"", "Suggested a club. Ga-eul approved.", y=1, g=2, flags=['club_idea']),
      O("\"A quiet cafe, so we can talk.\"", "Suggested a quiet cafe. Ga-eul rolled her eyes.", g=-1,
        reply=[SG('gaeul', "Quiet? For who?")]),
      O("\"Wherever Ga-eul wants.\"", "Let Ga-eul pick. She picked the loudest place in Mapo.", g=1)),
    N("Ga-eul climbs on behind her sister. Yeo-reum drives, as always."),
    SG('gaeul', "Behind her back, Ga-eul signs to Yong-jun: \"Take care of her tonight.\""),
], SRC + "Still: sisters with helmets by the mint scooter, Yong-jun arriving on the white one [seen]; Ga-eul makes time for them [2+]; heading to the club next [2+]. Green World as their home [?].")

# 12. sulgeurida: on the way to the club
write('sulgeurida', [
    N("A street corner by the river road near Yanghwa Bridge. The scooters stop for the lights."),
    N("Somewhere ahead, music is already thumping. Ga-eul puts her hand flat on the scooter seat, feeling it."),
], SRC + "Still: rider on a scooter at this corner [seen]. Filler stop, placement [?].")

# 13. yejian: walking home after the club
write('yejian', [
    N("Bangulnae-ro 1-gil, after midnight. The three of them walk home with the club still ringing in the street."),
    N("At the club they put their hands on a giant speaker and felt the music in their palms. When Ga-eul danced, it was as if the whole room went quiet."),
    N("And Yeo-reum, under the lights, looked at Yong-jun differently. He noticed. He's pretty sure he noticed."),
    SG('gaeul', "I'm going in. You two take the long way."),
    SI('gaeul', "Ga-eul disappears into the building, and doesn't look back."),
    N("Now it's just the two of them, walking between the parked cars."),
    C("What do you say?",
      O("Sign: \"Tonight was the best night I've had in years.\"", "Told her it was the best night in years.", y=2),
      O("Sign: \"Your sister is a terrible liar. 'The long way.'\"", "Joked about Ga-eul's 'long way'.", y=1, g=1),
      O("Say nothing. Just walk.", "Walked with her without saying anything.", y=1)),
    N("A car comes up behind them, fast and quiet. Before Yong-jun even turns, Yeo-reum grabs his arm and pulls him out of the way."),
    SG('yeoreum', "Careful. Look behind you sometimes."),
    N("She was quicker than him. He doesn't think about it. Not yet."),
    N("Later, at home, his phone lights up. A text from Yeo-reum."),
    W('yeoreum', "If you could hear just one sound, which would you want it to be?"),
    C("He types \"your voice\".",
      O("Delete it before sending.", "Typed \"your voice\". Deleted it.", y=1, flags=['deleted_your_voice'],
        reply=[N("He deletes it letter by letter, and sends something about rain instead.")]),
      O("Send it.", "Sent \"your voice\". She hasn't answered.", flags=['sent_your_voice'],
        reply=[N("The message is read. No answer comes for a long time.")]),
      O("Send \"the sea\".", "Answered \"the sea\".")),
], SRC + "Club: hands on the speaker [2]; music fading on Ga-eul [1]; where she first sees him differently [1] (director). Walk home and the car behind them [1]+[seen]. The text and deleted 'your voice' [2+].")

# 14. yeonnam: separation, ears covered
write('yeonnam', [
    N("Donggyo-ro 41-gil, Yeonnam-dong. Two weeks have gone badly."),
    N("Ga-eul raced at a city swim meet against hearing swimmers and won gold. She gave her sister and Yong-jun the day to themselves."),
    N("It was a good day. He was about to tell Yeo-reum how he felt when her phone rang."),
    N("There was a fire in the sisters' building. Ga-eul was home alone and didn't hear the alarm. She got out, but she breathed in too much smoke.", verify="Fire at the sisters' home [2+]; building [?]."),
    N("Her lungs were hurt. She can't swim at the national trials this year. Yeo-reum blames herself for being out with him."),
    N("She stopped answering his messages. When he went to her door, she told him not to contact her again. He asked in sign if he was making things hard for her too. She said yes."),
    N("So now he walks. Hands pressed over his ears, through a street full of students on their way home."),
    N("Everything is muffled. He is trying to understand what her world is like. He thinks he is."),
    N("A car horn sounds behind him. He doesn't hear it. Two students grab his sleeve and point."),
    C("What do you do?",
      O("Thank them in sign, then in words.", "Thanked the students who stopped me.", y=1),
      O("Keep your ears covered and keep walking.", "Kept walking with my ears covered.", flags=['kept_ears_covered']),
      O("Take your hands off your ears.", "Gave up and uncovered my ears.")),
    N("He realises he has only been listening for what's missing. Deaf people don't live in a world with something missing. They see what he doesn't."),
    C("Write in the notebook, under the first line:",
      O("\"I thought I understood. I didn't.\"", "I thought I understood. I didn't.", y=2, flags=['understands']),
      O("\"Give her time.\"", "Give her time.", y=1),
      O("\"Forget her.\"", "Forget her. (I won't.)", y=-1)),
], SRC + "Meet win and day alone [2]; interrupted confession [1]; fire while they were together, Ga-eul not hearing the alarm, smoke [2+]; missing the trials [2]; door exchange [1]; ears covered and warned about a car [2+]; place and order [?].")

# 15. huiu-439: the mirror scene
write('huiu-439', [
    N("The crosswalk corner on Huiujeong-ro, Hapjeong-dong. Dusk. A cafe on the corner, the trees along the road."),
    N("Yong-jun is walking without looking where he's going. On the other side of the road, someone sees him first."),
    N("It's Yeo-reum. Like the day at the pool, but the other way round: this time she is the one who spots him."),
    N("The light turns green. She crosses toward him."),
    SG('yeoreum', "Ga-eul says I'm an idiot. She says not to give up on you."),
    C("What do you sign?",
      O("\"Ga-eul is very wise.\"", "Agreed with Ga-eul.", y=1, g=2),
      O("\"I'm sorry. I thought I understood your life. I didn't.\"", "Apologised to her on the corner.", y=2),
      O("\"Why now?\"", "Asked her why now.", y=-1)),
    {'if': 'shouted_once', 'speaker': 'yeoreum', 'mode': 'signed', 'text': "The first time we really talked, you shouted at me. You've come a long way."},
    {'if': 'washed_scooter', 'speaker': 'yeoreum', 'mode': 'signed', 'text': "My scooter still looks better than when I bought it."},
    SG('yeoreum', "My parents told me to live my own life. I don't know how yet."),
    C("Before she goes:",
      O("\"Come to the shop. Mom needs help, and I'd like to see you.\"", "Invited her to the shop.", y=2, flags=['invited_to_shop']),
      O("\"Take all the time you need.\"", "Told her to take her time.", y=1),
      O("Let her go without asking.", "Let her go without asking anything.")),
], SRC + "Mirror scene (she spots him first, crosses toward him) [1] director + [seen]; placement late is a reading [?]. Ga-eul's 'don't give up on him' [2]; her mother's 'live your own life' [2+]. Exact dialogue here is game dialogue.")
print('wrote stops')

# ---- Endings (spec 7). Canon beats from research/canon-beats.draft.json, beats 8-14.
# Beats 1-7 of the final act are told by the yeonnam and huiu-439 stops.
def B(n, place, line):
    line['beat'] = n
    line['place'] = place
    return line

endings = {
  '_note': "Endings (GAME_SPEC 7). Canon beats are outlined in research/canon-beats.draft.json (cross-checked recaps; Matina approved them in place of rewatch notes, 6 Dec 2026). Beats 1-7 of that outline are told during the yeonnam and huiu-439 stops; the canon ending plays beats 8-14 in order. Lines are in our own words. 'beat' = outline number, 'place' = location id.",
  'canon': {
    'id': 'canon', 'title': 'Our Summer', 'status': 'research', 'place': 'shop',
    'open': ['Matched: who signs "I like you" and where is still [?] in the research (godlife24 puts it at the shop, brunch 4db66 at the pool). This follows godlife24.'],
    'beats': [
      B(8, 'pool-dowon', N("Night at the pool. Yeo-reum walks into the water and goes under. Ga-eul once told her she feels safest down here, where everything is quiet.")),
      B(9, 'pool-dowon', N("Yong-jun comes in behind her. She has her back to him. He thinks she can't hear him, so he says it out loud, to himself as much as to her.")),
      B(9, 'pool-dowon', SP('yongjun', "I'm sorry, Yeo-reum. I thought I understood everything. I didn't.")),
      B(9, 'pool-dowon', N("She goes very still, as if she is listening. Then she turns round. He waves, a bit stupidly. She takes his hand and pulls him into the water.")),
      B(9, 'pool-dowon', SG('yongjun', "Splashing, soaked, he signs: \"Come and work at my parents' shop.\"")),
      B(10, 'shop', N("Mijeong Dosirak. Yeo-reum has come for the job. His parents have heard all about the girl who turned their son down.")),
      B(10, 'shop', W('Mi-jeong', "In a sketchbook, in big letters: \"WELCOME! We are learning sign. Slowly. Sorry.\"")),
      B(10, 'shop', SG('In-cheol', "His father tries a sign, gets it half right, and points at his son: \"Will you give him another chance?\"")),
      B(11, 'shop', SP('yeoreum', "Yes!")),
      B(11, 'shop', N("Out loud. Clear as a bell. Nobody moves.")),
      B(11, 'shop', SP('Mi-jeong', "...She can hear?")),
      B(11, 'shop', N("She can. She is the only hearing person in a Deaf family. Yong-jun signed to her the very first day, so she always thought he was Deaf too. At the pool, when he spoke, she finally understood he wasn't.")),
      B(12, 'shop', SP('yongjun', "Wait. Yes to the job, or yes to me?")),
      B(12, 'shop', SG('yeoreum', "She answers in sign, because that's how they've always talked: \"I like you.\"")),
      B(12, 'shop', SP('In-cheol', "Being able to hear and speak doesn't mean you know how to talk to each other. Remember that, son.")),
      B(13, None, N("After that summer they go on dates and, finally, talk with their voices too. Ga-eul goes back to training.")),
      B(14, 'pool-dowon', N("One more thing. At Ga-eul's pool, Jae-jin kneels at the edge and confesses to her in signs he made up himself. Ga-eul laughs. Then she smiles.")),
    ],
  },
  'lid': {
    'id': 'lid', 'title': 'Written on the Lid', 'status': 'game-original', 'place': 'shop',
    'beats': [
      N("Mijeong Dosirak, end of summer. Yong-jun packs one more lunchbox than the order list says. Habit."),
      N("He leaves it at the sisters' building, the way he always did. On the lid he writes one line."),
      W('yongjun', "\"No need to pay me back. Just eat.\""),
      N("Nothing for three days. Then, on the shop counter, a clean empty lunchbox. Someone dropped it off before opening."),
      N("On the lid, in neat handwriting:"),
      W('yeoreum', "\"I ate all of it. Ga-eul is swimming again. Next time I'm buying the coffee. Friends?\""),
      N("It isn't a yes. It isn't a no either. It's a door left open."),
      N("He writes under the first line in his notebook: \"Coffee. Soon.\""),
    ],
  },
  'season': {
    'id': 'season', 'title': 'Out of Season', 'status': 'game-original', 'place': 'shop',
    'beats': [
      N("End of summer. Yeo-reum hasn't called. Ga-eul is back in the water, and her sister is back to doing everything for her."),
      N("Yong-jun understands. He doesn't like it, but he understands."),
      N("He rides home along the river with the empty delivery box rattling behind him."),
      N("Somewhere on the way he realises he has stopped thinking about job applications. He has been thinking about signs. About the parent at the pool. About who gets to be heard."),
      N("At home he opens the notebook. Under \"Find something you actually want,\" for the first time, he writes an answer."),
      W('yongjun', "\"Learn sign properly. Work with people like Ga-eul. Start Monday.\""),
      N("It's not the summer he wanted. It might be the one he needed."),
    ],
  },
  'epilogue': {
    'title': 'Who heard what',
    'text': [
      "The twist of Hear Me: Our Summer is that Yeo-reum can hear. She is the only hearing person in a Deaf family, and she spent the whole film thinking Yong-jun was Deaf, because the first thing he ever did was sign to her.",
      "So both of them talked in sign the whole time, each believing the other couldn't hear, and neither of them ever said the words out loud.",
      "The film uses silence on purpose: the club music drops only when the camera is on Ga-eul, so we hear the world the way she does, and sign language is shown as a full way of talking, not a replacement for one.",
      "The misunderstanding isn't a joke on Yeo-reum. It shows how easily hearing people assume, and how much a story changes depending on who you think can hear.",
      "If you haven't seen it yet: watch who drives the scooter, who reacts to the car in the dark, and whose close-up the music fades on. The film tells you the truth early.",
    ],
  },
}
with open(os.path.join(OUT, 'endings.json'), 'w') as f:
    json.dump(endings, f, indent=2, ensure_ascii=False)
    f.write('\n')
print('wrote endings')
