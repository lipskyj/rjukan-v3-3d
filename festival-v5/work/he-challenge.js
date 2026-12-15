// Hebrew (child-friendly) translation catalog for:
//   game.js lines 5229–end (challenge HUD, Thor idea questions, mastery/evidence view,
//   the light-stand world module, pair mode), challenge.json, light.json,
//   evidence.json and assessment.mjs.
// Maps exact English visible strings/fragments to Hebrew. Patterns may use {0}, {1}…
// placeholders for variable parts (numbers, names, clock readings, object names).
// Names follow the agreed glossary: אינגריד, תור, ריוקאן, הכיכר, שעות האור,
// עמדת האור (light stand), רכבל (cable car).
export default {
  // ---- Shared names and speakers ----
  "Thor": "תור",
  "Eirik": "אייריק",
  "Lars": "לארס",
  "Solveig": "סולווי",
  "Rjukan Festival v5": "פסטיבל ריוקאן v5",
  "Thor, the mountain troll": "תור, הטרול מההר",
  "Test three ideas about light and take your diary to Eirik.": "בדקו שלושה רעיונות על אור והביאו את היומן לאייריק.",
  "Press E at each mirror. Turn and tilt it until its patch is inside the square. Then leave the mirrors still and watch what happens.": "לחצו E ליד כל מראה. סובבו והטו אותה עד שכתם האור יגיע לכיכר. אחר כך השאירו את המראות במקומן וצפו במה שקורה.",
  "Talk to Eirik at the trail to check your diary.": "דברו עם אייריק ליד השביל כדי לבדוק את היומן.",
  "Think about your test. What is the difference between a candle and a reflector?": "חשבו על הבדיקה שלכם. מה ההבדל בין נר למחזיר אור?",
  "How do you know? Show me a diary explanation for each idea, enough evidence, and an answer from a new setup.": "איך אתם יודעים? הראו לי הסבר ביומן לכל רעיון, מספיק ראיות ותשובה מניסוי חדש.",
  "Which test did you actually see? Choose it to save your explanation in the diary.": "איזו בדיקה ראיתם בעצמכם? בחרו בה כדי לשמור את ההסבר ביומן.",
  "Diary insight saved. Your explanation now points to something you saw.": "התובנה נשמרה ביומן. ההסבר שלכם מבוסס עכשיו על משהו שראיתם.",
  "Save this explanation with an observation": "שמרו את ההסבר הזה עם תצפית",
  "My evidence-backed insights": "התובנות שלי והראיות להן",
  "Investigate the valley · Talk to Eirik": "חקרו את העמק · דברו עם אייריק",
  "Check the ridge gate": "בדקו את שער הרכס",
  "Aim mirror": "כוונו מראה",
  "Tracking motors": "מנועי עקיבה",
  "Turn left": "סובבו שמאלה",
  "Turn right": "סובבו ימינה",
  "Tilt up": "הטו למעלה",
  "Tilt down": "הטו למטה",
  "Patch on target.": "כתם האור על המטרה.",
  "Patch is left of the square.": "כתם האור משמאל לכיכר.",
  "Patch is right of the square.": "כתם האור מימין לכיכר.",
  "Patch is beyond the square.": "כתם האור מעבר לכיכר.",
  "Patch is short of the square.": "כתם האור לא מגיע עד לכיכר.",
  "Compare fixed mirrors with tracking": "השוו מראות נייחות למראות שעוקבות אחרי השמש",
  "The trail and cable car are open. Aim the three mirrors so their patches meet in the square.": "השביל והרכבל פתוחים. כוונו את שלוש המראות כך שכתמי האור ייפגשו בכיכר.",
  "Move this mirror left or right, then tilt it up or down. Bring the golden patch inside the square marker.": "סובבו את המראה שמאלה או ימינה, ואז הטו אותה למעלה או למטה. הביאו את כתם האור הזהוב אל תוך סימון הכיכר.",
  "This patch is on the square. Adjust another mirror, or compare fixed mirrors with tracking.": "כתם האור על הכיכר. כוונו מראה נוספת, או השוו מראות נייחות למראות שעוקבות אחרי השמש.",
  "Show me the trail": "הראו לי את השביל",
  "Try Eirik’s toolbox test": "נסו את ניסוי ארגז הכלים של אייריק",
  "Check my diary with Eirik": "בדקו את היומן שלי עם אייריק",
  "Compare three pipes": "השוו שלושה צינורות",
  "Straight pipe": "צינור ישר",
  "Offset pipe": "צינור מוסת",
  "Right-angle pipe": "צינור בזווית ישרה",
  "Back to the pipes": "חזרו לצינורות",
  "Test a narrow beam": "בדקו קרן צרה",
  "Test a wide beam": "בדקו קרן רחבה",
  "Slide a card into the pipe": "הכניסו כרטיס לצינור",
  "Remove the card": "הסירו את הכרטיס",
  "I covered the test lamp and checked what happened to my object.": "כיסיתי את מנורת הבדיקה וראיתי מה קרה לחפץ שלי.",
  "I moved an object out of the beam and checked the screen.": "הזזתי חפץ אל מחוץ לקרן ובדקתי את המסך.",
  "I tested how much light a sample let through.": "בדקתי כמה אור החומר שבדקתי מעביר.",

  // ---- Challenge HUD (the lighthouse bar) ----
  "Light the square before dusk": "האירו את הכיכר לפני הדמדומים",
  "☀  Light the square before dusk": "☀  האירו את הכיכר לפני הדמדומים",
  "What should I do next?": "מה כדאי לעשות עכשיו?",
  "Time until dusk": "הזמן שנותר עד הדמדומים",
  "Hint": "רמז",
  "Steps": "צעדים",
  "Spoken dialogue on or off": "הדיבור המוקרא דלוק או כבוי",
  "Voice on": "דיבור דלוק",
  "Voice off": "דיבור כבוי",
  "✓ Lit": "✓ מואר",
  "You won · The square is lit.": "ניצחתם · הכיכר מוארת.",
  " of 3 explained · Next: ": " מתוך 3 הוסברו · הבא: ",
  "The mirrors follow the sun and the square is lit.": "המראות עוקבות אחרי השמש והכיכר מוארת.",
  "◆  Mirrors": "◆  מראות",
  "Sources": "מקורות",
  "Straight lines": "קווים ישרים",
  "Materials": "חומרים",
  "Idea ": "רעיון ",
  "Idea {0} of 3 · ": "רעיון {0} מתוך 3 · ",
  "Idea {0}  ·  ": "רעיון {0}  ·  ",
  "Answer reviewed · ": "התשובה נבדקה · ",
  "You haven’t found this one yet. ": "עוד לא מצאתם את הרעיון הזה. ",
  "You know all 3 ideas. ": "אתם יודעים את כל שלושת הרעיונות. ",
  " You know ": " אתם יודעים ",
  "   You know ": "   אתם יודעים ",
  " of 3 ideas.": " מתוך 3 הרעיונות.",
  " of 3.": " מתוך 3.",
  "I can explain idea ": "אני יכולה להסביר רעיון ",
  "I can explain idea {0}: {1}.": "אני יכולה להסביר רעיון {0}: {1}.",
  "sources and reflectors": "מקורות אור ומחזירי אור",
  "light travels straight": "האור נע בקו ישר",
  "clear, cloudy, solid": "שקוף, שקוף למחצה, אטום",
  "Find new evidence at the light stand": "אמצא ראיות חדשות בעמדת האור",
  "Now the mirrors!": "עכשיו המראות!",
  "What’s the next idea?": "מה הרעיון הבא?",
  "Show me the next idea.": "הראו לי את הרעיון הבא.",
  "Show me the way.": "הראו לי את הדרך.",
  "Show me the way to the mirrors.": "הראו לי את הדרך אל המראות.",
  "What have I shown so far?": "מה הצגתי עד עכשיו?",
  "Back to the valley": "חזרה לעמק",
  "Take me to the light stand": "קחו אותי אל עמדת האור",
  "Stay by the mirrors": "להישאר ליד המראות",
  "What am I missing?": "מה חסר לי?",
  " + practice bonus": " + בונוס תרגול",
  "Extra daylight for experimenting": "שעות אור נוספות על התנסות",

  // ---- challenge.json ----
  "Learn 3 ideas about light. Then build the mirror solution on the north ridge.":
    "למדו שלושה רעיונות על האור. ואז בנו את פתרון המראות על הרכס הצפוני.",
  // Idea 1 — sources and reflectors
  "Sources and reflectors": "מקורות אור ומחזירי אור",
  "Some things make light. Others only send light back.":
    "יש דברים שיוצרים אור. אחרים רק מחזירים אור.",
  "You saw what goes dark and what stays lit. Press I and tell me what that means.":
    "ראיתם מה מתחשך ומה נשאר דלוק. לחצו I וספרו לי מה זה אומר.",
  "The lantern kept burning when the generator stopped. The road sign goes dark with no beam on it. What is the difference?":
    "הפנס המשיך לבעור כשהגנרטור נעצר. שלט הדרכים מתחשך כשאין עליו קרן אור. מה ההבדל?",
  "The candle makes light. The sign only sends light back.":
    "הנר יוצר אור. השלט רק מחזיר אור.",
  "The sign makes light, but only at night.":
    "השלט יוצר אור, אבל רק בלילה.",
  "Both make their own light.": "שניהם יוצרים אור משלהם.",
  "Yes! A candle is a light source. A sign, the moon and a mirror only return light that reaches them.":
    "כן! הנר הוא מקור אור. שלט, הירח ומראה רק מחזירים את האור שמגיע אליהם.",
  "A candle is a light source. A sign, the moon and a mirror only return light that reaches them.":
    "הנר הוא מקור אור. שלט, הירח ומראה רק מחזירים את האור שמגיע אליהם.",
  "Not quite. Stop the yellow generator by the bakery and watch what stays lit.":
    "לא בדיוק. עצרו את הגנרטור הצהוב ליד המאפייה וראו מה נשאר דלוק.",
  "Go to the yellow generator by the bakery.":
    "לכו אל הגנרטור הצהוב ליד המאפייה.",
  "Stand next to it and press E to switch it off. Watch the string lights and the lantern.":
    "עמדו לידו ולחצו E כדי לכבות אותו. הביטו בשרשראות האורות ובפנס.",
  "Things that stay lit make their own light. Things that go dark were only being lit.":
    "דברים שנשארים דלוקים יוצרים אור משלהם. דברים שמתחשכים רק הוארו מבחוץ.",
  "Bring something shiny or glowing to the light stand by the café. Cover the lamp and guess what happens.":
    "הביאו משהו מבריק או זוהר אל עמדת האור ליד בית הקפה. כסו את המנורה ונחשו מה יקרה.",
  // Idea 2 — light travels straight
  "Light travels straight": "האור נע בקו ישר",
  "Light travels in straight lines. It does not bend around things.":
    "האור נע בקווים ישרים. הוא לא מתעקם סביב דברים.",
  "You watched where the light went. Press I and tell me how light travels.":
    "צפיתם לאן האור הלך. לחצו I וספרו לי איך האור נע.",
  "The sun is shining on my ridge right now. Why doesn’t that light reach the square?":
    "השמש זורחת עכשיו על הרכס שלי. למה האור הזה לא מגיע אל הכיכר?",
  "Light travels straight, and the mountain is in its way.":
    "האור נע בקו ישר, וההר חוסם את דרכו.",
  "The sun is too weak in winter.": "השמש חלשה מדי בחורף.",
  "Light bends up and over the town.": "האור מתעקם מעל העיירה.",
  "Yes! Light goes straight. A stronger sun would not help. The problem is the direction.":
    "כן! האור הולך ישר. שמש חזקה יותר לא הייתה עוזרת. הבעיה היא הכיוון.",
  "Light goes straight. A stronger sun would not help. The problem is the direction.":
    "האור הולך ישר. שמש חזקה יותר לא הייתה עוזרת. הבעיה היא הכיוון.",
  "Not quite. Shine the torch into the grocer’s pipe, or ride the cable car out of the shadow.":
    "לא בדיוק. האירו בלפיד אל תוך הצינור של המכולת, או סעו ברכבל אל מחוץ לצל.",
  "Go to the grocer’s broken pipe, west of the square. Bring the torch from the workbench.":
    "לכו אל הצינור השבור של המכולת, ממערב לכיכר. קחו את הלפיד משולחן העבודה.",
  "Press H to light the torch. At the pipe press E, guess, and test a thin beam and a wide beam.":
    "לחצו H כדי להדליק את הלפיד. ליד הצינור לחצו E, נחשו, ובדקו קרן צרה וקרן רחבה.",
  "Light only comes out where a straight path is open. It cannot turn a corner by itself.":
    "אור יוצא רק היכן שהמסלול הישר פתוח. הוא לא יכול להסתובב בפינה לבד.",
  "Put something solid in the beam at the light stand by the café. Then slide it out of the line.":
    "שימו משהו אטום בקרן של עמדת האור ליד בית הקפה. ואז הזיזו אותו מהקו.",
  // Idea 3 — materials
  "Clear, cloudy, solid": "שקוף, שקוף למחצה, אטום",
  "Clear things let light through. Cloudy things let some through. Solid things block it and cast a shadow.":
    "דברים שקופים מעבירים אור. חומרים שקופים למחצה מעבירים חלק מהאור. דברים אטומים חוסמים אותו ומטילים צל.",
  "Stone, cloudy ice, clear ice. Press I and tell me what each one does to light.":
    "אבן, קרח עכור, קרח שקוף. לחצו I וספרו לי מה כל אחד מהם עושה לאור.",
  "Solveig’s stone left the snow behind it dark. What is the mountain doing to the town?":
    "האבן של סולווי השאירה את השלג מאחוריה חשוך. מה ההר עושה לעיירה?",
  "It blocks the light like the stone, so the town is in its shadow.":
    "הוא חוסם את האור כמו האבן, ולכן העיירה נמצאת בצל שלו.",
  "It lets some light through, like cloudy ice.":
    "הוא מעביר קצת אור, כמו קרח עכור.",
  "It lets all the light through, like clear ice.":
    "הוא מעביר את כל האור, כמו קרח שקוף.",
  "Yes! The mountain is a giant solid stone. Light cannot pass through it, so Rjukan sits in its shadow.":
    "כן! ההר הוא אבן אטומה ענקית. אור לא יכול לעבור דרכה, ולכן ריוקאן יושבת בצל שלה.",
  "The mountain is a giant solid stone. Light cannot pass through it, so Rjukan sits in its shadow.":
    "ההר הוא אבן אטומה ענקית. אור לא יכול לעבור דרכה, ולכן ריוקאן יושבת בצל שלה.",
  "Not quite. Bring the candle and the shells to the lantern bench by the café and move the candle through all three.":
    "לא בדיוק. הביאו את הנר ואת הקליפות אל עמדת הפנסים ליד בית הקפה, והעבירו את הנר דרך כל השלוש.",
  "The lantern bench by the café needs three things first: Gran’s candle, Solveig’s stone pot and Lars’s cloudy ice. They are spread around the valley.":
    "עמדת הפנסים ליד בית הקפה צריכה קודם שלושה דברים: הנר של סבתא, סיר האבן של סולווי והקרח העכור של לארס. הם פזורים ברחבי העמק.",
  "Carry them to the bench. Then press E, guess, and press Z to move the candle into each shell.":
    "קחו אותם אל העמדה. ואז לחצו E, נחשו, ולחצו Z כדי להזיז את הנר אל תוך כל קליפה.",
  "Clear ice passes light, cloudy ice passes some, stone passes none and makes a shadow.":
    "קרח שקוף מעביר אור, קרח עכור מעביר קצת, אבן לא מעבירה כלום ויוצרת צל.",
  "Find something new, like a jar or paper, and test it at the light stand by the café.":
    "מצאו משהו חדש, כמו צנצנת או נייר, ובדקו אותו בעמדת האור ליד בית הקפה.",
  // Finale
  "Build the mirror solution": "בנו את פתרון המראות",
  "All three patches meet! But I can’t hand you the motors yet. Tell Thor the ideas you still need first.":
    "כל שלושת כתמי האור נפגשים! אבל אני עוד לא יכול לתת לכם את המנועים. ספרו לתור קודם אילו רעיונות עוד חסרים לכם.",
  "Climb the lamp trail north to the three mirrors, or ride Krossobanen up.":
    "עלו בשביל הפנסים צפונה אל שלוש המראות, או סעו ברכבל של קרוסובאנן.",
  "Stand by each mirror and press E until its light turns gold. Then switch on the tracking motors.":
    "עמדו ליד כל מראה ולחצו E עד שהאור שלה הופך זהוב. ואז הדליקו את מנועי המעקב.",
  "A mirror sends light back. Its angle decides where the straight beam lands, and the sun keeps moving.":
    "מראה מחזירה אור. הזווית שלה קובעת איפה הקרן הישרה נוחתת, והשמש ממשיכה לנוע.",
  "The square is lit, with {0} to spare. Come down and stand in the sun.":
    "הכיכר מוארת, ונותרו {0} לפני הדמדומים. רדו למטה ועמדו בשמש.",
  "All three patches meet! You told Thor the ideas. Before I hand you the motors, show me {0} once more on something new.":
    "כל שלושת כתמי האור נפגשים! סיפרתם לתור את הרעיונות. לפני שאתן לכם את המנועים, הראו לי את {0} עוד פעם אחת על משהו חדש.",
  "Dusk is falling on the square. I’ll hold it back a little longer. Here is your next step.":
    "הדמדומים יורדים על הכיכר. אעצור אותם עוד קצת. הנה הצעד הבא שלכם.",
  // Reward labels (shown in the time-gain toast)
  "Useful tool": "כלי שימושי",
  "Asked a neighbour": "שאלתם שכן",
  "Shared an idea with Thor": "שיתפתם רעיון עם תור",
  "Made a prediction": "עשיתם חיזוי",
  "Tested the beam": "בדקתם את הקרן",
  "Tested a shell": "בדקתם קליפה",
  "Tested the generator": "בדקתם את הגנרטור",
  "Lit the way": "הארתם את הדרך",
  "Valley finding": "ממצא בעמק",
  "Compared two readings": "השוויתם שתי קריאות",
  "Aimed a mirror": "כיוונתם מראה",
  "On the right track": "בכיוון הנכון",
  "Idea learned": "רעיון נלמד",
  "Carried to the square": "נישא אל הכיכר",
  "Sent to the square": "נשלח אל הכיכר",
  "Guessed before testing": "ניחשתם לפני הבדיקה",
  "Tested a found object": "בדקתם חפץ שנמצא",
  "Combined two objects": "שילבתם שני חפצים",
  "Tested the straight path": "בדקתם את המסלול הישר",
  "Tested with the lamp covered": "בדקתם כשהמנורה מכוסה",

  // ---- evidence.json (competency model, bands, rule labels) ----
  "Evidence-centered design for Rjukan Festival. Competencies are what we want to see. Rules turn logged actions into points on one competency. The estimate is the clamped sum (0 to 100), so a teacher can read exactly why it moved.":
    "עיצוב מבוסס ראיות לפסטיבל ריוקאן. מיומנויות הן מה שאנחנו רוצים לראות. חוקים הופכים פעולות שנרשמו לנקודות על מיומנות אחת. ההערכה היא הסכום המוגבל (0 עד 100), כדי שמורה יוכל להבין בדיוק למה היא זזה.",
  "Predicts, tests, then revises": "מנחש, בודק ואז משפר",
  "Not yet": "עדיין לא",
  "Emerging": "מתגבש",
  "Secure": "מבוסס",
  "Explained it to Thor": "הסביר לתור",
  "Predicted correctly at a station": "חזה נכון בעמדה",
  "Got it right on a new object": "צדק עם חפץ חדש",
  "Tested more than was asked": "בדק יותר ממה שנדרש",
  "Improved a guess after a test": "שיפר ניחוש אחרי בדיקה",
  "Compared the sign with the beam on and off": "השוויתם את השלט עם הקרן דלוקה וכבויה",
  "Covered the stand lamp": "כיסיתם את מנורת העמדה",
  "Tested a beam in the pipe": "בדקתם קרן בצינור",
  "Saw the cable car leave the shadow": "ראיתם את הרכבל יוצא מהצל",
  "Looked from the lookout": "הבטתם מנקודת התצפית",
  "Compared beams at the corner": "השוויתם קרניים בפינה",
  "Slid an object out of the beam": "הזזתם חפץ החוצה מהקרן",
  "Tested a lantern shell": "בדקתם קליפת פנס",
  "Tested all three shells": "בדקתם את כל שלוש הקליפות",
  "Solved Solveig’s shadow clock": "פתרתם את שעון הצל של סולווי",
  "Solved Lars’s ice lantern": "פתרתם את פנס הקרח של לארס",
  "Compared two covers": "השוויתם שני כיסויים",
  "Predicted correctly before testing": "חזיתם נכון לפני הבדיקה",
  "Predicted, then saw a different result": "חזיתם, ואז ראיתם תוצאה אחרת",
  "Changed a guess after a reading": "שיניתם ניחוש אחרי קריאה",
  "A wrong guess, then a right one on the same idea":
    "ניחוש שגוי ואז ניחוש נכון על אותו רעיון",
  "Explained to Thor at the first try": "הסברתם לתור בניסיון הראשון",
  "Explained to Thor at the second try": "הסברתם לתור בניסיון השני",
  "Explained to Thor after several tries": "הסברתם לתור אחרי כמה ניסיונות",
  "Chose a different explanation first": "בחרתם קודם הסבר אחר",
  "Asked for the full explanation hint": "ביקשתם את רמז ההסבר המלא",
  "Right about a new object": "צדקתם לגבי חפץ חדש",
  "Guessed about a new object, then saw the result":
    "ניחשתם על חפץ חדש, ואז ראיתם את התוצאה",
  "Combined two objects in the beam": "שילבתם שני חפצים בקרן",
  "Left the mirrors still to see what happens":
    "השארתם את המראות נייחות כדי לראות מה קורה",
  "Mirror tries closed in on the target": "ניסיונות המראה התקרבו למטרה",
  "Aimed the mirrors after many tries": "כיוונתם את המראות אחרי ניסיונות רבים",

  // ---- Mastery / evidence view (game.js) ----
  "What you have shown": "מה הצגתי עד עכשיו",
  "Each idea grows when you guess, test and explain. The points show exactly what you did; the model estimate turns your checked answers into a probability. This page is also for your teacher.":
    "כל רעיון גדל כשמנחשים, בודקים ומסבירים. הנקודות מראות בדיוק מה עשיתם; הערכת המודל הופכת את התשובות שנבדקו להסתברות. העמוד הזה גם מיועד למורה שלכם.",
  "Each competency also carries estimate.pKnown, a Bayesian knowledge tracing probability that the student already knows it. It is separate from the points: only answers with a checked outcome move it (predictions compared with the result, explanations to Thor, a revision after a wrong guess, mirror tries that converge), and it is always shown with estimate.observations, the number of such answers. With few observations it mostly reflects the model assumptions. It is a guide for conversation, not a grade.":
    "לכל מיומנות יש גם estimate.pKnown, הסתברות ממעקב ידע בייסיאני שהתלמיד כבר יודע אותה. היא נפרדת מהנקודות: רק תשובות עם תוצאה שנבדקה מזיזות אותה (חיזויים שהושוו עם התוצאה, הסברים לתור, שיפור אחרי ניחוש שגוי, ניסיונות מראה שמתכנסים), והיא תמיד מוצגת יחד עם estimate.observations, מספר התשובות האלה. עם מעט תצפיות היא בעיקר משקפת את הנחות המודל. היא חומר לשיחה, לא ציון.",
  "Model estimate: ": "הערכת המודל: ",
  "Model estimate: {0}% likely known already (Bayesian knowledge tracing) · from {1} checked answer. Separate from the points, and still only an estimate.":
    "הערכת המודל: {0}% סביר שכבר יודעים (מעקב ידע בייסיאני) · מתוך {1} תשובה שנבדקה. נפרד מהנקודות, ועדיין רק הערכה.",
  "Model estimate: {0}% likely known already (Bayesian knowledge tracing) · from {1} checked answers. Separate from the points, and still only an estimate.":
    "הערכת המודל: {0}% סביר שכבר יודעים (מעקב ידע בייסיאני) · מתוך {1} תשובות שנבדקו. נפרד מהנקודות, ועדיין רק הערכה.",
  "Model estimate: no checked answers yet, so none. The points above still show what you did.":
    "הערכת המודל: עדיין אין תשובות שנבדקו, אז אין הערכה. הנקודות למעלה עדיין מראות מה עשיתם.",
  "% likely known already (Bayesian knowledge tracing) · from ":
    "% סביר שכבר יודעים את זה (מעקב ידע בייסיאני) · מתוך ",
  " checked answer": " תשובה שנבדקה",
  " checked answers": " תשובות שנבדקו",
  ". Separate from the points, and still only an estimate.":
    ". נפרד מהנקודות, ועדיין רק הערכה.",
  "Name or initials for the file (optional)": "שם או ראשי תיבות לקובץ (לא חובה)",
  "Save my evidence file for the teacher": "אשמור את קובץ הראיות שלי למורה",
  "Saved to your downloads. Give the file to your teacher.":
    "נשמר בתיקיית ההורדות שלכם. מסרו את הקובץ למורה.",

  // ---- assessment.mjs (revealAnswer feedback) ----
  "Correct!": "נכון!",
  "Not quite.": "לא בדיוק.",
  "Correct! You chose: ": "נכון! בחרתם: ",
  "Not quite. You chose: ": "לא בדיוק. בחרתם: ",
  "You chose: ": "בחרתם: ",
  " Correct answer: ": " התשובה הנכונה: ",
  "Correct answer: ": "התשובה הנכונה: ",
  "−{0} seconds of daylight.": "−{0} שניות משעות האור.",
  " seconds of daylight.": " שניות משעות האור.",
  "seconds of daylight.": "שניות משעות האור.",

  // ---- The light stand world module (game.js) ----
  "LIGHT TEST": "בדיקת אור",
  "Light test stand": "עמדת בדיקת האור",
  "There are no more marked objects to look for right now.":
    "אין עכשיו עוד חפצים מסומנים לחפש.",
  "I can’t mark a walkable path from here. ": "אני לא מצליח לסמן מסלול הליכה מכאן. ",
  "Follow the golden dots to {0}. ": "עקבו אחרי הנקודות הזהובות אל {0}. ",
  "Follow the golden dots to ": "עקבו אחרי הנקודות הזהובות אל ",
  "Look for it where you last set it down.":
    "חפשו אותו במקום שבו הנחתם אותו בפעם האחרונה.",
  "Rare find": "ממצא נדיר",
  "Useful find": "ממצא שימושי",
  "  ·  in your hands  ": "  ·  בידיים  ",
  "Your hands are full": "הידיים שלכם מלאות",
  "You can carry {0} things. What will you put down to take {1}?":
    "אפשר לשאת {0} דברים בידיים. מה תשימו כדי לקחת את {1}?",
  "You can carry ": "אפשר לשאת בידיים ",
  " things. What will you put down to take ": " דברים. מה תשימו כדי לקחת את ",
  "Put down {0}": "הניחו את {0}",
  "Put down ": "הניחו את ",
  "Leave {0} here": "השאירו את {0} כאן",
  "Leave ": "השאירו את ",
  " here": " כאן",
  "What you carry": "מה אתם נושאים",
  "Your hands are free. Look for things that shine, glow or cast a shadow.":
    "הידיים שלכם פנויות. חפשו דברים שמנצנצים, שזוהרים או שמטילים צל.",
  "empty": "ריק",
  "The lantern bench still needs ": "עמדת הפנסים עדיין צריכה את ",
  ". Choose which ": ". בחרו אילו ",
  " things the next test needs before you walk back.":
    " דברים שהבדיקה הבאה צריכה לפני שתחזרו.",
  "Everything the bench needs is on the crate. Plan the beam before you set out again.":
    "כל מה שהעמדה צריכה נמצא על הארגז. תכננו את הקרן לפני שתצאו שוב.",
  "Send {0} to the square by sled  ·  about a minute":
    "שלחו את {0} אל הכיכר במזחלת  ·  בערך דקה",
  "Send ": "שלחו את ",
  " to the square by sled  ·  about a minute": " אל הכיכר במזחלת  ·  בערך דקה",
  "  ·  on its way to the square": "  ·  בדרך אל הכיכר",
  "On the sled: ": "על המזחלת: ",
  "On the crate by the light stand: ": "על הארגז ליד עמדת האור: ",
  "Close": "סגירה",
  "Hands  ": "ידיים  ",
  "  ·  sled ": "  ·  מזחלת ",
  "E   Pick up ": "E   הרימו את ",
  "  ·  E to pick it up": "  ·  E כדי להרים",
  "  ·  arrived at the crate by the light stand": "  ·  הגיע אל הארגז ליד עמדת האור",
  "The stand needs a light before it can test anything. ":
    "העמדה צריכה אור לפני שהיא יכולה לבדוק משהו. ",
  " A lit torch works too.": " לפיד דולק עובד גם.",
  "Show me the way to the candle": "הראו לי את הדרך אל הנר",
  "Step away": "להתרחק",
  "In the beam: ": "בקרן: ",
  ", then ": ", ואז ",
  " (slid aside)": " (הוזז הצידה)",
  ".   Lamp ": ".   מנורה ",
  "Lamp covered": "מנורה מכוסה",
  "Lamp on": "מנורה דלוקה",
  ".   Screen ": ".   מסך ",
  "   ·   Sent back ": "   ·   הוחזר ",
  "   ·   Own light ": "   ·   אור עצמי ",
  "Put something you found into the beam. Guess first, then see what the light does.":
    "שימו בקרן משהו שמצאתם. נחשו קודם, ואז ראו מה האור עושה.",
  "Slide it back into the line": "החזירו אותו אל הקו",
  "Slide it out of the line": "הוציאו אותו מהקו",
  "Uncover the lamp": "גלו את המנורה",
  "Cover the lamp": "כסו את המנורה",
  "Test {0}": "בדקו את {0}",
  "Test ": "בדקו את ",
  "Test {0} again": "בדקו את {0} שוב",
  " again": " שוב",
  "Add a second thing behind {0}": "הוסיפו דבר שני מאחורי {0}",
  "Add a second thing behind ": "הוסיפו דבר שני מאחורי ",
  "What goes behind {0}? Predict the combined beam first, then test.":
    "מה נכנס מאחורי {0}? חזו קודם את הקרן המשולבת, ואז בדקו.",
  "What goes behind ": "מה נכנס מאחורי ",
  "? Predict the combined beam first, then test.":
    "? חזו קודם את הקרן המשולבת, ואז בדקו.",
  "Back": "חזרה",
  "Clear the stand": "פנו את העמדה",
  "Where can I find more things to test?": "איפה אפשר למצוא עוד דברים לבדוק?",
  " It is a long walk. Mind the daylight.": " זו הליכה ארוכה. שימו לב לשעות האור.",
  "Go to the lantern bench": "לכו אל עמדת הפנסים",
  "Before it goes in the beam: what will {0} do with the light?":
    "לפני שזה נכנס לקרן: מה {0} יעשה עם האור?",
  "Before it goes in the beam: what will ": "לפני שזה נכנס לקרן: מה ",
  " do with the light?": " יעשה עם האור?",
  "The lamp is covered, so changing the path cannot restore its beam.":
    "המנורה מכוסה, ולכן שינוי המסלול לא יכול להחזיר את הקרן.",
  "The object is back in the beam. Compare the screen reading.":
    "החפץ חזר אל הקרן. השוו את קריאת המסך.",
  "The lamp is shining again.": "המנורה מאירה שוב.",
  "I’ll guess later.": "אני אנחש אחר כך.",
  // Combo (two objects in the beam)
  "Bright. 70 to 100 on the screen.": "בהיר. 70 עד 100 על המסך.",
  "Half. 30 to 69 on the screen.": "חצי. 30 עד 69 על המסך.",
  "Faint. 1 to 29 on the screen.": "חלש. 1 עד 29 על המסך.",
  "Dark. 0 on the screen.": "חושך. 0 על המסך.",
  "Bright. Nearly all the light gets through.": "בהיר. כמעט כל האור עובר.",
  "A dim glow. Some light gets through.": "זוהר עמום. קצת אור עובר.",
  "Dark. No light reaches the screen.": "חושך. שום אור לא מגיע אל המסך.",
  "Pair predicted  ·  ": "זוג שנחזה  ·  ",
  "Two of us are playing  ·  we guess one each":
    "אנחנו שניים משחקים  ·  כל אחד מנחש אחד",
  "Back to the stand": "חזרה אל העמדה",
  "Two at the stand": "שניים ליד העמדה",
  " first. ": " קודם. ",
  ", look away. ": " , הסתובבו. ",
  "Chosen. Pass the screen to ": "נבחר. מסרו את המסך אל ",
  ", no hints. ": " , בלי רמזים. ",
  "The lamp is covered. With ": "המנורה מכוסה. עם ",
  "The lamp is on. With ": "המנורה דלוקה. עם ",
  "The lamp is covered": "המנורה מכוסה",
  "The lamp is on": "המנורה דלוקה",
  " first and ": " ראשון ועם ",
  " behind it, how bright will the screen be?": " מאחוריו, כמה בהיר יהיה על המסך?",
  "Two things in the line. ": "שני דברים בקו. ",
  "the lamp sends 100": "המנורה שולחת 100",
  "the lamp is covered, so the beam starts dark": "המנורה מכוסה, ולכן הקרן מתחילה חשוכה",
  "the {0} adds its own light ({1} by itself)": "ה{0} מוסיף אור משלו ({1} לבד)",
  "the {0} passes {1} in every hundred ({2} → {3})": "ה{0} מעביר {1} מכל מאה ({2} → {3})",
  "the {0} blocks what reaches it ({1} → 0)": "ה{0} חוסם את מה שמגיע אליו ({1} → 0)",
  " adds its own light (": " מוסיף אור משלו (",
  " by itself)": " לבד)",
  " passes ": " מעביר ",
  " in every hundred (": " מכל מאה (",
  " blocks what reaches it (": " חוסם את מה שמגיע אליו (",
  ". So the screen shows ": ". אז המסך מראה ",
  "{0} bounced back toward the lamp.": "{0} חזרו לכיוון המנורה.",
  " bounced back toward the lamp.": " חזרו לכיוון המנורה.",
  "Nothing bounced back toward the lamp.": "שום דבר לא חזר לכיוון המנורה.",
  "Something here shines by itself.": "משהו כאן מאיר מעצמו.",
  "What gets past the first must also pass the second.":
    "מה שעובר את הראשון חייב לעבור גם את השני.",
  " · Correct answer: ": " · התשובה הנכונה: ",
  "Discuss what the beam did.": "דונו במה שהקרן עשתה.",
  "You brought ": "הבאתם את ",
  "You brought {0}! ": "הבאתם את {0}! ",
  "Still missing: ": "עדיין חסרים: ",
  "Now we have everything. Try each shell with the candle.":
    "עכשיו יש לנו הכול. נסו כל קליפה עם הנר.",
  // Pair mode (two players)
  "Two players": "שני שחקנים",
  "Who is at the keys first?": "מי על ההגה קודם?",
  "And who reads the map and guesses first?": "ומי קורא את המפה ומנחש קודם?",
  "Swap seats! {0} takes the keys. {1} guesses first.":
    "החליפו מקומות! {0} על ההגה. {1} מנחש/ת קודם.",
  "Welcome, ": "ברוכים הבאים, ",
  "Welcome, {0} and {1}. {0} walks. {1} guesses first. I’ll tell you when to swap.":
    "ברוכים הבאים, {0} ו{1}. {0} הולך/ת. {1} מנחש/ת קודם. אני אגיד לכם מתי להחליף.",
  " walks. ": " הולך/ת. ",
  " guesses first. ": " מנחש/ת קודם. ",
  "I’ll tell you when to swap.": "אני אגיד לכם מתי להחליף.",
  "First name  ·  Enter": "שם פרטי  ·  Enter",
  "Not now": "לא עכשיו",

  // ---- light.json — rules (outcomes and explanations) ----
  "It makes its own light.": "הוא יוצר אור משלו.",
  "It glows by itself. Cover the lamp and see if it still shines.":
    "הוא זוהר מעצמו. כסו את המנורה וראו אם הוא ממשיך להאיר.",
  "It sends the light back.": "הוא מחזיר את האור.",
  "The light bounces back toward the lamp. The screen behind is dark.":
    "האור חוזר לכיוון המנורה. המסך שמאחור חשוך.",
  "It lets nearly all the light through.": "הוא מעביר כמעט את כל האור.",
  "Nearly all the light goes through. The screen is bright and sharp.":
    "כמעט כל האור עובר. המסך בהיר וחד.",
  "It lets some of the light through.": "הוא מעביר חלק מהאור.",
  "Some light gets through. The screen has a soft, dim glow.":
    "קצת אור עובר. למסך יש זוהר רך ועמום.",
  "It blocks the light and casts a shadow.": "הוא חוסם את האור ומטיל צל.",
  "No light gets through. The screen is in shadow.":
    "שום אור לא עובר. המסך נמצא בצל.",

  // ---- light.json — objects (names and hints) ----
  "Gran’s candle": "הנר של סבתא",
  "Gran’s candle is in her window, on the bookshop side of town.":
    "הנר של סבתא נמצא בחלון שלה, בצד של חנות הספרים בעיירה.",
  "Solveig’s stone pot": "סיר האבן של סולווי",
  "Solveig took her stone pot up the south ridge.":
    "סולווי לקחה את סיר האבן שלה אל הרכס הדרומי.",
  "Lars’s cloudy ice": "הקרח העכור של לארס",
  "Lars left his cloudy ice across the east bridge.":
    "לארס השאיר את הקרח העכור שלו מעבר לגשר המזרחי.",
  "Wooden shutter": "תריס עץ",
  "An old shutter leans by the west bridge.": "תריס ישן נשען ליד הגשר המערבי.",
  "Red bike reflector": "מחזיר אור אדום לאופניים",
  "Someone left a bike reflector at the cable car base.":
    "מישהו השאיר מחזיר אור לאופניים ליד תחנת הרכבל בתחתית.",
  "Glass jar": "צנצנת זכוכית",
  "There is a glass jar by the Vemork overlook.":
    "יש צנצנת זכוכית ליד נקודת התצפית על ומורק.",
  "Baking paper": "נייר אפייה",
  "A picnic box at the lookout has baking paper in it.":
    "בקופסת פיקניק בנקודת התצפית יש נייר אפייה.",
  "Polished mirror tile": "אריח מראה מלוטש",
  "Eirik keeps a spare mirror tile at the top cable car station.":
    "אייריק שומר אריח מראה נוסף בתחנת הרכבל העליונה.",
  "Miner’s headlamp": "מנורת ראש של כורה",
  "An old miner’s headlamp hangs at the far end of the south ridge.":
    "מנורת ראש ישנה של כורה תלויה בקצה הרחוק של הרכס הדרומי.",
  // Lowercase and “the …” forms used by the stand and pack screens
  "candle": "נר",
  "stone pot": "סיר האבן",
  "cloudy ice": "קרח עכור",
  "wooden shutter": "תריס עץ",
  "red bike reflector": "מחזיר אור אדום לאופניים",
  "glass jar": "צנצנת זכוכית",
  "baking paper": "נייר אפייה",
  "polished mirror tile": "אריח מראה מלוטש",
  "miner’s headlamp": "מנורת ראש של כורה",
  "old ski wax tin": "קופסת שעוות סקי ישנה",
  "cable car ticket": "כרטיס רכבל",
  "mirror bolt": "בורג מראה",
  "krone in the snow": "קרונה בשלג",
  "ptarmigan feather": "נוצה של שלגית",
  "vemork name plate": "שלט השם של ומורק",
  "lost red mitten": "כפפה אדומה אבודה",
  "sea-green bottle glass": "זכוכית בקבוק בירוק־ים",
  "the candle": "הנר",
  "the stone pot": "סיר האבן",
  "the cloudy ice": "הקרח העכור",
  "the wooden shutter": "תריס העץ",
  "the red bike reflector": "מחזיר האור האדום לאופניים",
  "the glass jar": "צנצנת הזכוכית",
  "the baking paper": "נייר האפייה",
  "the polished mirror tile": "אריח המראה המלוטש",
  "the miner’s headlamp": "מנורת הראש של הכורה",
  "the old ski wax tin": "קופסת שעוות הסקי הישנה",
  "the cable car ticket": "כרטיס הרכבל",
  "the mirror bolt": "בורג המראה",
  "the krone in the snow": "הקרונה שבשלג",
  "the ptarmigan feather": "נוצת השלגית",
  "the vemork name plate": "שלט השם של ומורק",
  "the lost red mitten": "הכפפה האדומה האבודה",
  "the sea-green bottle glass": "זכוכית הבקבוק הירוקה־ימית",

  // ---- light.json — aside and cover predictions ----
  "The {0} is in the beam. If you slide it one hand to the side, what reaches the screen?":
    "ה{0} נמצא בקרן. אם תזיזו אותו כף יד אחת הצידה, מה יגיע אל המסך?",
  "The candle is in the beam. If you slide it one hand to the side, what reaches the screen?":
    "הנר נמצא בקרן. אם תזיזו אותו כף יד אחת הצידה, מה יגיע אל המסך?",
  "The stone pot is in the beam. If you slide it one hand to the side, what reaches the screen?":
    "סיר האבן נמצא בקרן. אם תזיזו אותו כף יד אחת הצידה, מה יגיע אל המסך?",
  "The cloudy ice is in the beam. If you slide it one hand to the side, what reaches the screen?":
    "הקרח העכור נמצא בקרן. אם תזיזו אותו כף יד אחת הצידה, מה יגיע אל המסך?",
  "Full light again. The straight path is open.":
    "אור מלא שוב. המסלול הישר פתוח.",
  "Still nothing. The light stays blocked.": "עדיין כלום. האור נשאר חסום.",
  "A little. Light bends round the edge.": "קצת. האור מתעקם סביב הקצה.",
  "The straight path is open, so the screen is fully lit.":
    "המסלול הישר פתוח, ולכן המסך מואר לגמרי.",
  "Back in the line. The straight path is closed again.":
    "חזר אל הקו. המסלול הישר סגור שוב.",
  "If you cover the stand lamp, will the {0} still shine?":
    "אם תכסו את מנורת העמדה, האם ה{0} ימשיך להאיר?",
  "If you cover the stand lamp, will the candle still shine?":
    "אם תכסו את מנורת העמדה, האם הנר ימשיך להאיר?",
  "If you cover the stand lamp, will the stone pot still shine?":
    "אם תכסו את מנורת העמדה, האם סיר האבן ימשיך להאיר?",
  "If you cover the stand lamp, will the cloudy ice still shine?":
    "אם תכסו את מנורת העמדה, האם הקרח העכור ימשיך להאיר?",
  "Yes. It makes its own light.": "כן. הוא יוצר אור משלו.",
  "No. It only sends light back.": "לא. הוא רק מחזיר אור.",
  "Still glowing. It is a light source.": "ממשיך לזהור. הוא מקור אור.",
  "Dark. It had no light of its own.": "חושך. לא היה לו אור משלו.",
  "The screen goes dark. Nothing here makes light.":
    "המסך מתחשך. שום דבר כאן לא יוצר אור.",

  // ---- light.json — first pickup, finds, moods, pair ----
  "Three things fit in your hands, so plan the trip: the light stand only needs the objects your test will use. Carry them to the stand by the café, or send one down by sled from your pack. Everything you bring waits on the crate beside the stand.":
    "שלושה דברים נכנסים בידיים, אז תכננו את הדרך: עמדת האור צריכה רק את החפצים שהבדיקה שלכם תשתמש בהם. קחו אותם אל העמדה ליד בית הקפה, או שלחו אחד במזחלת מהתיק שלכם. כל מה שתביאו ממתין על הארגז ליד העמדה.",
  "Old ski wax tin": "קופסת שעוות סקי ישנה",
  "1928. The year Krossobanen opened.": "1928. השנה שבה נפתח רכבל קרוסובאנן.",
  "An old ski wax tin sits by the west bridge.":
    "קופסת שעוות סקי ישנה מונחת ליד הגשר המערבי.",
  "Cable car ticket": "כרטיס רכבל",
  "A ride up to the winter sun.": "נסיעה אל השמש החורפית.",
  "A cable car ticket lies at the base station.":
    "כרטיס רכבל מונח בתחנה התחתונה.",
  "Mirror bolt": "בורג מראה",
  "Left over from 2013, when the mirrors went up.":
    "נותר מ־2013, השנה שבה הוקמו המראות.",
  "A spare mirror bolt lies near the summit.":
    "בורג מראה נוסף מונח ליד הפסגה.",
  "Krone in the snow": "קרונה בשלג",
  "Someone dropped it on the east bank.": "מישהו הפיל אותה על הגדה המזרחית.",
  "A krone glints on the east bank.": "קרונה מנצנצת על הגדה המזרחית.",
  "Ptarmigan feather": "נוצה של שלגית",
  "White in winter, to hide on the snow.": "לבנה בחורף, כדי להסתתר על השלג.",
  "A ptarmigan feather rests on the south ridge.":
    "נוצה של שלגית נחה על הרכס הדרומי.",
  "Vemork name plate": "שלט השם של ומורק",
  "1911. The biggest power station in the world.":
    "1911. תחנת הכוח הגדולה בעולם.",
  "The Vemork name plate is by the power hall.":
    "שלט השם של ומורק נמצא ליד אולם הכוח.",
  "Lost red mitten": "כפפה אדומה אבודה",
  "Lars has been looking for this.": "לארס חיפש בדיוק את זה.",
  "A red mitten lies at the lookout.": "כפפה אדומה מונחת בנקודת התצפית.",
  "Sea-green bottle glass": "זכוכית בקבוק בירוק־ים",
  "Hold it up. What does it do to the light?":
    "הרימו אותה. מה היא עושה לאור?",
  "Bottle glass catches the light by the bakery.":
    "זכוכית בקבוק תופסת את האור ליד המאפייה.",
  "The waffle stall just lit its lantern. People can feel something is changing, Ingrid.":
    "דוכן הוופלים הדליק עכשיו את הפנס שלו. אנשים מרגישים שמשהו משתנה, אינגריד.",
  "Somebody opened a stall down there. I can see its lantern from the trail.":
    "מישהו פתח דוכן למטה. אני רואה את הפנס שלו מהשביל.",
  "A stall is open! I got my first picture of a face today.":
    "דוכן פתוח! קיבלתי היום את התמונה הראשונה של פנים.",
  "Two stalls open and it’s only noon-dark. You’re waking this square up.":
    "שני דוכנים פתוחים וזה עוד חצי יום חשוך. אתם מעירים את הכיכר הזאת.",
  "Two lanterns in the square now. Keep going.":
    "עכשיו יש שני פנסים בכיכר. המשיכו.",
  "There are people in my pictures again. Two stalls, four neighbours.":
    "שוב יש אנשים בתמונות שלי. שני דוכנים, ארבעה שכנים.",
  "The whole square is out. All we’re missing is the sun itself. Go to the mirrors!":
    "כל הכיכר בחוץ. כל מה שחסר לנו היא השמש עצמה. לכו אל המראות!",
  "Everyone’s down there waiting. The mirrors are yours.":
    "כולם למטה מחכים. המראות שלכם.",
  "The square is full. I’m saving my last plate for the sunlight.":
    "הכיכר מלאה. אני שומר את הצלחת האחרונה שלי לאור השמש.",
  "The light stand is pouring daylight across the square. I can see faces again.":
    "עמדת האור שופכת אור יום על פני הכיכר. אני שוב רואה פנים.",
  "That beam reaches the bakery steps. Everyone turned to look.":
    "הקרן הזאת מגיעה אל מדרגות המאפייה. כולם הסתובבו להסתכל.",
  "One candle lit the whole square. Keep that beam open.":
    "נר אחד האיר את כל הכיכר. השאירו את הקרן פתוחה."
};
