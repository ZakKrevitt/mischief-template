# House style: ink and flat colour

The visual direction for mischief sample clips. Later kits can reuse it. The image model follows the line, colour, cast, texture and set rules from the prompt. The finish is described in the prompt too, but it is applied exactly by `npm run finish -- <clip>` (see `scripts/finish.sh`), because no image model reproduces it to the pixel.

## Line

Thin dip-pen ink, about 3 to 5 px at 1080 wide. Strokes swell with pressure and end in points. Ink is warm sepia-black (#170b08), never navy or pure digital black. The finest strokes go dark red (#4d140a) and slightly see-through. Outlines wobble a little. Never thick, even, sticker-style outlines.

## Colour

Flat fills, no gradients on characters. Pick 4 or 5 colours per video from the story's world and lock them: one blue (cobalt or periwinkle), one warm skin tone used for the whole cast (hot pink, salmon or orange-red), one pale (cream or lilac), and one or two accents (gold, red, green). Skin gets one darker tone where something throws shade and one lighter tone where fat or bone catches light. Nothing else.

## Cast

Caricature, not anatomy. Give every character one silhouette and one feature you could recognise from across a room: a huge jaw, a long nose, a moustache, gold teeth, a hat, a hairstyle. Heads are big lumpy masses with small features crowded in the middle. Vary the build across the cast: one huge, one thin, one short. Leads get full detail. Extras get the same line with fewer marks. Age and weight are drawn as structure: jowls, a second chin, deep nose-to-jowl folds, stacked bags under the eyes, wrinkles that follow the skull. Eyes are small with a hooded lid, lilac whites and a thick lash line. Facial hair is solid black or pale with barbed edges.

## Texture

Short ticks and dots, never long hatching. Rows of small dashes for fur, wool and knit. Tick marks and pores on skin, bristles for stubble. Patterned cloth gets real pattern: plaid, brocade scrolls, medallions, florals. Stone gets broken course lines and branching cracks. Wood gets grain ticks and plank seams.

## Hands

Two separate hands, one lit and one in shade. Padded finger joints, crease ticks at the knuckles, a short dark nail that stops at the fingertip, knuckle bumps, and a ring where the character would wear one.

## Sets

Build each location from the story: throne room, street, farm, ship, courtroom, market, battlefield. Light is always two flat tones split by hard diagonal edges. At night, lit surfaces are pink or salmon and shadow is cobalt, under a pale moon with a soft halo. By day, the sky is pale blue, sunlit surfaces are warm and shadows are blue-violet. Interiors get one shaft of light from a window or door, falling as a warm patch on a cool room. Add one sparkle glint on any lamp, coin or blade. Behind a close-up, throw the set out of focus.

## Props

Every noun in the script gets a visual. Money, letters, weapons, food and animals are drawn in the same ink and flat colour, never left as words.

## Expressions

Give each lead at least five heads: neutral, blink, anger, smug or joy, shock. Add grief or fear if the story needs them. Open mouths are fully drawn: lip rim, dark interior, tongue, both rows of teeth one by one, gums on a grin. When a mouth opens, the jaw really drops and the chin, jowls and beard go with it. Shock is big lilac discs with pinprick pupils. Anger is small pupils, brows driven down, flared nostrils.

## Finish

Run every frame through an old-cartoon pass: soften the ink by about 1 px, then an unsharp pass (radius 5, 60 percent) so each stroke gets a faint pale rim. Add slow, slight mottling to flat fills. Blur the colour channels more than brightness and shift them 2 px off-register. Gentle bloom, warm tone, blacks lifted to deep brown, a light vignette, fine grain in brightness only. Fills stay smooth.

In the image prompt, this becomes: "Finish like an old printed cartoon: ink slightly soft with a faint pale rim on each stroke, colour printed a couple of pixels off-register, gentle warm bloom, blacks lifted to deep brown, light vignette, fine film grain. Flat fills stay smooth."
