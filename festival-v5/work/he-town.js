// Hebrew translation catalog for the town section of game.js (start through line 2251)
// plus dialogue.json, mystery.json and world.json.
// Maps exact visible English strings/fragments to natural, child-friendly Hebrew.
// Keys are matched by the runtime translator as: exact whole text, then patterns
// (with {0}, {1} placeholders for variable parts), then fragments longest-first.
// Glossary: Ingrid=אינגריד, Thor=תור, Rjukan=ריוקאן, the square=הכיכר,
// hours of light=שעות אור, light stand=עמדת האור, cable car=רכבל.
export default {
  // — People, roles and relationship labels —
  "Ingrid": "אינגריד",
  "Astrid": "אסטריד",
  "Eirik": "אייריק",
  "Liv": "ליב",
  "Baker": "אופה",
  "Technician": "טכנאי",
  "Photographer": "צלמת",
  "Friend": "חבר",
  "Familiar": "מוכר",
  "Local": "מקומי",

  // — Introductory lines of the three locals —
  "Ingrid! See the pale circle in the snow? That’s where we used to take our coffee. The mirrors lost their bearings last night. Find Eirik across the river. He was up there before dawn.":
    "אינגריד! רואה את העיגול החיוור בשלג? שם נהגנו לשתות את הקפה שלנו. המראות איבדו את הכיוון אתמול בלילה. מצאי את אייריק מעבר לנהר. הוא עלה לשם עוד לפני עלות השחר.",
  "The lamps mark the climb. At the top, stand by the three posts and tilt each mirror until the light turns gold. The west one needs to look down low.":
    "המנורות מסמנות את הטיפוס. בפסגה, עמדי ליד שלושת העמודים והטי את כל מראה עד שהאור נהיה זהוב. המראה המערבית צריכה להביט נמוך.",
  "I took the same picture every morning last winter. The centre mirror sits high, the east one halfway. See those lights through the trees? Both bridges lead to the trail.":
    "צילמתי את אותה תמונה בכל בוקר בחורף שעבר. המראה המרכזית זקופה למעלה, והמזרחית באמצע. רואה את האורות בין העצים? שני הגשרים מובילים אל השביל.",

  // — Mirror names and angles —
  "West": "מערבית",
  "Centre": "מרכזית",
  "East": "מזרחית",
  "Low": "נמוכה",
  "Middle": "אמצעית",
  "High": "גבוהה",
  " · Aligned": " · מכוונת",
  " · Off target": " · לא בכיוון",
  "  —  Tilt mirror": "  —  הטי את המראה",
  "The mirrors · Aligned": "המראות · מכוונות",

  // — Dialogue panel —
  "Can I ask you something else?": "אפשר לשאול אותך עוד משהו?",
  "See you around.": "נתראה!",
  "Choose a reply　 ·　 ↑ ↓   E   or click　　　 Esc   Leave":
    "בחרי תשובה　 ·　 ↑ ↓   E   או קליק　　　 Esc   יציאה",
  "Previous replies": "תשובות קודמות",
  "Next replies": "תשובות הבאות",
  "End conversation": "סיום השיחה",

  // — Job offers —
  "You’re on the list, Ingrid. Your next stop is marked on the map. ":
    "את ברשימה, אינגריד. העצירה הבאה שלך מסומנת במפה. ",
  "You’re on the list, Ingrid. Your next stop is marked on the map. {0}.":
    "את ברשימה, אינגריד. העצירה הבאה שלך מסומנת במפה. {0}.",
  "Finish your current job first. I can wait.":
    "סיימי קודם את העבודה הנוכחית. אני אחכה.",
  "I’ve promised the crew a reliable courier. Try a shift for Astrid or Liv first, then come back with ":
    "הבטחתי לצוות שליחה אמינה. עשי קודם משמרת אצל אסטריד או ליב, ואז חזרי עם ",
  "I’ve promised the crew a reliable courier. Try a shift for Astrid or Liv first, then come back with {0} reputation.":
    "הבטחתי לצוות שליחה אמינה. עשי קודם משמרת אצל אסטריד או ליב, ואז חזרי עם {0} מוניטין.",
  " reputation.": " מוניטין.",
  "Count me in.  ·  ": "אני בפנים!  ·  ",
  "Count me in.  ·  {0} kr": "אני בפנים!  ·  {0} כתר",
  " kr": " כתר",
  "Thanks, Ingrid. I’ve marked it on your map. ":
    "תודה, אינגריד. סימנתי את זה במפה שלך. ",
  "Thanks, Ingrid. I’ve marked it on your map. {0}.":
    "תודה, אינגריד. סימנתי את זה במפה שלך. {0}.",
  "I’m on my way.": "אני בדרך!",
  "Maybe another time.": "אולי בפעם אחרת.",

  // — The photograph mystery —
  "Liv’s exhibition": "התערוכה של ליב",
  "the bakery clock": "שעון המאפייה",
  "   (+1 reputation)": "   (+1 מוניטין)",
  "What happened to Signe’s photo?": "מה קרה לתמונה של סיגנה?",
  "It’s in Liv’s exhibition. Eirik brought the hat along for the opening.":
    "היא בתערוכה של ליב. אייריק הביא איתו את הכובע לפתיחה.",
  "It’s by the bakery clock. Someone left a little accordion made of paper underneath it.":
    "היא ליד שעון המאפייה. מישהו השאיר מתחתיה אקורדיון קטנה עשויה נייר.",
  "Signe’s portrait is on display at ": "הדיוקן של סיגנה מוצג ב",
  "Signe’s portrait is on display at {0}.": "הדיוקן של סיגנה מוצג ב{0}.",

  // — Conversation topics —
  "Of course. What’s on your mind?": "בטח. על מה חשבת?",
  "Remember our last conversation?": "אפשר להיזכר בשיחה הקודמת שלנו?",
  "What’s next on my job?": "מה הלאה בעבודה שלי?",
  "How did the job turn out?": "איך נגמרה העבודה?",
  "Do you need a hand today?": "צריכים היום עזרה?",
  "Where can I find fuel?": "איפה מוצאים דלק?",
  "Look for red cans at the hotel, the north bank, the lookout or the summit. You can carry a spare. Press V by the cans, then V beside the sled.":
    "חפשי פחיות אדומות ליד המלון, בגדה הצפונית, בנקודת התצפית או בפסגה. אפשר לשאת אחת עודפת. לחצי V ליד הפחיות, ואז V ליד המזחלת.",
  "Mark the nearest supply.": "סמני את עמדת הדלק הקרובה.",
  "How can I help with the trail signs?": "איך אני יכולה לעזור עם שלטי השביל?",
  "Can we talk about the light bench?": "אפשר לדבר על שולחן האור?",
  "Ingrid, the case! Did you get the print out?": "אינגריד, הקופסה! הוצאת את ההדפס?",
  "Give Liv the photograph.": "תני לליב את התמונה.",
  "There it is. See how the people crowd into that little oval of sunshine? In 2005, local artist Martin Andersen revived an old idea. In 2013, three tracking mirrors finally lit the square. I’ll hang this by the café. Come and see.":
    "הנה היא! רואה איך כולם מתקבצים אל האליפסה הקטנה של אור השמש? ב־2005 חידש האמן המקומי מרטין אנדרסן רעיון ישן. ב־2013 שלוש מראות מעקב סוף סוף האירו את הכיכר. אתלה אותה ליד בית הקפה. בואי לראות.",
  "What keeps the light in the square?": "מה משאיר את האור בכיכר?",
  "The sun changes position. The mirrors have to turn to keep the reflected light in the same place. Try running the clock on the bench with tracking off.":
    "השמש משנה את מקומה. המראות חייבות להסתובב כדי שהאור המוחזר יישאר באותו מקום. נסי להריץ את השעון בשולחן כשהמעקב כבוי.",
  "What happened to your exhibition?": "מה קרה לתערוכה שלך?",
  "Have you heard about Liv’s frozen case?": "שמעת על הקופסה הקפואה של ליב?",
  "She’s left it on the bench by the snowmobile. A little brass catch, frozen solid. She needs the print for tonight.":
    "היא השאירה אותה על השולחן ליד המזחלת. נעילת פליז קטנה, קפואה לגמרי. היא צריכה את ההדפס להערב.",
  "Brass warms when it absorbs light. Can you keep a beam on that catch long enough?":
    "פליז מתחמם כשהוא בולע אור. תוכלי להחזיק קרן אור על הנעילה מספיק זמן?",
  "My only print is locked inside. Try the light bench by the snowmobile. I’d love to know what you tried, even if it didn’t work.":
    "ההדפס היחיד שלי נעול בפנים. נסי את שולחן האור ליד המזחלת. אשמח לדעת מה ניסית, גם אם לא הצלחת.",
  "Mark the bench.": "סמני את השולחן.",
  "Where did you put the print?": "איפה שמת את ההדפס?",
  "Outside the café. I left the dates underneath it so people remember how long this took.":
    "מחוץ לבית הקפה. השארתי את התאריכים מתחתיו כדי שאנשים יזכרו כמה זמן זה לקח.",

  // — Panels: say, journal, dispatch —
  "Return to the square": "חזרה לכיכר",
  "Close": "סגירה",
  "Stay here": "להישאר כאן",
  "A pool of sunlight has appeared in the square. Walk back down or return there now.":
    "הופיעה בריכה של אור שמש בכיכר. אפשר לרדת בחזרה ברגל או לחזור לשם עכשיו.",
  "Ingrid’s journal  /  ": "היומן של אינגריד  /  ",
  "Ingrid’s journal  /  {0} of 3 locals": "היומן של אינגריד  /  {0} מתוך 3 תושבים",
  " of 3 locals": " מתוך 3 תושבים",
  "Two bridges cross the Måna. The lamps on the north bank lead up to the three mirrors.":
    "שני גשרים חוצים את נהר המונה. המנורות על הגדה הצפונית מובילות אל שלוש המראות.",
  "Ask about the mirrors.": "שאלי על המראות.",
  "The accordion player": "נגנית האקורדיון",
  "WASD to walk · Shift to run · Drag or use arrow keys to look · E to interact · M for sound · B for jobs · F to ride · Space to brake · R to return to town · Shift to run · Space to jump · V for fuel · U to hide controls":
    "WASD להליכה · Shift לריצה · גרירה או מקשי חצים להסתכלות · E לשימוש · M לצליל · B לעבודות · F לרכיבה · רווח לבלימה · R לחזרה לעיירה · Shift לריצה · רווח לקפיצה · V לדלק · U להסתרת הפקדים",
  "Winter festival   ·   Talk to Thor   I": "פסטיבל החורף   ·   לדבר עם תור   I",
  "Road radio　·　Trail repairs and breakfast run　 N":
    "רדיו הדרך　·　תיקוני שבילים ומסלול הבוקר　 N",
  "Borrowed light　·　": "אור שאול　·　",
  " readings　/　View journal": " קריאות　/　צפייה ביומן",
  "Borrowed light　·　{0} readings　/　View journal":
    "אור שאול　·　{0} קריאות　/　צפייה ביומן",

  // — Interaction, goals and places —
  "Nothing to use here · follow the gold marker":
    "אין כאן מה להפעיל · עקבי אחרי הסמן הזהוב",
  "Winter sun · +": "שמש החורף · +",
  "Winter sun · +{0} kr · +1 reputation": "שמש החורף · +{0} כתר · +1 מוניטין",
  "Explore Rjukan": "לחקור את ריוקאן",
  "Stand in the sunlight": "עמדי באור השמש",
  "C   Follow the sun": "C   עקבי אחרי השמש",
  "Align the sun mirrors  ·  ": "כווני את מראות השמש  ·  ",
  "Align the sun mirrors  ·  {0} / 3": "כווני את מראות השמש  ·  {0} / 3",
  "Find Eirik across the river": "מצאי את אייריק מעבר לנהר",
  "Meet Astrid at the bakery": "פגשי את אסטריד במאפייה",
  "Sun Mirrors": "מראות השמש",
  "Mountain Trail": "שביל ההר",
  "Måna River": "נהר המונה",
  "Town Square": "הכיכר",
  "Talk to ": "דברי עם ",
  "Talk to {0}": "דברי עם {0}",
  "Return to town": "חזרה לעיירה",
  "Tracking motors": "מנועי המעקב",
  "Feel the sunlight": "הרגישי את אור השמש",
  "View Liv’s exhibition": "צפייה בתערוכה של ליב",
  "The frozen photograph": "התמונה הקפואה",
  "Bring the print to Liv": "הביאי את ההדפס לליב",
  "Thaw the case at the light bench": "הפשירי את הקופסה בשולחן האור",
  " m": " מ׳",

  // — Compass and canvas lettering —
  "N": "צפון",
  "NE": "צפון-מזרח",
  "E": "מזרח",
  "SE": "דרום-מזרח",
  "S": "דרום",
  "SW": "דרום-מערב",
  "W": "מערב",
  "NW": "צפון-מערב",
  "SOUTH RIDGE": "הרכס הדרומי",
  "KM/H": "קמ״ש",

  // — Clock, weather, driving —
  "Day ": "יום ",
  "Day {0} · {1}": "יום {0} · {1}",
  " · Fresh contracts": " · משימות חדשות",
  "Day {0} · Fresh contracts": "יום {0} · משימות חדשות",
  "Time expired · Retry from Dispatch": "הזמן נגמר · נסי שוב דרך לוח המשימות",
  "Town limit ": "מגבלת המהירות בעיירה ",
  "Town limit {0} km/h · Slow down": "מגבלת המהירות בעיירה {0} קמ״ש · האטי",
  " km/h · Slow down": " קמ״ש · האטי",
  " km/h · ": " קמ״ש · ",
  " km/h": " קמ״ש",
  "Speeding fine · −": "קנס על נהיגה מהירה · −",
  "Speeding fine · −{0} kr": "קנס על נהיגה מהירה · −{0} כתר",
  " kr · +1 reputation": " כתר · +1 מוניטין",
  "{0} · +{1} kr · +1 reputation": "{0} · +{1} כתר · +1 מוניטין",
  "Hold Space to brake before getting off": "עצרי עם רווח לפני הירידה מהמזחלת",
  "Find the orange snowmobile on the radar · R to recall":
    "מצאי את המזחלת הכתומה במפה · R מחזיר אותה",
  "W / S throttle · A / D steer · Space brake · F exit":
    "W / S גז · A / D הגה · רווח בלם · F יציאה",
  "Mount the snowmobile with F": "עלי על המזחלת עם F",

  // — Dispatch board —
  "Back to the mirror trail": "חזרה אל שביל המראות",
  "Valley dispatch": "לוח המשימות של העמק",
  "Back　 B": "חזרה　 B",
  "Day {0}　 /　 {1} kr　 /　 Rep {2}": "יום {0}　 /　 {1} כתר　 /　 מוניטין {2}",
  " kr　 /　 Rep ": " כתר　 /　 מוניטין ",
  "On assignment · ": "במשימה · ",
  "On assignment · {0}": "במשימה · {0}",
  "Stop tracking job": "הפסקת המעקב אחרי המשימה",
  "Progress on this job will be lost. You can retry it.":
    "ההתקדמות במשימה הזאת תימחק. תוכלי לנסות אותה שוב.",
  "Cancel": "ביטול",
  "Select a job to track it. Your mirror story stays available. New work arrives each morning.":
    "בחרי משימה כדי לעקוב אחריה. סיפור המראות שלך נשאר זמין. עבודה חדשה מגיעה כל בוקר.",
  "Complete": "הושלמה",
  "Rep ": "מוניטין ",
  "Finish story": "סיימי את הסיפור",
  "Garage & lodging": "מוסך ולינה",
  "Studded track": "זחל מסומר",
  "More grip in storms and 28% higher top speed.":
    "אחיזה טובה יותר בסופות ומהירות מרבית גבוהה ב־28%.",
  "Studded track installed": "הזחל המסומר הותקן",
  "Sleep until morning": "לישון עד הבוקר",
  "Return to town and refresh paid jobs.": "חזרה לעיירה ורענון העבודות בתשלום.",
  "Next day": "ליום הבא",
  "New shifts": "משמרות חדשות",
  "F mount or dismount · Space brake · R return with sled · Town limit ":
    "F לעלות או לרדת · רווח בלם · R לחזור עם המזחלת · מגבלת המהירות בעיירה ",
  "F mount or dismount · Space brake · R return with sled · Town limit {0} km/h · Autosaves in this browser":
    "F לעלות או לרדת · רווח בלם · R לחזור עם המזחלת · מגבלת המהירות בעיירה {0} קמ״ש · נשמר אוטומטית בדפדפן הזה",
  "F mount or dismount · Space brake · R return with sled · Town limit {0} km/h · Browser storage unavailable":
    "F לעלות או לרדת · רווח בלם · R לחזור עם המזחלת · מגבלת המהירות בעיירה {0} קמ״ש · אחסון הדפדפן לא זמין",
  "Autosaves in this browser": "נשמר אוטומטית בדפדפן הזה",
  "Browser storage unavailable": "אחסון הדפדפן לא זמין",
  "Ingrid’s photographs · select to save": "התמונות של אינגריד · לחצי כדי לשמור",
  "Recent activity": "פעילות אחרונה",

  // — world.json: weather names —
  "Light snow": "שלג קל",
  "Whiteout": "שלג מסנוור",
  "Clear": "בהיר",
  "Heavy snow": "שלג כבד",

  // — world.json: clients —
  "Ski club": "מועדון הסקי",

  // — world.json: job titles —
  "Morning bread": "לחם הבוקר",
  "Valley in focus": "העמק במיקוד",
  "Hot coffee run": "משלוח קפה חם",
  "Ridge rally": "מרוץ הרכס",
  "The first postcard": "הגלויה הראשונה",

  // — world.json: job briefs —
  "Take the first batch from the bakery to the hotel, then bring the empty baskets back.":
    "קחי את האצווה הראשונה מהמאפייה אל המלון, ואז החזירי את הסלים הריקים.",
  "Frame three winter views for Liv. Walk to each camera mark and take the shot.":
    "לכדי שלושה נופי חורף עבור ליב. לכי אל כל סימן המצלמה וצלמי.",
  "Pick up coffee at the café and get it uphill before it cools. The timer starts at pickup.":
    "אספי קפה בבית הקפה והעלי אותו במעלה ההר לפני שהוא מתקרר. הטיימר מתחיל ברגע האיסוף.",
  "Ride through the checkpoints on the snowmobile. Watch the town speed limit. The clock starts at the bridge.":
    "רכבי דרך נקודות הביקורת על המזחלת. שימי לב למגבלת המהירות בעיירה. השעון מתחיל בגשר.",
  "After the mirrors are aligned, capture the sunlight and bring the print to the café.":
    "אחרי שהמראות מכוונות, לכדי את אור השמש והביאי את ההדפס לבית הקפה.",

  // — world.json: job step labels —
  "Collect bread": "אספי את הלחם",
  "Deliver to the hotel": "מסרי למלון",
  "Return baskets": "החזירי את הסלים",
  "Photograph the west bridge": "צלמי את הגשר המערבי",
  "Photograph the river": "צלמי את הנהר",
  "Photograph the valley": "צלמי את העמק",
  "Collect coffee": "אספי קפה",
  "Leave a flask at the bridge": "השאירי תרמוס בגשר",
  "Deliver hot coffee": "מסרי קפה חם",
  "Cross the start line": "חצי את קו הזינוק",
  "Pass the lookout": "עברי בנקודת התצפית",
  "Turn at the summit": "סובבי בפסגה",
  "Finish on the riverbank": "סיימי בגדת הנהר",
  "Photograph the sunlight": "צלמי את אור השמש",
  "Drop off the print": "מסרי את ההדפס",

  // — dialogue.json: Astrid, the baker —
  "Ingrid! Here, warm your hands on this. I made coffee for the whole square and you’re the only one who’s turned up.":
    "אינגריד! קחי, חממי את הידיים על זה. הכנתי קפה לכל הכיכר, ואת היחידה שהגיעה.",
  "Back for a refill, Ingrid? I’ve kept the pot on.":
    "באת לעוד כוס, אינגריד? השארתי את הקנקן על האש.",
  "Look at that. The sun’s on the bakery steps and I can finally see how badly I’ve swept them.":
    "תסתכלי על זה! השמש על מדרגות המאפייה, וסוף סוף אני רואה כמה גרוע טאטאתי אותן.",
  "Where’s everybody gone?": "איפה כולם?",
  "Waiting for a bit of daylight. The storm knocked our mirrors off course. Eirik’s on the far side of the Måna checking the motors. We’ve got till the festival to get everyone into Liv’s picture.":
    "מחכים לקצת אור יום. הסערה הסיטה את המראות שלנו מהכיוון. אייריק בצד הרחוק של נהר המונה ובודק את המנועים. יש לנו עד הפסטיבל להכניס את כולם לתמונה של ליב.",
  "Which way did he go?": "לאיזה כיוון הוא הלך?",
  "See the two lamps at the bridge? Keep them on either side of you. If he’s left the far bank, follow the lamps uphill.":
    "רואה את שתי המנורות בגשר? שמרי שהן יהיו משני הצדדים שלך. אם הוא כבר עזב את הגדה הרחוקה, עקבי אחרי המנורות במעלה ההר.",
  "Find Eirik across the Måna, on the bank or the lamp trail.":
    "מצאי את אייריק מעבר לנהר המונה, על הגדה או בשביל המנורות.",
  "How early do you start baking?": "בכמה מוקדם את מתחילה לאפות?",
  "Half past three. I put the radio on low so I can hear the crusts crackle when the loaves come out. What gets you out of bed that early?":
    "בשלוש וחצי. אני מדליקה את הרדיו בשקט כדי לשמוע את הקרום מקשקש כשהכיכרות יוצאות מהתנור. מה מוציא אותך מהמיטה בשעה כזאת?",
  "The smell from your kitchen, honestly.": "בכנות? הריח מהמטבח שלך.",
  "Ha! That’s the cardamom. Come round the back next time. The first bun always breaks in two.":
    "חה! זה ההל. בואי בפעם הבאה מהכניסה האחורית. הלחמנייה הראשונה תמיד נשברת לשניים.",
  "There you are. I’ve saved you the broken half of a cardamom bun.":
    "הנה את. שמרתי לך את החצי השבור של לחמניית ההל.",
  "I like having the streets to myself.": "אני נהנית להיות לבד ברחובות.",
  "Then I won’t spoil it by waving. When the little window steams up, you’ll know I’m there.":
    "אז לא אקלקל את זה בנפנוף. כשהחלון הקטן מתמלא אדים, תדעי שאני שם.",
  "I saw your tracks in the snow this morning. Kept my promise and didn’t wave.":
    "ראיתי את העקבות שלך בשלג הבוקר. עמדתי בהבטחה ולא נופפתי.",
  "The hotel’s out of bread. Could you take a basket over and bring the empties back? I’ll pay you.":
    "במלון נגמר הלחם. תוכלי לקחת לשם סל ולהחזיר את הריקים בחזרה? אשלם לך.",
  "The hotel called. Everyone got breakfast, and you even brought my baskets back. Thank you.":
    "המלון התקשר. כולם קיבלו ארוחת בוקר, ואפילו החזרת את הסלים שלי. תודה לך.",

  // — dialogue.json: Eirik, the technician —
  "Mind the ice there, Ingrid. I’ve already gone over once today. Tell me you’ve got better boots than mine.":
    "זהירות מהקרח שם, אינגריד. אני כבר החלקתי היום פעם אחת. תגידי לי שיש לך מגפיים טובים יותר משלי.",
  "How’s the grip on that trail? I’ve been meaning to put some grit down.":
    "איך האחיזה בשביל ההוא? כבר התכוונתי לפזר שם חצץ.",
  "All three lights are gold. I knew the motors were sound. It was the angles after all.":
    "כל שלושת האורות זהובים. ידעתי שהמנועים תקינים. בסוף זה היו הזוויות.",
  "How do I get the mirrors working?": "איך מפעילים את המראות?",
  "Go up past the lamps. Stand close to each post and tilt the panel until the little blue light turns gold. Start with the west one down low.":
    "עלי במעלה, עוברת את המנורות. עמדי קרוב לכל עמוד והטי את הלוח עד שהאור הכחול הקטן נהיה זהוב. התחילי במערבית, שתביט נמוך.",
  "What about the other two?": "ומה עם שתי האחרות?",
  "I used to have the angles written on my glove. Put it through the wash. Liv has a picture from last winter that shows them both.":
    "הזוויות היו פעם כתובות לי על הכפפה. שלחתי אותה לכביסה. לליב יש תמונה מהחורף שעבר שמראה את שתיהן.",
  "Tilt the west mirror low. Gold means aligned. Ask Liv about the other two.":
    "הטי את המראה המערבית נמוך. זהב זה כיוון נכון. שאלי את ליב על שתי האחרות.",
  "Do you ever get scared up there?": "אתה אף פעם לא מפחד שם למעלה?",
  "On a clear day I can look straight down into my own kitchen. Makes my knees go soft. Promise you won’t tell Astrid?":
    "ביום בהיר אני יכול להביט ישר לתוך המטבח שלי. הברכיים שלי מתרככות. הבטחי שלא תספרי לאסטריד?",
  "Your secret’s safe. I hate heights too.":
    "הסוד שלך בטוח אצלי. גם אני שונאת גבהים.",
  "Good. Pick a tree up ahead and walk to it. Then pick another. That’s how I get up there.":
    "טוב. בחרי עץ לפניך ולכי אליו. ואז בחרי עוד אחד. ככה אני מגיע לשם למעלה.",
  "One tree at a time, Ingrid. Still works.":
    "עץ אחד בכל פעם, אינגריד. עדיין עובד.",
  "She’d probably bring you a chair.": "היא בטח הייתה מביאה לך כיסא.",
  "A chair? She’d haul up a whole sofa and make me carry it back. Thanks, I needed that laugh.":
    "כיסא? היא הייתה גוררת ספה שלמה במעלה ההר ומכריחה אותי לשאת אותה חזרה. תודה, הייתי צריך את הצחוק הזה.",
  "You’ll be glad to hear I’ve kept the summit free of furniture.":
    "תשמחי לדעת שהשארתי את הפסגה נקייה מרהיטים.",
  "The crew’s been outside all morning. Could you collect coffee at the café and leave a flask here before you go up? You’ll have to be quick.":
    "הצוות בחוץ כל הבוקר. תוכלי לאסוף קפה בבית הקפה ולהשאיר כאן תרמוס לפני שאת עולה? תצטרכי למהר.",
  "Nobody’s complained about the cold since you brought that coffee. That’s a first.":
    "אף אחד לא התלונן על הקור מאז שהבאת את הקפה ההוא. זאת פעם ראשונה.",

  // — dialogue.json: Liv, the photographer —
  "Oh, Ingrid, stay there a second. The snow’s caught on your eyelashes. There. That’s the shot.":
    "אוי, אינגריד, תעמדי רגע. שלג נתפס לך על הריסים. ככה. זאת התמונה.",
  "Come and look at this one. The river looks like a strip of silver.":
    "בואי לראות את התמונה הזאת. הנהר נראה כמו פס של כסף.",
  "See your shadow stretching across the square? I’ve waited all winter for that picture.":
    "רואה את הצל שלך נמתח על פני הכיכר? חיכיתי כל החורף לתמונה הזאת.",
  "Can I see your photo of the mirrors?": "אפשר לראות את התמונה של המראות שלך?",
  "Here, I’ll zoom in. The centre panel’s tipped high. The east one’s in the middle. The west edge is cut off. I was trying to fit a raven in the frame.":
    "הנה, אקריב. הלוח המרכזי מוטה למעלה. המזרחי באמצע. הקצה המערבי חתוך. ניסיתי להכניס עורב לתוך המסגרת.",
  "Where do I find the west setting?": "איפה מוצאים את הכיוון של המערבית?",
  "Ask Eirik on the far bank. He knows that one by heart. And if he asks, yes, I got the raven.":
    "שאלי את אייריק על הגדה הרחוקה. הוא מכיר את הכיוון הזה בעל פה. ואם הוא שואל — כן, צילמתי את העורב.",
  "Centre high, east in the middle. Eirik knows the west setting.":
    "המרכזית למעלה, המזרחית באמצע. אייריק מכיר את הכיוון של המערבית.",
  "What do you take pictures of for yourself?": "מה את מצלמת בשביל עצמך?",
  "Windows, mostly. A glove drying on a sill. Someone’s birthday candles. You can tell a whole story without showing a face. What would you frame here?":
    "בעיקר חלונות. כפפה מתייבשת על אדן החלון. נרות של יום הולדת של מישהו. אפשר לספר סיפור שלם בלי להראות אף פנים. מה היית מסגרת כאן?",
  "The steam rising off Astrid’s coffee.": "האדים שעולים מהקפה של אסטריד.",
  "Against the red wall of the bakery? Beautiful. You’ve got an eye for colour.":
    "על רקע הקיר האדום של המאפייה? יפהפה. יש לך עין לצבעים.",
  "I tried your coffee shot. The steam looks like a little ghost.":
    "ניסיתי את צילום הקפה שלך. האדים נראים כמו רוח קטנה.",
  "The empty bridge before anyone crosses.": "הגשר הריק לפני שמישהו חוצה אותו.",
  "Oh, yes. One set of footprints leading out of frame. Now I want to know where they went.":
    "אה, כן. שורה אחת של עקבות יוצאת מחוץ למסגרת. עכשיו אני רוצה לדעת לאן הן הלכו.",
  "I got up early for that empty bridge. A fox beat me to it.":
    "קמתי מוקדם בשביל הגשר הריק ההוא. שועל הקדים אותי.",
  "I need three views for the winter exhibition. The west bridge, the far bank and the lookout. You choose the framing. Interested?":
    "אני צריכה שלושה צילומים לתערוכת החורף. הגשר המערבי, הגדה הרחוקה ונקודת התצפית. את תבחרי את הסגירה. מעניין אותך?",
  "I’ve put your three photographs by the entrance. People keep asking who took them.":
    "תליתי את שלוש התמונות שלך ליד הכניסה. אנשים לא מפסיקים לשאול מי צילמה אותן.",

  // — mystery.json: the accordion player —
  "What’s that tucked under your coffee cup?": "מה זה תחוב לך מתחת לכוס הקפה?",
  "An old photograph I found behind the bakery clock. See the girl with the accordion? Nobody can tell me her name. There’s a stamp on the back, but my eyes aren’t up to it.":
    "תמונה ישנה שמצאתי מאחורי שעון המאפייה. רואה את הילדה עם האקורדיון? אף אחד לא מצליח לומר לי את שמה. יש חותמת על הגב, אבל העיניים שלי כבר לא מספיקות בשביל זה.",
  "I’ll ask Liv to read the stamp.": "אבקש מליב לקרוא את החותמת.",
  "Take it, then. Hold it by the edges. I’ve done enough damage with the coffee.":
    "קחי אותה, אם כך. החזיקי אותה בקצוות. עשיתי מספיק נזק עם הקפה.",
  "Show Astrid’s photograph to Liv": "הראי את התמונה של אסטריד לליב",
  "Can you make out the stamp on this photograph?": "את מצליחה להבחין בחותמת על התמונה הזאת?",
  "Let me use my lens. “Måna dance club, 1964.” Wait, I know that woolly hat in the corner. Eirik has the very same one in his workshop.":
    "תני לי להשתמש בעדשה. „מועדון הריקודים של המונה, 1964”. רגע, אני מכירה את כובע הצמר הזה בפינה. יש לאייריק בדיוק כזה בסדנה.",
  "I’ll see if he recognises her.": "אבדוק אם הוא מזהה אותה.",
  "Ask him about the hat first. He’ll tell you he knitted it himself. He didn’t.":
    "שאלי אותו קודם על הכובע. הוא יגיד לך שסרג אותו בעצמו. הוא לא סרג.",
  "Ask Eirik about the woolly hat": "שאלי את אייריק על כובע הצמר",
  "Did you knit this hat, by any chance?": "סרגת במקרה את הכובע הזה?",
  "Of course I… oh, Liv sent you. My mother knitted it. That’s her with the accordion! Signe. She played every Saturday until the floorboards gave out.":
    "כמובן שאני… אה, ליב שלחה אותך. אמא שלי סרגה אותו. זאת היא עם האקורדיון! סיגנה. היא ניגנה בכל שבת עד שהרצפה לא עמדה בזה.",
  "Can I tell Astrid it’s Signe?": "אוכל לספר לאסטריד שזאת סיגנה?",
  "Please do. And tell her Mum only knew two tunes. She played them so fast nobody noticed.":
    "בבקשה. וספרי לה שאמא ידעה רק שני לחנים. היא ניגנה אותם כל כך מהר שאף אחד לא שם לב.",
  "Tell Astrid the accordion player’s name": "ספרי לאסטריד את שם נגנית האקורדיון",
  "It’s Signe, Eirik’s mother. She only knew two tunes.":
    "זאת סיגנה, האמא של אייריק. היא ידעה רק שני לחנים.",
  "Signe! I remember now. She’d play for a bag of rolls and a lift home. I’ve got a spare frame. Where should we hang it?":
    "סיגנה! עכשיו אני זוכרת. היא הייתה מנגנת תמורת שקית לחמניות וטרמפ הביתה. יש לי מסגרת פנויה. איפה נתלה אותה?",
  "By the bakery clock, where you found it.": "ליד שעון המאפייה, שם שמצאת אותה.",
  "Offer it to Liv for the exhibition.": "להציע אותה לליב לתערוכה.",
  "Right by the clock, then. Everyone waiting for their bread will see her.":
    "אם כך, בדיוק ליד השעון. כל מי שמחכה ללחם שלו יראה אותה.",
  "Liv can give it a wall of its own. I’ll write Signe’s name on the back before I forget again.":
    "ליב יכולה לתת לה קיר משלה. אכתוב את השם של סיגנה על הגב לפני שאשכח שוב.",
  "The accordion player · Complete": "נגנית האקורדיון · הושלם",
};
