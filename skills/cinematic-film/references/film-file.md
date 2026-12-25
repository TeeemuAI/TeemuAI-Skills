# The film file

`film.json` in the job folder.

```json
{
  "size": "vertical",
  "lead": 2.4,
  "accent": "#ff5a1f",
  "scenes": [
    { "at": "start", "type": "faces", "images": [
      { "image": "pilot.jpg", "eyes": [0.51, 0.33, 0.59, 0.32] },
      { "image": "engineer.jpg", "eyes": [0.42, 0.40, 0.56, 0.41] } ] },
    { "at": "it started", "type": "picture", "image": "workshop.jpg", "old": true, "in": "shutter", "caption": "It started in a workshop" },
    { "at": "twelve seconds", "type": "count", "to": 12, "label": "seconds" },
    { "at": "the world", "type": "headline", "text": "The headline exactly as printed", "mark": "exactly", "source": "Newspaper, date" },
    { "at": 21.5, "type": "end", "text": "Your name" }
  ]
}
```

## The film

| Field | Meaning |
|---|---|
| `size` | `vertical` (1080x1920, default), `wide` (1920x1080) or `square` (1080x1080). |
| `lead` | Seconds before the voice starts (default 0). 2 to 3 seconds of fast faces is a strong opening. |
| `tail` | Seconds after the last word (default 1.2). |
| `accent` | Hex colour of the tile in `flash` and one colour in `network`. |
| `music`, `musicVolume` | A sound file in the job folder and its volume (default 1). It gets quieter under the voice by itself. |
| `drone` | `false` turns off the quiet low tone. Do that when there is music. |
| `grain` | `false` turns off the film grain. |

## Every scene

| Field | Meaning |
|---|---|
| `at` | When it starts: the spoken words, `"start"`, or film seconds. Words are searched in order, so scenes go in spoken order. A scene lasts until the next one. |
| `shift` | Moves the start in seconds. `-0.4` cuts just before the word, which often feels better. |
| `in` | How it starts: `none`, `pixel` (out of big pixels), `shutter` (two halves slide apart). |
| `sound` | `hit` (big and low), `soft`, `air`, `riser` or `none`. Each type has a sensible default. |

## Scene types

| `type` | What it does | Fields |
|---|---|---|
| `faces` | Portraits in faster and faster cuts with the eyes always in the same spot | `images`: names, or `{ "image", "eyes" }` |
| `picture` | A picture with a slow push in | `image`, `caption` (small line) or `title` (wide capitals), `focus`, `zoom`, `push`, `bw`, `dim` (0 to 1), `old` (old film look) |
| `video` | A clip, without its sound | `video`, `from` (seconds), `caption`, `title`, `focus`, `bw`, `dim` |
| `mask` | A picture inside a huge word or number, then the camera flies through it | `text` (up to about 6 characters), `image` (busy and dark works best) |
| `flash` | A coloured tile holds still while pictures race behind it | `text` (up to 5 characters), `images` (4 or more) |
| `type` | Two to four huge words that type themselves as they are said | `text`: a list, one per line; `image`, `eyes` |
| `headline` | A newspaper headline with a marker stroke | `text`, `source`, `mark` (part of `text`), `image` |
| `stack` | Several headlines land on top of each other | `items`: up to 5 of `{ "text", "source" }`, `image` |
| `name` | A portrait with a name wiped in | `text`, `image`, `eyes`, `logo` |
| `count` | A number that counts up while the camera pulls back | `to`, `from`, `prefix`, `suffix`, `label` |
| `network` | A drawn network that changes style four times | only for technology subjects |
| `words` | The narration word by word over a picture. Keep it to about eight words | `image`, `eyes` |
| `black` | Nothing. Silence before a big line | |
| `end` | Closing line on black | `text`, `logo` |

`focus` is the part of the picture to keep, as shares from the left and the top: `[0.5, 0.3]`. `bw` makes it black and white; portraits are black and white unless `"bw": false`.

`eyes` is `[x1, y1, x2, y2]`: the left eye and the right eye **as you see them in the picture**, as shares of its width and height. Run `grid` on the picture and read them off, to about 0.01. Without `eyes` a picture in `faces` is only centred, and the effect is lost. A face smaller than about a tenth of the picture turns blurry.

Copy pictures, clips and music into the job folder and use just their file names.
