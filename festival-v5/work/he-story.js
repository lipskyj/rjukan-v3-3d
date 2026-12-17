// Hebrew translation catalog for the festival/valley section of game.js
// (lines 4557–5228) plus festival.json and stations.json.
// Maps exact visible English strings/fragments to natural, child-friendly Hebrew.
// Keys are matched by the runtime translator as: exact whole text, then patterns
// (with {0}, {1} placeholders for variable parts), then fragments longest-first.
// Glossary: Ingrid=אינגריד, Thor=תור, Rjukan=ריוקאן, the square=הכיכר,
// hours of light (daylight)=אור שמש, light stand=עמדת האור, cable car=רכבל.
// Dialogue addressed to the player uses the feminine (Ingrid); general
// instructions use the plural, as in the sibling catalogs.
export default {
  // ——— Speakers, panel titles and page headers ———
  "The grocer": "בעל המכולת",
  "Grocer": "בעל המכולת",
  "The plumber": "השרברב",
  "Vemork power hall": "תחנת הכוח של ומורק",
  "Ingrid’s festival journal": "יומן הפסטיבל של אינגריד",
  "Liv’s photograph": "התצלום של ליב",
  "A note on Ingrid’s window": "פתק על החלון של אינגריד",
  "Lookout": "נקודת התצפית",
  "South ridge": "הרכס הדרומי",
  "South Ridge": "הרכס הדרומי",
  "Krossobanen": "קרוסובאנן",
  "Rjukan": "ריוקאן",
  "Vemork": "ומורק",
  "Gran": "סבתא",
  "From the square": "מהכיכר",
  "Liv · From the square": "ליב · מהכיכר",
  "RJUKAN / WINTER FESTIVAL": "ריוקאן / פסטיבל החורף",
  "Winter festival": "פסטיבל החורף",
  "Winter festival · Ingrid’s friends": "פסטיבל החורף · החברים של אינגריד",
  "The festival photograph in the square": "תצלום הפסטיבל בכיכר",
  "Rjukan    /    Our winter sun                                       Winter festival":
    "ריוקאן    /    שמש החורף שלנו                                       פסטיבל החורף",

  // ——— Caption bar, buttons and input fields ———
  "Got it": "הבנתי",
  "Enter to save": "לחצו Enter כדי לשמור",
  "Or write your idea and press Enter": "או כתבו את הרעיון שלכם ולחצו Enter",
  "I have another idea…": "יש לי רעיון נוסף…",
  "What I noticed…": "מה ששמתי לב אליו…",
  "Leave": "לצאת",
  "I’ll come back.": "אני אחזור.",
  "I’ll get it.": "אני אביא אותו.",
  "I’ll go and look.": "אני אלך לראות.",
  "I have an idea.": "יש לי רעיון.",
  "I’ll find my own way.": "אמצא את הדרך שלי בעצמי.",
  "I want to sit in the sun a little longer.": "אני רוצה לשבת בשמש עוד קצת.",
  "We are two players.": "אנחנו שני שחקנים.",
  "What am I carrying?": "מה אני נושאת איתי?",
  "What do you remember about today?": "מה זכור לך מהיום?",
  "Thor asked how we could bring daylight down here.":
    "תור שאל איך נוכל להביא לכאן אור שמש.",
  "Let’s get the lanterns ready.": "בואי נכין את הפנסים.",
  "How did Rjukan get its sun back?": "איך ריוקאן קיבלה בחזרה את השמש?",
  "Stay in the square": "להישאר בכיכר",
  "Back to the festival": "חזרה אל הפסטיבל",
  "Put the photograph away": "להחזיר את התצלום למקום",

  // ——— Interaction cues (hotkey letters are stripped by the runtime) ———
  "Switch generator on": "להדליק את הגנרטור",
  "Switch generator off": "לכבות את הגנרטור",
  "Examine the pipe": "לבדוק את הצינור",
  "Shine into pipe": "להאיר לתוך הצינור",
  "Spread the beam": "להרחיב את הקרן",
  "Help the plumber": "לעזור לשרברב",
  "Lantern bench": "עמדת הפנסים",
  "Move candle": "להזיז את הנר",
  "Light torch": "להדליק את הלפיד",
  "H to light your torch. Point it into the pipe with C.":
    "לוחצים H כדי להדליק את הלפיד שלך. מכוונים אותו אל תוך הצינור עם C.",
  "Ride Krossobanen down": "נסיעה ברכבל למטה",
  "Ride Krossobanen up": "נסיעה ברכבל למעלה",
  "Read Gran’s note": "לקרוא את הפתק של סבתא",
  "Look across the valley": "להביט על פני העמק",
  "Look over Vemork": "להביט על ומורק",
  "Look back at the town": "להביט לאחור אל העיירה",

  // ——— Festival story: opening, introduction and the five ideas ———
  "Psst. Ingrid. Up here in the rocks. Two months without direct sun in the square. But look at the bakery lights. Where’s their light coming from?":
    "פסְט... אינגריד! פה למעלה, בין הסלעים. כבר חודשיים אין שמש ישירה בכיכר. אבל תסתכלי על האורות במאפייה. מאיפה מגיע האור שלהם?",
  "I’m Thor, the mountain troll. From my ledge the snow’s so bright it hurts. Down here Astrid’s burning fuel to light the winter festival. Lars and Solveig want a photograph in real sunshine. Can we put daylight in this square without running electric lamps?":
    "אני תור, הטרול מההר. מכאן, על הרכס, השלג בוהק עד שכואבות העיניים. למטה, אסטריד שורפת דלק כדי להאיר את פסטיבל החורף. לארס וסולוי רוצים להצטלם בשמש אמיתית. מה את אומרת, אפשר להביא את אור השמש לכיכר בלי להדליק מנורות?",
  "I’d try the shiny sign by the bakery.": "הייתי מנסה את השלט המבריק ליד המאפייה.",
  "I thought it glowed all by itself. Can you make it shine with the snowmobile parked and the headlight off?":
    "חשבתי שהוא זוהר כולו לבד. תוכלי לגרום לו להאיר כשהמזחלת חונה והפנס שלה כבוי?",
  "Could we send sunshine through a pipe?": "האם נוכל לשלוח אור שמש דרך צינור?",
  "A pipe would reach all the way down here. Hang on. Did you hear that crack by the grocer’s?":
    "צינור יגיע בדיוק עד לכאן למטה. רגע. שמעת את הקול המתבקע אצל בעל המכולת?",
  "I’d make ice lanterns with Lars and Solveig.": "הייתי מכין פנסי קרח עם לארס וסולוי.",
  "Your clear ice, Lars’s cloudy ice and Solveig’s stone pot. One candle to share. Who gets the steps?":
    "הקרח הצלול שלך, הקרח העכור של לארס וסיר האבן של סולוי. נר אחד לחלוק. מי מקבל את המדרגות?",
  "I’d borrow the light up on your mountain.": "הייתי שואל את האור שלמעלה, על ההר שלך.",
  "I’ll watch the square. You turn those big mirrors. If you light my boots instead of the snow, I’ll shout.":
    "אני אשמור על הכיכר. את תסובבי את המראות הגדולות האלה. אם תאירי את המגפיים שלי במקום את השלג, אני אצעק.",
  "I’d ride up to where the sun still shines.": "הייתי נוסע למעלה, לשם שהשמש עדיין מאירה.",
  "Krossobanen! The old cable car climbs right out of my shadow. Watch the window and tell me when the light comes in.":
    "קרוסובאנן! הרכבל הישן מטפס ויוצא מיד מהצל שלי. תסתכלי בחלון ותגידי לי מתי האור נכנס.",
  "I’ll remember that. Let’s see what happens.": "אני אזכור את זה. בואי נראה מה קורה.",

  // ——— Thor’s menu of next steps ———
  "Look at the snow on my ridge, then at the square. How can we bring daylight down here without electric lamps?":
    "תסתכלי על השלג שעל הרכס שלי, ואז על הכיכר. איך נוכל להביא לכאן אור שמש בלי מנורות חשמל?",
  "I remember what you told me. “": "אני זוכר מה שסיפרת לי. “",
  "You said “": "אמרת “",
  "What shall we try next?": "מה ננסה עכשיו?",
  "See everyone in the square": "לראות את כולם בכיכר",
  "What happened to my first idea?": "מה קרה לרעיון הראשון שלי?",
  "I heard something crack by the grocer’s.": "שמעתי משהו מתבקע אצל בעל המכולת.",
  "Where are Lars and Solveig making lanterns?": "איפה לארס וסולוי מכינים את הפנסים?",
  "That sign by the bakery shines without a wire.": "השלט שליד המאפייה מאיר בלי חוט חשמל.",
  "Where does the sunshine stop? I’ll ride Krossobanen.": "איפה אור השמש נפסק? אני אעלה על קרוסובאנן.",
  "Solveig is on the south ridge with her stone.": "סולוי נמצאת על הרכס הדרומי עם האבן שלה.",
  "Lars took his ice over the east bridge.": "לארס לקח את הקרח שלו אל מעבר לגשר המזרחי.",
  "What does this valley run on?": "מאיפה העמק הזה מקבל את האנרגיה שלו?",
  "Come down to the square.": "רדי אל הכיכר.",
  "I want to try something on the ridge.": "אני רוצה לנסות משהו על הרכס.",
  "Show me the old photograph.": "הראי לי את התצלום הישן.",
  "What does the lantern bench still need?": "מה עוד חסר בעמדת הפנסים?",

  // ——— The three locals and their lines ———
  "Ingrid, I promised Lars and Solveig a festival picture in sunshine. Now the generator’s rattling, the grocer’s pipe has burst and the sun’s up there without us.":
    "אינגריד, הבטחתי ללארס ולסולוי תמונת פסטיבל בשמש. ועכשיו הגנרטור מקשקש, הצינור של בעל המכולת התפוצץ, והשמש למעלה בלעדינו.",
  "What’s the pipe got to do with the festival?": "מה הקשר בין הצינור לפסטיבל?",
  "The grocer’s got a whole pipe full of ice. Find where it split and we can save some for your lanterns. Take that vintage torch off the workbench.":
    "לבעל המכולת יש צינור שלם מלא קרח. תמצאי איפה הוא נסדק, ונוכל לשמור קצת קרח לפנסים שלך. קחי את הלפיד העתיק משולחן העבודה.",
  "Ingrid, can you see my shadow? I get one up the slope. Down there I lose it. Same morning. Same sun.":
    "אינגריד, את רואה את הצל שלי? במעלה המדרון יש לי צל. למטה אני מאבד אותו. אותו בוקר. אותה שמש.",
  "Could we bring that sunlight down?": "האם נוכל להוריד את אור השמש הזה למטה?",
  "People here had that idea in 1913. In 1928 they built Krossobanen to carry people up to the sun. We can do the journey backwards. Turn a mirror and listen for where the light lands.":
    "אנשים כאן חשבו על הרעיון הזה כבר ב-1913. ב-1928 הם בנו את קרוסובאנן כדי להעלות אנשים אל השמש. אנחנו יכולים לעשות את המסע הפוך: סובבי מראה והקשיבי לאן האור נוחת.",
  "Lars won’t smile for my camera. Says he’ll do it when I can get his shadow into the picture with him.":
    "לארס לא מוכן לחייך למצלמה שלי. הוא אומר שיעשה את זה כשאצליח להכניס את הצל שלו לתמונה יחד איתו.",
  "Would a lantern help with the picture?": "האם פנס יעזור לתמונה?",
  "Try a candle inside the three shells by the café. I need light on faces without a bright flame in their eyes. Astrid wants to see the steps. We might need two different lanterns.":
    "נסי נר בתוך שלוש הקליפות שליד בית הקפה. אני צריך אור על פנים בלי להבה בהירה מול העיניים. אסטריד רוצה לראות את המדרגות. אולי נצטרך שני פנסים שונים.",
  "Did you see what we salvaged?": "ראית מה הצלחנו להציל?",
  "You lit my way home with the very ice that stopped our water.":
    "הארת לי את הדרך הביתה בדיוק בקרח שעצר את המים שלנו.",
  "Ice from a broken pipe. Wait till Lars sees it. Try each shell with the same candle.":
    "קרח מצינור שבור. חכי עד שלארס יראה את זה. נסי כל קליפה עם אותו נר.",
  "Did Lars smile for you?": "לארס חייך לך?",
  "He did. He says the soft light makes his freckles look like stars.":
    "כן. הוא אומר שהאור הרך גורם לנמשים שלו להיראות כמו כוכבים.",
  "Why did you leave the motors on?": "למה השארת את המנועים דולקים?",
  "The sun moves across the sky. We keep turning the mirrors so the light stays here.":
    "השמש נעה בשמיים. אנחנו ממשיכים לסובב את המראות כדי שהאור יישאר כאן.",
  "I watched you blink those headlights. The arrow vanished! So what will people see when they walk here tonight?":
    "ראיתי אותך מהבהבת באותם הפנסים. החץ נעלם! אז מה יראו האנשים כשילכו לכאן בערב?",
  "You sent a narrow beam round a corner with that little mirror. Could we do the same thing with the sunlight up there?":
    "שלחת קרן צרה סביב פינה עם המראה הקטנה הזאת. אולי נוכל לעשות את אותו דבר עם אור השמש שלמעלה?",
  "That frosted cover made the letters run together. I’d love that soft light on faces. Could you try it with Lars’s ice?":
    "הכיסוי העכור הזה גרם לאותיות להיטשטש. הייתי שמחה לאור רך כזה על פנים. תוכלי לנסות את זה עם הקרח של לארס?",
  "You’ve got ice on your sleeves! The children left their lantern shells by the café. I need to see each step when I carry out the coffee.":
    "יש לך קרח על השרוולים! הילדים השאירו את קליפות הפנסים ליד בית הקפה. אני צריכה לראות כל מדרגה כשאני מוציאה את הקפה.",
  "I can see every freckle and nobody’s squinting. Lars wants a copy for his mum.":
    "אני רואה כל נמש ואף אחד לא מצמצם. לארס רוצה עותק לאמא שלו.",
  "Quick, Ingrid. Come stand in the light before the coffee gets cold.":
    "מהר, אינגריד. בואי לעמוד באור לפני שהקפה מתקרר.",
  "My grandfather took the cable car up for a little winter sun. I just walked into the square.":
    "סבא שלי נסע ברכבל למעלה בשביל קצת שמש חורף. אני פשוט הלכתי אל הכיכר.",
  "Hold still. Your shadow’s in the frame this time.":
    "עמדי בלי לזוז. הצל שלך נמצא בתוך המסגרת הפעם.",
  "I counted the cups twice. Everybody came.": "ספרתי את הכוסות פעמיים. כולם באו.",
  "First the sun on the snow, then the lanterns when it goes. You thought of both.":
    "קודם השמש על השלג, ואחר כך הפנסים כשהיא שוקעת. את חשבת על שניהם.",
  "One picture in daylight, one by candlelight. Which shall I send to Lars?":
    "תמונה אחת באור שמש, ואחת באור נרות. איזו לשלוח ללארס?",

  // ——— The burst pipe at the grocer’s ———
  "The water’s running again. The ice you saved should be enough for two lanterns. Take it over to the café.":
    "המים זורמים שוב. הקרח שהצלת אמור להספיק לשני פנסים. קחי אותו אל בית הקפה.",
  "Find the lantern bench": "מצאי את עמדת הפנסים",
  "Find the torch": "מצאי את הלפיד",
  "That crack came from the grocer’s water pipe. The water froze and expanded. Which joint split? The vintage torch is on your workbench.":
    "הקול הזה בא מצינור המים של בעל המכולת. המים קפאו והתרחבו. איזה חיבור נסדק? הלפיד העתיק נמצא על שולחן העבודה שלך.",
  "All of it reaches the far end.": "כולו מגיע אל הקצה הרחוק.",
  "Some light escapes through the crack.": "קצת אור בורח דרך הסדק.",
  "Hardly any light gets through.": "כמעט שום אור לא עובר.",
  "Before you shine it: a thin beam goes into the pipe. Where will the light end up?":
    "לפני שתאירי: קרן דקה נכנסת אל הצינור. איפה האור יגיע בסוף?",
  "Now you’ll spread the beam wider. Where will the light end up this time?":
    "עכשיו תרחיבי את הקרן. איפה האור יגיע הפעם?",
  "A thin beam. Far end 81, crack 0.": "קרן דקה. קצה רחוק 81, סדק 0.",
  "Far end 63, crack 18! Some rays reached the gap.":
    "קצה רחוק 63, סדק 18! כמה קרניים הגיעו אל החריץ.",
  "What if you spread the beam?": "מה יקרה אם תרחיבי את הקרן?",
  "Can you hold that joint for the plumber?": "תוכלי להחזיק את החיבור בשביל השרברב?",
  "That stripe of light showed me where to fit the sleeve. My clamp’s on the chest by the bridge. Bring it over and you can keep the ice.":
    "פס האור הזה הראה לי איפה להתקין את השרוול. המהדק שלי נמצא על התיבה שליד הגשר. הביאי אותו, ותוכלי להשאיר את הקרח אצלך.",
  "Water’s running. Here, take the ice. Lars and Solveig are waiting by the café.":
    "המים זורמים. הנה, קחי את הקרח. לארס וסולוי מחכים ליד בית הקפה.",
  "My water’s stopped. It froze last night. Can you find the split?":
    "המים שלי הפסיקו לזרום. הצינור קפא בלילה שעבר. תוכלי למצוא את הסדק?",

  // ——— The lantern bench: shells, candle and covers ———
  "We can’t start yet.": "אנחנו עוד לא יכולים להתחיל.",
  "Nearly there.": "כמעט שם.",
  "The bench still needs:": "העמדה עוד צריכה:",
  "Show me the way to {0}": "הראו לי את הדרך אל {0}",
  "Test something on the light stand": "לבדוק משהו בעמדת האור",
  "One candle, three shells: Solveig’s stone, my cloudy ice, Ingrid’s clear ice. Which will put the most light on the path?":
    "נר אחד, שלוש קליפות: האבן של סולוי, הקרח העכור שלי והקרח הצלול של אינגריד. איזו מהן תשלח הכי הרבה אור אל השביל?",
  "Stone": "אבן",
  "Cloudy ice": "קרח עכור",
  "Clear ice": "קרח צלול",
  "stone": "אבן",
  "cloudy ice": "קרח עכור",
  "clear ice": "קרח צלול",
  "I picked stone because it lasts. Oh. The snow behind it’s still dark. Could we use it as a base?":
    "בחרתי אבן כי היא מחזיקה הרבה זמן. אוי. השלג מאחוריה עדיין חשוך. האם נוכל להשתמש בה כבסיס?",
  "Those tiny bubbles hide the flame. Can you still see my mitten? That’s the light I want on faces.":
    "הבועות הקטנות האלה מסתירות את הלהבה. את עדיין רואה את הכפפה שלי? זה האור שאני רוצה על פנים.",
  "I can see the wick through mine. And every ridge in the steps. Gran could walk down these.":
    "דרך הקליפה שלי אני רואה את הפתיל. וגם כל שוליים ובליטה במדרגות. סבתא יכולה לרדת עליהן בשלום.",
  "light units on the path.": "יחידות אור על השביל.",
  "Clear ice lets the most light through. Move the candle with Z to compare the readings.":
    "קרח צלול מעביר את מרב האור. הזיזי את הנר עם Z כדי להשוות את הקריאות.",
  "Compare the shells": "להשוות את הקליפות",
  "Where can we get ice for the other lanterns?": "מאיפה נשיג קרח לפנסים האחרים?",
  "bakery steps": "מדרגות המאפייה",
  "portrait bench": "ספסל הדיוקנים",
  "Try stone at the bakery steps": "לנסות את האבן על מדרגות המאפייה",
  "Try cloudy ice at the bakery steps": "לנסות את הקרח העכור על מדרגות המאפייה",
  "Try clear ice at the bakery steps": "לנסות את הקרח הצלול על מדרגות המאפייה",
  "Try stone at the portrait bench": "לנסות את האבן על ספסל הדיוקנים",
  "Try cloudy ice at the portrait bench": "לנסות את הקרח העכור על ספסל הדיוקנים",
  "Try clear ice at the portrait bench": "לנסות את הקרח הצלול על ספסל הדיוקנים",
  "Look behind the stone. The path’s in shadow, just like this valley.":
    "הביטי מאחורי האבן. השביל בצל, בדיוק כמו העמק הזה.",
  "I still can’t see the last step. Try a shell that lets more light through.":
    "אני עדיין לא רואה את המדרגה האחרונה. נסי קליפה שמעבירה יותר אור.",
  "The flame’s making Lars squint. Can you soften it?":
    "הלהבה גורמת ללארס לעצום עיניים. תוכלי לרכך אותה?",
  "That one works! We need more ice. Try the burst pipe by the grocer’s.":
    "זה עובד! אנחנו צריכים עוד קרח. נסי את הצינור הבוקע אצל בעל המכולת.",
  "Now I can see every step. I’ll bring the coffee.":
    "עכשיו אני רואה כל מדרגה. אני אביא את הקפה.",
  "That’s it. Soft light right across his cheeks. Thank you.":
    "זה בדיוק זה. אור רק על כל הלחיים שלו. תודה.",
  "Move the candle to the next shell · Z": "להזיז את הנר אל הקליפה הבאה · Z",
  "Why is it still dark at noon?": "למה עדיין חושך בצהריים?",
  "Remember the shadow behind Solveig’s stone? Look up. We live behind a much bigger stone.":
    "זוכרת את הצל מאחורי האבן של סולוי? הביטי למעלה. אנחנו גרים מאחורי אבק הרבה יותר גדולה.",
  "Clear ice 86, cloudy ice 43, stone 0. You guessed:":
    "קרח צלול 86, קרח עכור 43, אבן 0. ניחשתם:",
  "Which shell suits the steps, and which suits faces?":
    "איזו קליפה מתאימה למדרגות, ואיזו מתאימה לפנים?",
  "We’re missing things for the lanterns. The light stand next to me tests anything you find.":
    "חסרים לנו דברים לפנסים. עמדת האור שלידי בודקת כל דבר שתמצאי.",
  "One candle, three shells. Can you light the steps and give Liv a soft glow for her portraits?":
    "נר אחד, שלוש קליפות. תוכלי להאיר את המדרגות ולתת לליב אור רך לדיוקנאות שלה?",

  // ——— Ridge mirrors and the tracking motors ———
  "West beam on ": "קרן המראה המערבית נוחתת על",
  "Centre beam on ": "קרן המראה המרכזית נוחתת על",
  "East beam on ": "קרן המראה המזרחית נוחתת על",
  "the bakery wall": "קיר המאפייה",
  "the bridge rail": "מעקה הגשר",
  "the riverbank": "גדת הנהר",
  "the café roof": "גג בית הקפה",
  "the lamp trail": "שביל הפנסים",
  "the empty road": "הכביש הריק",
  "the square": "הכיכר",
  "I can see my shadow!": "אני רואה את הצל שלי!",
  "Is that above or below the square?": "זה מעל הכיכר או מתחתיה?",
  "Try lifting it.": "נסי להרים אותה.",
  "Aim a little lower.": "כווני קצת יותר למטה.",
  "There! All three patches met. Now watch the snow. The sun keeps moving. If we leave these panels still, where will the light be when Liv gets here?":
    "שם! שלושת כתמי האור נפגשו. עכשיו צפו בשלג. השמש ממשיכה לזוז. אם נשאיר את הלוחות האלה במקום, איפה יהיה האור כשליב תגיע לכאן?",
  "Leave them still and watch.": "להשאיר אותן במקום ולצפות.",
  "Let the motors follow the sun.": "לתת למנועים לעקוב אחרי השמש.",
  "Look through my camera. The sun’s moving. Will the light stay in the circle?":
    "הביטי דרך המצלמה שלי. השמש זזה. האם האור יישאר בתוך העיגול?",
  "Ingrid, I can see the stitching on Lars’s hat! The patch is staying on the circle. Come down. I want you in this picture too.":
    "אינגריד, אני רואה את התפרים על הכובע של לארס! כתם האור נשאר על העיגול. רדי למטה. אני רוצה גם אותך בתמונה.",
  "The light’s slipping away from my boots. Can you make the mirrors follow the sun?":
    "האור בורח מהמגפיים שלי. תוכלו לגרום למראות לעקוב אחרי השמש?",
  "There go the lights over the square. My lantern’s still burning. Where does its light come from?":
    "הנה האורות מעל הכיכר כבים. הפנס שלי עדיין דולק. מאיפה האור שלו מגיע?",
  "There they are! The generator needs fuel again. Can we bring daylight down here without those bulbs?":
    "הנה הם! הגנרטור שוב צריך דלק. האם נוכל להביא לכאן אור שמש בלי הנורות האלה?",
  "That yellow machine is humming. What will go dark if you stop it?":
    "המכונה הצהובה הזאת מזמזמת. מה יתחשך אם תעצרי אותה?",

  // ——— Ingrid’s journal and reflection ———
  "My idea was “": "הרעיון שלי היה “",
  "I followed the light to": "עקבתי אחרי האור אל",
  "place in the valley.": "מקום בעמק.",
  "places in the valley.": "מקומות בעמק.",
  "Three mirrors on the north ridge brought sunlight to the square. Their motors follow the sun. What changed your mind, or made you more sure?":
    "שלוש מראות על הרכס הצפוני הביאו אור שמש אל הכיכר. המנועים שלהן עוקבים אחרי השמש. מה שינה את דעתך, או חיזק אותה?",
  "The light came through the split. It needed a straight path.":
    "האור עבר דרך הסדק. הוא היה זקוק לדרך ישרה.",
  "The split showed me the path of the light.": "הסדק הראה לי את נתיב האור.",
  "The stone cast a shadow, just like the mountain.": "האבן הטילה צל, בדיוק כמו ההר.",
  "The stone helped me see why the valley was shaded.":
    "האבן עזרה לי להבין למה העמק מוצל.",
  "The sign went dark without the beam. Mirrors need a source too.":
    "השלט התחשך בלי הקרן. גם למראות צריך מקור אור.",
  "I tried the reflector with the beam off.": "ניסיתי את מחזיר האור כשהקרן כבויה.",
  "From the cable car I saw the shadow end. The sun was above us all along.":
    "מהרכבל ראיתי איפה הצל מסתיים. השמש הייתה מעלינו כל הזמן.",
  "The sun was there all along. The mountain hides it.":
    "השמש הייתה שם כל הזמן. ההר מסתיר אותה.",
  "Moving Solveig’s stone moved its shadow. The mountain is our stone.":
    "כשהזזתי את האבן של סולוי, זז גם הצל שלה. ההר הוא האבן שלנו.",
  "The mountain casts a shadow on the town like Solveig’s stone.":
    "ההר מטיל צל על העיירה בדיוק כמו האבן של סולוי.",
  "Lars’s thick ice spread the light but made it dimmer.":
    "הקרח העבה של לארס פיזר את האור אבל גם החשיך אותו.",
  "Spreading light out made it dimmer.": "פיזור האור החשיך אותו.",
  "The steep mountains give us power and take our sun.":
    "ההרים התלולים נותנים לנו חשמל ולוקחים מאיתנו את השמש.",
  "The valley that powers Vemork is too steep for winter sun.":
    "העמק שמזין את ומורק בחשמל תלול מדי בשביל שמש חורף.",
  "The patch moved. The mirrors have to follow the sun.":
    "כתם האור זז. המראות חייבות לעקוב אחרי השמש.",
  "I think the mirrors need to turn as the sun moves.":
    "אני חושבת שהמראות צריכות להסתובב כשהשמש זזה.",
  "The mirrors have to follow the sun.": "המראות חייבות לעקוב אחרי השמש.",

  // ——— The festival gathering and the history page ———
  "Lars and Solveig ran all the way down from the ridge and the river for this. ":
    "לארס וסולוי רצו כל הדרך מהרכס ומהנהר בשביל הרגע הזה.",
  "Look down, Ingrid. Three neighbours, all squinting at once. And look at those little lanterns. When the sun slips behind the ridge tonight, I’ll still be able to find my way home.":
    "הביטי למטה, אינגריד. שלושה שכנים, כולם מצמצמים עיניים בבת אחת. ותסתכלי על הפנסונים הקטנים. כשהשמש תרד הערב מאחורי הרכס, אני עדיין אצליח למצוא את הדרך הביתה.",
  "There’s our patch of sunlight. Liv set the timer and ran into the picture! But the ridge will take the sun again. Will you help Lars and Solveig light the steps and the portrait bench for tonight?":
    "הנה כתם אור השמש שלנו. ליב כיוונה את הטיימר ורצה לתוך התמונה! אבל הרכס ייקח את השמש בחזרה. תעזרי ללארס ולסולוי להאיר את המדרגות ואת ספסל הדיוקנים להערב?",
  "1913. Someone here proposed putting a mirror on the mountain. In 1928 the Krossobanen cable car took people up to the light. In 2013 three tracking mirrors finally sent sunlight down to the square. Imagine waiting a hundred winters for this picture.":
    "1913. מישהו כאן הציע להציב מראה על ההר. ב-1928 הרכבל קרוסובאנן העלה אנשים אל האור. ב-2013 שלוש מראות עוקבות סוף סוף שלחו אור שמש אל הכיכר. דמיינו לעצמכם מאה חורפים של המתנה לתמונה הזאת.",
  "Ingrid — {0}": "אינגריד — {0}",

  // ——— Valley discoveries (festival.json) ———
  "You rode out of my shadow! The sun never left Rjukan. It’s just sitting on top of my mountain.":
    "יצאת מהצל שלי! השמש אף פעם לא עזבה את ריוקאן. היא פשוט יושבת למעלה, על ההר שלי.",
  "Still shade? Ride again and watch the window near the top.":
    "עדיין בצל? סעי שוב וצפו בחלון ליד הפסגה.",
  "A little stone throws a shadow on the snow. My mountain throws one on your whole town.":
    "אבן קטנה מטילה צל על השלג. ההר שלי מטיל צל על העיירה שלכם כולה.",
  "Thick ice spreads the light but dims it. Remember that when you choose shells for the festival.":
    "קרח עבה מפזר את האור אבל גם מעמעם אותו. זכרי את זה כשתבחרי קליפות לפסטיבל.",
  "The same steep mountains that drop the water for Vemork also hide the winter sun.":
    "אותם הרים תלולים שמורידים את המים בשביל ומורק מסתירים גם את שמש החורף.",
  "See how my ridge stands between the sun and the square? Now look up at the mirror ledge.":
    "רואה איך הרכס שלי עומד בין השמש לכיכר? עכשיו הביטי למעלה, אל מדף המראות.",

  // ——— Destination markers (festival.json places) ———
  "Grocer’s broken water pipe": "צינור המים השבור של בעל המכולת",
  "Festival lantern bench": "עמדת הפנסים של הפסטיבל",
  "Vintage torch at the light bench": "הלפיד העתיק ליד שולחן האור",
  "Clamp by the bridge": "מהדק ליד הגשר",
  "North ridge mirrors": "המראות על הרכס הצפוני",
  "Meet in the sun": "להיפגש בשמש",
  "Bakery reflector": "מחזיר האור של המאפייה",
  "Krossobanen cable car": "הרכבל קרוסובאנן",
  "Lars on the east bank": "לארס על הגדה המזרחית",
  "Solveig on the south ridge": "סולוי על הרכס הדרומי",
  "Lookout over the town": "נקודת תצפית על העיירה",
  "Yellow generator by the bakery": "הגנרטור הצהוב ליד המאפייה",

  // ——— Krossobanen, the cable car ———
  "Brake and press F to board on foot.": "עצרו ולחצו F כדי לעלות ברגל.",
  "Stop and dismount with F.": "עצרו ורדו מהמזחלת עם F.",
  "Krossobanen ↑": "קרוסובאנן ↑",
  "Krossobanen ↓": "קרוסובאנן ↓",
  "Sunlight recorded": "אור השמש תועד",
  "Shadow recorded": "הצל תועד",
  "Mark sunlight on the rail": "סימון אור שמש על הפס",
  "Arrive": "הגעה",
  "The rail caught light above the valley shadow.":
    "על הפס הופיע אור מעל קו הצל של העמק.",
  "That was shade. Compare the rail on your return.":
    "זה היה צל. השוו את הפס בדרך חזרה.",

  // ——— Solveig’s shadow clock and Lars’s ice lantern ———
  "Shadow clock": "שעון צל",
  "Ice lantern": "פנס קרח",
  "Winter festival / South ridge": "פסטיבל החורף / הרכס הדרומי",
  "Winter festival / East crossing": "פסטיבל החורף / המעבר המזרחי",
  "East crossing": "המעבר המזרחי",
  "The sunshine keeps sliding off my stone. I’m making a shadow clock. Can you get the tip of the shadow to touch the brass peg?":
    "אור השמש ממשיך להחליק מהאבן שלי. אני מכינה שעון צל. תוכלי לגרום לקצה הצל לגעת ביתד הפליז?",
  "My ice is full of bubbles. I need to spread light to the last peg, and still have enough to read the names on our festival invitations.":
    "הקרח שלי מלא בועות. אני צריך לפזר אור עד היתד האחרונה, ושעדיין יישאר מספיק אור כדי לקרוא את השמות על הזמנות הפסטיבל שלנו.",
  "Move the stone farther from the lamp.": "להרחיק את האבן מהמנורה.",
  "Bring the stone closer.": "לקרב את האבן.",
  "I think the shadow stays put.": "אני חושבת שהצל נשאר במקום.",
  "Let me try it.": "תנו לי לנסות.",
  "Try thicker ice.": "לנסות קרח עבה יותר.",
  "Try thinner ice.": "לנסות קרח דק יותר.",
  "I think only the brightness changes.": "אני חושבת שרק הבהירות משתנה.",
  "Solveig · south ridge / Shadow clock": "סולוי · הרכס הדרומי / שעון צל",
  "Lars · east bank / Ice lantern": "לארס · הגדה המזרחית / פנס קרח",
  "Move the stone until the shadow ends at the peg, 1.36 m away.":
    "הזיזו את האבן עד שקצה הצל מגיע אל היתד, במרחק 1.36 מ׳.",
  "Reach the 1.36 m peg and keep at least 34 light units for reading.":
    "הגיעו אל היתד שבמרחק 1.36 מ׳ ושמרו על לפחות 34 יחידות אור לקריאה.",
  "Stone position": "מיקום האבן",
  "Ice thickness": "עובי הקרח",
  "Test with {0}": "בדיקה עם {0}",
  "Test with Solveig": "בדיקה עם סולוי",
  "Test with Lars": "בדיקה עם לארס",
  "Shadow tip": "קצה הצל",
  "Light radius": "רדיוס האור",
  "units": "יחידות אור",
  "Last time {0} m. {1}": "בפעם הקודמת {0} מ׳. {1}",
  "Solveig — Right on the peg! The mountain casts a shadow across town like my stone. Go see what Lars did with ice.":
    "סולוי — בדיוק על היתד! ההר מטיל צל על העיירה בדיוק כמו האבן שלי. לכו לראות מה לארס עשה עם הקרח.",
  "Lars — I can read every name! Try that soft glow for Liv’s portrait by the café.":
    "לארס — אני מצליח לקרוא כל שם! נסו את הזוהר הרך הזה לדיוקן של ליב ליד בית הקפה.",
  "It stops short. Which way did the tip move?": "הצל נעצר לפני היתד. לאיזה כיוון זז הקצה?",
  "We passed the peg. Try a smaller change.": "עברנו את היתד. נסו שינוי קטן יותר.",
  "Now the light reaches me, but I can’t read the names.":
    "עכשיו האור מגיע אליי, אבל אני לא מצליח לקרוא את השמות.",
  "The page is bright up close. How can we spread light farther?":
    "הדף בהיר מקרוב. איך אפשר לפזר את האור למרחק גדול יותר?",

  // ——— Notes and sights around the valley ———
  "Ingrid, I left the candle burning. Lars has taken his cloudy ice across the east bridge. Solveig took her stone up the southern ridge. Which one will leave a shadow? — Gran":
    "אינגריד, השארתי את הנר דולק. לארס לקח את הקרח העכור שלו מעבר לגשר המזרחי. סולוי לקחה את האבן שלה אל הרכס הדרומי. איזה מהם יטיל צל? — סבתא",
  "Water falls hundreds of metres from the plateau to the turbines here. In 1911 this was the biggest power station in the world, and the town grew around it. The steep valley that makes the waterfall also keeps the winter sun off the square.":
    "מים נופלים מאות מטרים מהרמה אל הטורבינות שכאן. ב-1911 זו הייתה תחנת הכוח הגדולה בעולם, והעיירה צמחה סביבה. העמק התלול שיוצר את מפל המים הוא גם זה שמרחיק את שמש החורף מהכיכר.",
  "Turn around. The square sits deep in the valley. The sun is low in winter, and the ridge to the south stands in its way. Up here, behind you, the mirror ledge is in sunlight.":
    "הביטו לאחור. הכיכר יושבת עמוק בתוך העמק. השמש נמוכה בחורף, והרכס שמדרום חוסם את דרכה. למעלה כאן, מאחוריכם, מדף המראות מוצף אור שמש.",
  "Look across the rooftops. From up here the mirror ledge catches daylight while the square stays in shade. Solveig has a way to make a mountain small enough to move.":
    "הביטו מעל הגגות. מכאן מלמעלה מדף המראות תופס אור שמש, בזמן שהכיכר נשארת בצל. לסולוי יש דרך להקטין הר עד שאפשר להזיז אותו.",

  // ——— The valley map and route planner ———
  "Valley map": "מפת העמק",
  "Open valley map (O)": "פתיחת מפת העמק (O)",
  "Select a destination on the map": "בחרו יעד במפה",
  "Telemark / Norway": "טלמרק / נורווגיה",
  "Rjukan valley": "עמק ריוקאן",
  "Valley": "העמק",
  "Town": "העיירה",
  "People": "אנשים",
  "Supplies": "ציוד",
  "NORTH LEDGE": "המדף הצפוני",
  "MÅNA": "מונה",
  "Snow marker": "סמן שלג",
  "A place you marked in the valley.": "מקום שסימנתם בעמק.",
  "Mark route": "סימון המסלול",
  "Clear route": "ניקוי המסלול",
  "Walk": "הליכה",
  "Walk · {0} m": "הליכה · {0} מ׳",
  "{0} m": "{0} מ׳",
  "Dismount to walk": "רדו מהמזחלת כדי ללכת",
  "Packed": "ארוז",
  "Here": "כאן",
  "Very close": "קרוב מאוד",
  "Nearby": "בקרבת מקום",
  "A short walk": "הליכה קצרה",
  "Far away": "רחוק",
  "Arrived": "הגעתם",
  "Arrived · {0}": "הגעתם · {0}",
  "Walking": "בהליכה",
  "Route": "מסלול",
  "Walking to {0}": "הולכים אל {0}",
  "WASD to take over": "WASD כדי לקחת שליטה",
  "Path blocked": "הדרך חסומה",
  "to reroute": "לחישוב מסלול חדש",
  "Find it": "מוצאים אותו",
  "Press G to pack it.": "לוחצים על G כדי לארוז אותו.",
  "Find {0} and press E to talk. This marker follows their daily walk.":
    "מוצאים את {0} ולוחצים E כדי לדבר. הסמן הזה עוקב אחרי הטיול היומי שלהם.",
  "V packs a spare can on foot. Stop the sled here to refill directly.":
    "לוחצים V כדי לארוז בפחית דלק עודפת ברגל. עוצרים את המזחלת כאן כדי לתדלק ישירות.",
  "Hotel fuel": "דלק ליד המלון",
  "North bank fuel": "דלק בגדה הצפונית",
  "Lookout fuel": "דלק בנקודת התצפית",
  "Summit fuel": "דלק בפסגה",
  "north": "צפון",
  "north-east": "צפון-מזרח",
  "east": "מזרח",
  "south-east": "דרום-מזרח",
  "south": "דרום",
  "south-west": "דרום-מערב",
  "west": "מערב",
  "north-west": "צפון-מערב",
  "east bank": "הגדה המזרחית",

  // ——— Stations (stations.json) ———
  "Krossobanen · top": "קרוסובאנן · התחנה העליונה",
  "Cable car · base": "רכבל · התחנה התחתונה",
  "North bank": "הגדה הצפונית",
  "West bridge": "הגשר המערבי",
  "East bridge": "הגשר המזרחי",
  "Grocer’s pipe": "הצינור של בעל המכולת",
  "Ingrid’s home": "הבית של אינגריד",
  "Lars · east bank": "לארס · הגדה המזרחית",
  "Solveig · south ridge": "סולוי · הרכס הדרומי",
  "Main bridge": "הגשר הראשי",
  "Light bench": "שולחן האור",
  "Generator": "הגנרטור",
  "Bakery": "המאפייה",
  "Café": "בית הקפה",
  "Hotel": "המלון",
  "Bakery turn": "הפנייה למאפייה",
  "Måna crossing": "חציית המונה",
  "North fork": "מזלג השבילים הצפוני",
  "Bridge lamp": "פנס הגשר",
  "Portrait lamp": "פנס הדיוקנים",
  "The three panels on the north ledge. E tilts a mirror. Try the tracking motors when the patches meet.":
    "שלושת הלוחות על המדף הצפוני. לוחצים E כדי להטות מראה. נסו את מנועי המעקב כשכתמי האור נפגשים.",
  "Walk east to the mirrors or ride the cable car down to the river. E to board on foot.":
    "הולכים מזרחה אל המראות או נוסעים ברכבל למטה אל הנהר. לוחצים E כדי לעלות ברגל.",
  "Turn back towards the square. E: from here the ridge hides the sky above the town.":
    "מביטים בחזרה אל הכיכר. E: מכאן הרכס מסתיר את השמיים מעל העיירה.",
  "Vemork power hall. E at the overlook: where does this valley get its energy, and why is it so steep?":
    "תחנת הכוח של ומורק. E בנקודת התצפית: מאיפה העמק הזה מקבל את האנרגיה שלו, ולמה הוא כל כך תלול?",
  "Take the west bridge. E boards the cabin on foot. Watch for the moment it leaves the shadow.":
    "עוברים בגשר המערבי. לוחצים E כדי לעלות לתא ברגל. צפו ברגע שבו הוא יוצא מהצל.",
  "Across the Måna. Follow the lamps to the mirror ledge or turn west for the cable car.":
    "מעבר למונה. עוקבים אחרי הפנסים אל מדף המראות, או פונים מערבה אל הרכבל.",
  "Cross here for Krossobanen and Vemork.": "עוברים כאן בדרך אל קרוסובאנן ואל ומורק.",
  "The far crossing behind the café. Lars is testing his ice on the north bank.":
    "המעבר הרחוק מאחורי בית הקפה. לארס בודק את הקרח שלו על הגדה הצפונית.",
  "Bring the torch and clamp. E tests the crack. Save the ice for the festival.":
    "מביאים את הלפיד ואת המהדק. לוחצים E כדי לבדוק את הסדק. שומרים את הקרח לפסטיבל.",
  "The white circle marks the festival photograph. Bring daylight here from the north ledge.":
    "העיגול הלבן מסמן את תצלום הפסטיבל. מביאים לכאן אור שמש מהמדף הצפוני.",
  "The candle window on the bookshop side of town. E reads Gran’s note on the sill.":
    "חלון הנר בצד של חנות הספרים בעיירה. לוחצים E כדי לקרוא את הפתק של סבתא על אדן החלון.",
  "Walk through the gap between the houses south of the square and up the slope. E to look back at the town.":
    "עוברים בפתח שבין הבתים מדרום לכיכר ועולים במדרון. לוחצים E כדי להביט לאחור אל העיירה.",
  "Lars is testing how thick his cloudy ice should be. Cross the east bridge.":
    "לארס בודק כמה עבה צריך להיות הקרח העכור שלו. עוברים בגשר המזרחי.",
  "Solveig has built a shadow clock with her stone on the south ridge.":
    "סולוי בנתה שעון צל עם האבן שלה על הרכס הדרומי.",
  "The direct route to the trail, straight through the square.":
    "הדרך הישירה אל השביל, ישר דרך הכיכר.",
  "L opens the light bench. Try a prediction or help Liv thaw the case.":
    "לוחצים L כדי לפתוח את שולחן האור. מנסים חיזוי או עוזרים לליב להפשיר את הקופסה.",
  "Z moves the candle. E tries a shell on the steps or by the portrait bench.":
    "לוחצים Z כדי להזיז את הנר. לוחצים E כדי לנסות קליפה על המדרגות או ליד ספסל הדיוקנים.",
  "E switches the festival lights on and off. What stays lit?":
    "לוחצים E כדי להדליק ולכבות את אורות הפסטיבל. מה נשאר דולק?",
  "Meet Astrid or inspect the lamp at the steps with Q.":
    "פוגשים את אסטריד או בודקים עם Q את הפנס שעל המדרגות.",
  "Find Liv’s exhibition here after returning her photograph.":
    "מוצאים כאן את התערוכה של ליב אחרי שמחזירים לה את התצלום.",
  "Fuel nearby and a place to rest through Dispatch.":
    "דלק בקרבת מקום ומקום לנוח דרך לוח המשימות.",
  "X calls Astrid. Compare the arrow with and without a beam.":
    "לוחצים X כדי לקרוא לאסטריד. משווים את החץ עם קרן ובלי קרן.",
  "Aim into the tube. Z changes the setup and P records a reading.":
    "מכוונים אל תוך הצינורית. לוחצים Z כדי לשנות את ההכנה ו-P כדי לתעד קריאה.",
  "Help Liv choose a clear cover at the trail fork.":
    "עוזרים לליב לבחור כיסוי צלול במזלג השבילים.",
  "Q inspects the bridge fitting. Ask Eirik about the repair.":
    "לוחצים Q כדי לבדוק את התקן שעל הגשר. שואלים את אייריק על התיקון.",
  "Q inspects Liv’s portrait light.":
    "לוחצים Q כדי לבדוק את אור הדיוקנים של ליב.",
};
