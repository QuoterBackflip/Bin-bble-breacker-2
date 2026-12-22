'use strict';
/* Deutsch steht direkt im Code, Englisch hier. {} steht für eingesetzte Werte in derselben Reihenfolge. */
const LANGS = ['de', 'en', ...Object.keys(MORE)];
const LANG = (() => { let c = ''; try { c = JSON.parse(localStorage.getItem('bb.set') || '{}').ui; } catch {} if (LANGS.includes(c)) return c; for (const x of navigator.languages || [navigator.language || '']) { const k = x.slice(0, 2).toLowerCase(); if (LANGS.includes(k)) return k; } return 'en'; })();
const EN = {// Oberfläche
'Suchen':'Search','Stichwort oder Satz':'Keyword or phrase','Nach Videos suchen':'Search for videos','Überrasch mich':'Surprise me','Aus welcher Zeit?':'From which era?','Nächstes':'Next','Vollbild':'Full screen','Später':'Later','Gefällt mir':'Like','Gemocht':'Liked','Gespeichert':'Saved','Zur Box':'Back to the box','Neue Überraschung':'New surprise','Original öffnen':'Open original','Quelle abschalten':'Turn off source','Zufall':'Shuffle','Quellen':'Sources','Entdecken':'Explore','Gemerkt':'Saved','Optionen':'Options',
'Deine Quellen':'Your sources','Aus allem, was an ist, wird gezogen.':'Videos are drawn from everything that is switched on.','Link einfügen':'Paste a link','Link zu einem Kanal oder Video':'Link to a channel or video','Hinzufügen':'Add','Kanal oder Video von YouTube, PeerTube, archive.org, media.ccc.de, Wikimedia Commons oder ein Video-RSS-Feed.':'A channel or video from YouTube, PeerTube, archive.org, media.ccc.de, Wikimedia Commons, or a video RSS feed.',
'Öffne in der YouTube-App ein Video oder einen Kanal, den du magst.':'In the YouTube app, open a video or channel you like.','Tippe auf „Teilen“ und dann auf „Mehr“.':'Tap “Share”, then “More”.','Wähle „Bubble-Breaker“. Der Kanal ist jetzt eine Quelle.':'Choose “Bubble-Breaker”. The channel is now a source.',
'Ganz YouTube freischalten (kostenlos)':'Unlock all of YouTube (free)','Mit einem eigenen Schlüssel von Google durchsucht die App ganz YouTube, kennt alle Videos deiner Kanäle und weiß, wie lang sie sind. Einmal einrichten dauert ein paar Minuten.':'With your own Google key, the app searches all of YouTube, knows every video of your channels and how long they are. Setting it up once takes a few minutes.',
'Öffne':'Open','die Google-Konsole':'the Google console',', melde dich mit deinem Google-Konto an und lege ein Projekt an. Der Name ist egal.':', sign in with your Google account and create a project. Any name will do.','die Seite der YouTube Data API v3':'the YouTube Data API v3 page','und tippe auf „Aktivieren“.':'and tap “Enable”.','die Anmeldedaten':'Credentials',', tippe auf „Anmeldedaten erstellen“ und dann auf „API-Schlüssel“. Fragt Google nach einer Einschränkung, wähle „YouTube Data API v3“.':', tap “Create credentials”, then “API key”. If Google asks for a restriction, choose “YouTube Data API v3”.','Kopiere den Schlüssel und füge ihn hier ein.':'Copy the key and paste it here.','Schlüssel einfügen':'Paste key','YouTube-Schlüssel':'YouTube key','Prüfen':'Check','Schlüssel löschen':'Delete key','Der Schlüssel bleibt auf deinem Handy und geht nur an Google. Gib ihn niemandem weiter. Google erlaubt damit 100 Suchen am Tag.':'The key stays on your phone and is only sent to Google. Never share it. Google allows 100 searches a day with it.',
'Deine Blase diese Woche':'Your bubble this week','Neue Quellen finden':'Find new sources','Kanäle von unabhängigen Videoseiten, die du wahrscheinlich nicht kennst.':'Channels from independent video sites you probably don’t know.',
'Einstellungen':'Settings','5 Videos':'5 videos','10 Videos':'10 videos','20 Videos':'20 videos','Endlos':'Endless','Nach einem Video':'After a video','Anhalten':'Stop','Egal':'Any','Alle':'All','Wie das Handy':'Same as phone',
'Eine KI von Google erklärt dir alte Videos: was damals los war und wie man es heute sieht. Dafür brauchst du einen eigenen kostenlosen Schlüssel.':'A Google AI explains old videos: what was going on back then and how we see it today. You need your own free key for this.','Google AI Studio':'Google AI Studio','und melde dich mit deinem Google-Konto an.':'and sign in with your Google account.','Tippe auf „API-Schlüssel erstellen“.':'Tap “Create API key”.','Damit es kostenlos bleibt: Richte bei Google für dieses Projekt keine Abrechnung ein. Ist das Tageslimit erreicht, macht die KI einfach Pause.':'To keep it free, don’t set up billing for this project at Google. If you reach the daily limit, the AI simply takes a break.','Du musst mindestens 18 sein. Die App schickt nur Angaben zum Video und deine Suchwörter an Google, Google darf sie im kostenlosen Kontingent auswerten. Gib deshalb nichts Privates in die Suche ein.':'You must be at least 18. The app only sends video details and your search words to Google, and Google may review them in the free tier. So don’t type anything private into the search.','KI-Schlüssel':'AI key',
// Abspielen und Playlist
'{} Sek.':'{} sec','{} Min.':'{} min','Das hat nicht geklappt. Die Seite antwortet gerade nicht.':'That didn’t work. The site isn’t responding right now.','Das Video lässt sich nicht abspielen, weiter geht’s.':'This video won’t play, moving on.','Zu „{}“ war nichts abspielbar.':'Nothing playable found for “{}”.','Suche „{}“ …':'Searching “{}” …','Suche etwas Neues …':'Looking for something new …','Nochmal versuchen':'Try again','„{}“ ist nicht mehr abrufbar.':'“{}” is no longer available.','Playlist zu Ende.':'End of playlist.','Nochmal suchen':'Search again','Als Nächstes':'Up next','Als Nächstes ({} von {})':'Up next ({} of {})','Als Nächstes ({} von {}, zusammen {})':'Up next ({} of {}, {} in total)','{} aus der Playlist nehmen':'Remove {} from playlist','Weitere Videos werden gesucht …':'Looking for more videos …','Noch ein Video wird gesucht …':'Looking for one more video …','Noch {} werden gesucht …':'Looking for {} more …','Schaue rein …':'Taking a look …','Hier kam kein passendes Video.':'No suitable video here.','{} ist aus. Unter „Quellen“ kannst du sie wieder anschalten.':'{} is off. You can turn it back on under “Sources”.','Playlist zu {}':'Playlist about {}',
'Eine endlose Playlist aus deinen Quellen.':'An endless playlist from your sources.','Eine Playlist mit {} zufälligen Videos aus deinen Quellen.':'A playlist of {} random videos from your sources.',
'Liegt unter „Gemerkt“ für später.':'You’ll find it under “Saved”.','Suche ähnliche Kanäle …':'Looking for similar channels …','Von hier aus weiter':'Where to go from here','Dazu habe ich keine ähnlichen Kanäle gefunden.':'I found no similar channels for this.','{} ist schon dabei.':'{} is already in your list.','{} ist jetzt eine Quelle.':'{} is now a source.','{} als Quelle merken':'Add {} as a source','Mehr davon?':'More like this?','{} entfernen':'Remove {}','Von dir':'Added by you','Von Anfang an dabei':'Included from the start','Schaue mir den Link an …':'Checking the link …','Schlüssel ist aktiv.':'Key is active.','Prüfe den Schlüssel …':'Checking the key …','Passt! „Ganz YouTube“ ist jetzt eine deiner Quellen.':'It works! “All of YouTube” is now one of your sources.','Schlüssel ist gelöscht.':'Key deleted.',
'Noch leer. Schau ein paar Videos, dann füllt sich das hier.':'Still empty. Watch a few videos and this will fill up.','Ein Video, {} von {} Themen.':'One video, {} of {} topics.','{} Videos, {} von {} Themen.':'{} videos, {} of {} topics.','Ziemlich viel {}.':'Quite a lot of {}.','„Überrasch mich“ steuert jetzt gegen.':'“Surprise me” is now steering against it.','{}, {} gesehen, Playlist starten':'{}, {} watched, start playlist','Suche Kanäle …':'Looking for channels …','Hier ist gerade nichts dabei. Probier ein anderes Thema.':'Nothing here right now. Try another topic.','Zufälliges Thema':'Random topic','Alle abspielen':'Play all','Später ansehen':'Watch later','Noch nichts gespeichert.':'Nothing saved yet.','Noch nichts dabei.':'Nothing here yet.',
// KI
'KI-Schlüssel ist aktiv.':'AI key is active.','Passt! Die KI-Einordnung ist bereit.':'It works! AI context is ready.','Google nimmt den KI-Schlüssel nicht an. Prüfe, ob du ihn vollständig kopiert hast.':'Google rejects this AI key. Check that you copied all of it.','Das kostenlose Limit ist gerade erreicht. Später geht es wieder.':'The free limit has been reached for now. It will work again later.','Die KI antwortet gerade nicht.':'The AI isn’t responding right now.','Die KI schaut sich die Angaben an …':'The AI is reading the details …','Damals':'Back then','Heute':'Today','Achte mal darauf':'Watch out for','Geschätzt um {}':'Estimated around {}','Richte zuerst den kostenlosen KI-Schlüssel ein.':'Set up the free AI key first.',
// Quellen
'YouTube läuft nur in der installierten App.':'YouTube only works in the installed app.','YouTube nimmt den Schlüssel nicht an. Prüfe, ob du ihn vollständig kopiert hast.':'YouTube rejects this key. Check that you copied all of it.','YouTube sperrt gerade: Entweder ist das Tageslimit erreicht oder die „YouTube Data API v3“ ist noch nicht aktiviert.':'YouTube is blocking requests: either the daily limit is reached or the “YouTube Data API v3” isn’t enabled yet.','Keine deiner eingeschalteten Quellen kennt Videos aus dieser Zeit. Schalte eine von archive.org an.':'None of your active sources has videos from this era. Turn on one from archive.org.','Alle Quellen sind aus. Schalte unter „Quellen“ mindestens eine an.':'All sources are off. Turn on at least one under “Sources”.','Aus dieser Zeit haben deine Quellen gerade nichts Passendes. Schieb den Zeitregler ein Stück weiter.':'Your sources have nothing suitable from this era right now. Move the time slider a little.','Gerade antwortet keine deiner Quellen mit einem passenden Video.':'None of your sources is returning a suitable video right now.','Kein Internet.':'No internet.','Gib mindestens ein Wort ein.':'Enter at least one word.','Die Suche ist gerade nicht erreichbar.':'Search isn’t available right now.','Zu „{}“ haben deine Quellen nichts.':'Your sources have nothing for “{}”.','Das sieht nicht wie ein vollständiger Schlüssel aus.':'That doesn’t look like a complete key.','YouTube-Kanäle lassen sich nur in der installierten App hinzufügen.':'YouTube channels can only be added in the installed app.','Das ist kein Link zu einem YouTube-Kanal oder Video.':'That’s not a link to a YouTube channel or video.','Den Kanal konnte ich bei YouTube nicht finden.':'I couldn’t find that channel on YouTube.','Darin steckt kein Link.':'There’s no link in there.','Der Link ist nicht lesbar.':'That link can’t be read.','{} wird noch nicht unterstützt.':'{} isn’t supported yet.','Nimm bei archive.org den Link zu einer Sammlung oder einem Video.':'For archive.org, use the link to a collection or video.','Das gibt es bei archive.org nicht.':'That doesn’t exist on archive.org.','Zu diesem Video gibt es keine Sammlung.':'There’s no collection for this video.','Nimm bei Wikimedia Commons den Link zu einer Kategorie.':'For Wikimedia Commons, use the link to a category.','Nimm den Link zu einer Veranstaltung oder einem Vortrag.':'Use the link to an event or a talk.','Diese Seite kann ich im Browser nicht auslesen, das geht nur in der installierten App.':'I can’t read this site in the browser, only in the installed app.','Auf {} habe ich keine auslesbaren Videos gefunden.':'I found no readable videos on {}.',
'PeerTube-Netz':'PeerTube network','Unabhängige Videoseiten weltweit':'Independent video sites worldwide','Prelinger-Archiv':'Prelinger Archives','Alte Lehr- und Werbefilme':'Old educational and advertising films','Klassische Cartoons':'Classic cartoons','Computer-Fernsehen der 80er und 90er':'Computer TV from the 80s and 90s','Filme aus US-Behörden, archive.org':'US government films, archive.org','Freie Videos auf archive.org':'Free videos on archive.org','Bunt gemischt, von Leuten hochgeladen':'A mixed bag, uploaded by people','Animationsfilme und Making-ofs':'Animated films and making-ofs','Raumfahrt':'Space flight','Vorträge, media.ccc.de':'Talks, media.ccc.de','Bunt gemischt':'A mixed bag','Ganz YouTube':'All of YouTube','Zufällige Themen, über deinen Schlüssel':'Random topics, using your key','Ganze Videoseite':'Whole video site',
'Bunt durcheinander':'All mixed up','Vor 1950':'Before 1950','50er':'1950s','60er':'1960s','70er':'1970s','80er':'1980s','90er':'1990s','2000er':'2000s','2010er':'2010s','Ab 2020':'Since 2020',
'Erklärung':'Explanation',
'Erklären':'Explain',
'Mehr':'More',
'Sobald du eine Zeit wählst, kommen nur Videos, bei denen ein Jahr angegeben ist. Alte Filme kommen fast alle von archive.org. Bei YouTube und PeerTube zählt das Jahr, in dem das Video hochgeladen wurde.':'Once you pick an era, you only get videos with a known year. Old films almost all come from archive.org. For YouTube and PeerTube, the upload year counts.',
'Aus allem, was an ist, wird gezogen. Tippe auf einen Namen, um hineinzuschauen.':'Videos are drawn from everything that is switched on. Tap a name to take a look.',
'YouTube geht am schnellsten so':'The fastest way to add YouTube',
'So bekommst du die 15 neuesten Videos eines Kanals.':'This gives you a channel’s 15 newest videos.',
'Bunt ist, was du schon geschaut hast. Tippe auf ein Thema, dann startet eine Playlist dazu.':'Colored topics are ones you’ve watched. Tap a topic to start a playlist about it.',
'Kanäle von unabhängigen Videoseiten, die du wahrscheinlich nicht kennst. Name antippen: reinschauen. Plus: als Quelle merken.':'Channels from independent video sites you probably don’t know. Tap a name to take a look, or plus to add it as a source.',
'Playlist':'Playlist',
'Umfang':'Size',
'30 Minuten':'30 minutes',
'1 Stunde':'1 hour',
'2 Stunden':'2 hours',
'4 Stunden':'4 hours',
'Bei einer Zeit sucht die App Videos, die zusammen ungefähr so lange laufen, zum Beispiel für eine Zugfahrt.':'If you pick a duration, the app finds videos that add up to roughly that time, for a train ride for example.',
'Videolänge':'Video length',
'Unter 3 Min.':'Under 3 min',
'Unter 10 Min.':'Under 10 min',
'10 bis 30 Min.':'10 to 30 min',
'Über 30 Min.':'Over 30 min',
'Weiter':'Continue',
'Start':'Start',
'In der App':'In the app',
'Auswahl':'Selection',
'Gegensteuern':'Counter-steer',
'An':'On',
'Aus':'Off',
'Ist es an, bringt „Überrasch mich“ öfter Themen, die du sonst selten schaust. Ist es aus, entscheidet reiner Zufall.':'When on, “Surprise me” brings up topics you rarely watch more often. When off, it’s pure chance.',
'Videosprache':'Video language',
'Deutsch':'German',
'App':'App',
'Sprache':'Language',
'KI-Erklärung':'AI explanation',
'Automatisch':'Automatic',
'Auf Tippen':'On tap',
'Automatisch heißt: Bei alten Videos erscheint die Erklärung von selbst. Sonst tippst du unter dem Video auf „Erklären“.':'Automatic means the explanation appears by itself for old videos. Otherwise tap “Explain” below the video.',
'KI-Schlüssel einrichten (kostenlos)':'Set up AI key (free)',
'KI, kann falsch sein':'AI, may be wrong',
'Die KI kennt nur Titel und Beschreibung. Das Video selbst hat sie nicht gesehen.':'The AI only knows the title and description. It has not seen the video itself.',
'Eine Zufalls-Playlist aus deinen Quellen, etwa {}.':'A random playlist from your sources, about {}.',
'Mag ich':'Like',
'Müll':'Trash',
'Teilen':'Share',
'Schlaf-Timer':'Sleep timer',
'15 Minuten':'15 minutes',
'90 Minuten':'90 minutes',
'Nach diesem Video':'After this video',
'Die App sucht dann mit Wörtern in dieser Sprache. Quellen, die keine Sprache angeben, setzen so lange aus. Deine eigenen YouTube-Kanäle und Feeds laufen weiter.':'The app then searches with words in that language. Sources that don’t state a language sit out. Your own YouTube channels and feeds keep playing.',
'Keine deiner eingeschalteten Quellen kennt Videos in dieser Sprache. Schalte das PeerTube-Netz an.':'None of your active sources has videos in this language. Turn on the PeerTube network.',
'Oft Müll, kommt seltener':'Often trash, shown less',
'Weg damit. Das Video kommt nicht wieder.':'Gone. This video won’t come back.',
'Rückgängig':'Undo',
'Ist wieder erlaubt.':'Allowed again.',
'Gute Nacht.':'Good night.',
'Weiterschauen':'Keep watching',
'Schlaf-Timer ist aus.':'Sleep timer is off.',
'Nach diesem Video ist Schluss.':'It will stop after this video.',
'Die Box blendet nach dieser Zeit sanft aus: {}.':'The box will gently fade out after {}.',
'Gefunden mit Bubble-Breaker':'Found with Bubble-Breaker',
'Die Karte wurde als Bild gespeichert.':'The card was saved as an image.',
'Weltraum':'Space','Meer':'Ocean','Musik':'Music','Geschichte':'History','Handwerk':'Crafts','Tiere':'Animals','Trickfilm':'Animation','Kochen':'Cooking','Technik':'Tech','Reisen':'Travel','Kunst':'Art','Natur':'Nature','Eisenbahn':'Railway','Garten':'Garden','Philosophie':'Philosophy','Retro-Spiele':'Retro games','Fotografie':'Photography','Fahrrad':'Cycling','Theater':'Theatre','Kurzfilm':'Short film','Wissenschaft':'Science','Stadt':'City','Berge':'Mountains','Interview':'Interviews'
};
// Fehlt in einer Sprache etwas, steht es auf Englisch da.
const DICT = LANG === 'de' ? null : { ...EN, ...(MORE[LANG] ? Object.fromEntries(MORE_KEYS.map((k, i) => [k, MORE[LANG][i]])) : {}) };
const tr = k => DICT ? DICT[k] ?? k : k; // für feste Namen; Unbekanntes (Kanalnamen) bleibt
function tx(s, ...v) { const k = s.join('{}'); if (DICT && !(k in DICT)) console.warn('fehlt: ' + k); let i = 0; return tr(k).replace(/\{\}/g, () => v[i++]); }
if (DICT) { // feste Texte der Seite
  document.documentElement.lang = LANG; if (LANG === 'ar') document.documentElement.dir = 'rtl';
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, n => /SCRIPT|STYLE/.test(n.parentNode.nodeName) ? 2 : 1);
  for (let n; n = w.nextNode();) { const k = n.data.trim(); if (!k || k === 'i') continue; if (k in DICT) n.data = n.data.replace(k, () => DICT[k]); else console.warn('fehlt: ' + k); }
  for (const e of document.querySelectorAll('[placeholder],[aria-label]')) for (const a of ['placeholder', 'aria-label']) { const k = e.getAttribute(a); if (k) { if (!(k in DICT)) console.warn('fehlt: ' + k); e.setAttribute(a, tr(k)); } }
}
