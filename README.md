# cutie's big day 🎂

A self-contained, single-page birthday website: a pastel cake with blow-out candles, drifting pastel glows and twinkling sky details, a hand-drawn cartoon meadow that dances when tapped, a hand-written letter with a secret compartment, an animated photo-card carousel, six pop-able wish balloons, a scratch-off fortune, a hug button, a wrapped surprise, confetti, and a browser-generated music-box version of "Happy Birthday."

No frameworks, no build step, and no third-party images or audio — just three main files, your local photos, and a few secrets.

## Run it

Open `index.html` in a browser. That's it.

For the optional "blow for real" microphone feature, serve the folder over localhost (some browsers block microphone access on `file://`):

```bash
cd /Users/apple/Documents/birthday
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Personalize it

- **Quickest way:** add a name to the URL:
  `index.html?name=Sophie`

  This updates the hero, the letter salutation, the footer, the page title, and the social preview title.

- **Permanent way:** update the default name in all `.js-name` spans and the page and social-preview titles in `index.html`.

- **Age counter:** change `BIRTH_DATE` near the top of `script.js` to the real birth date, in `YYYY-MM-DD` format. The card shows the age in years plus total days alive and refreshes automatically.
- **Letter:** edit the copy directly in `index.html`.
- **Photo carousel:** it uses all 13 photos in `photos/web/`. Replace a photo (or update its `src` in `index.html`) and update its caption and `alt` text. Photos display in portrait 3:4 cards.
- **Featured photo:** `photos/photo_2026-12-06_12-57-19.jpg` appears as the centered photo card below the hero.
- **Surprise gift photos:** the wrapped-present dialog randomly selects from all 13 carousel photos each time it opens and avoids immediate repeats. The HTML fallback uses `photos/web/Messenger_creation_C1457EDF-61C0-436A-802E-F56DC8F16087.jpeg`.
- **Balloon wishes:** edit the `wishes` array near the bottom of `script.js`.
- **Birthday fortunes:** edit the `fortunes` array in `script.js`.
- **Hidden notes:** the secret P.S. copy is in `index.html`; the gift-dialog copy and coupon are there too.
- **Colors:** all colors live as custom properties at the top of `styles.css` (`--pink`, `--lilac`, `--butter`, `--mint`, etc.).

## Music

The soundtrack loops continuously until the sound toggle is turned off. It first looks for `music.mp3` in this folder; if present it plays that, otherwise it falls back to the built-in music-box melody. The little pop/sparkle sound effects are separate and still work.

On page load the site tries to start the music immediately. Browsers usually block audible autoplay, so the top-right button pulses **“tap for music”** and the first tap/click/keypress starts it. The music keeps looping until you turn it off with the top-right button.

The requested **“HBD Kmeng Toch”** track is in place as `music.mp3`. If you ever swap it, only use audio you have the right to share. If your file is `.m4a`, `.mp4`, or another name, change `backgroundSongUrl` near the audio section of `script.js`.

## Nice things to try

- Tap each candle flame — or press **Blow them out**.
- Tap the cartoon meadow and the girl, bunny, and balloon jump into a little dance. Everything in the scene — clouds, glasses-blink, balloon sway, butterfly, flowers — is hand-built SVG, no images.
- Click **🎤 blow for real** and actually blow at your microphone (Chrome/Safari/Edge; permission is never requested until you click).
- The music starts on first interaction (browser autoplay rules) and loops `music.mp3` or the built-in melody until you turn it off with the top-right toggle.
- The carousel starts on photo 7, then advances every 3 seconds while in view. Swipe, use the arrow buttons, or focus it and use ←/→ to browse; the **07/13 badge** pauses/resumes autoplay, and hovering or keyboard-focusing the carousel also holds it still.
- On desktop, move the mouse for a little sparkle trail and click anywhere for a ripple burst.
- Pop all six balloons to unlock the bonus wish.
- Scratch the gold card for a birthday fortune — then pull another one.
- Send a hug (there is no hug limit).
- **Secret #1:** click the wax seal on the letter for a hidden postscript.
- **Secret #2:** open the wrapped gift beneath the finale for one last surprise.
- **Secret #3:** type `cake` anywhere (or tap the `cake` word in the footer) for a tiny confetti secret.
- **Bonus surprises:** tap **Reveal another tiny surprise** beneath the gift to cycle through extra birthday notes.
- Open the wrapped gift again to reveal another random photo, caption, and accessible description.
- Everything respects `prefers-reduced-motion` and works without JavaScript, apart from the interactive extras.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Structure and copy |
| `styles.css` | The whole pastel-cake design |
| `script.js` | Candles, mic detection, confetti, cartoon meadow, carousel, balloons, scratch-off fortune, hugs, secrets, music, personalization |
| `photos/web/` | The 13 photos used by the carousel and gift dialog |

Fonts are loaded from Google Fonts (Baloo 2, Quicksand, Caveat) with rounded system fallbacks.
