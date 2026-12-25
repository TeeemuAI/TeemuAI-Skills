# The edit file

`edit.json` in the job folder. Only `beats` is needed.

```json
{
  "font": "Outfit",
  "colors": { "main": "#ffd24d", "second": "#ff5bd1", "text": "#ffffff", "slant": -9 },
  "background": "natural",
  "captionWords": 1,
  "beats": [
    { "say": "I tried two cheap lamps", "small": "I tried two", "big": "cheap", "tail": "lamps",
      "cards": [ { "image": "lamp-a.jpg", "label": "Lamp A" }, { "image": "lamp-b.jpg", "label": "Lamp B" } ], "hold": 1.2 },
    { "say": "here's exactly how they compare", "small": "here's", "big": "exactly", "tail": "how they compare", "color": "second", "sound": true },
    { "say": "comment lamp", "small": "comment", "big": "lamp" }
  ]
}
```

## Beats

| Field | Meaning |
|---|---|
| `say` | The exact words spoken during this beat, copied from the transcript. It sets the timing. Any words in it that you don't show as `small`, `big` or `tail` still appear as small captions. Beats go in spoken order. |
| `big` | The word behind the head. It appears when it is said. Its size adjusts to the space above the head. |
| `overlap` | How deep the word sits behind the head, 0 to 0.35 (default 0.2). |
| `small`, `tail` | The white line above, and the white line beside the head. Each is one unbroken run of spoken words. Each appears when it is said. |
| `color` | `main` (default), `second`, `text` or a hex code. |
| `cards` | One or two pictures from the job folder: `image`, and a short `label` if useful. |
| `cardsAt` | The spoken words that bring the cards in. Default: just after the big word. |
| `icons` | Up to three pictures with a see-through background (logos, objects) that float beside the person. |
| `hold` | Seconds to stay after the last word of `say` (default 0.55). It always stops when the next beat starts, so if that comes too soon, move words from one beat's `say` to the other. |
| `place` | `"front"` puts the big word on the chest, in front. Good for one beat for variety. The small captions move below it. |
| `sound` | `true` for a soft hit when the big word lands. |

`big`, `small` and `tail` must be inside `say`. To show something other than the spoken words, write `shown=spoken`: `"big": "5M=five million"`. Commas and dashes don't matter when matching.

Copy pictures and videos into the job folder and use just their file names.

## Everything else

| Field | Meaning |
|---|---|
| `font` | `Outfit` (default), `Montserrat`, `Poppins` or `Inter`. |
| `background` | `natural` or `soft`. Without it, the engine picks `soft` when there's little room above the head. |
| `captions` | `false` turns the small captions off. |
| `captionWords` | 1 (default) to 4 words at a time. |
| `grade` | `"none"` keeps the original colours. |
| `camera` | `[ { "at": "start", "zoom": 1.25 }, { "at": "here's exactly", "zoom": 1.05 } ]`. `at` takes spoken words, `start` or seconds. Zoom 1 to 1.6. Leave it out for automatic moves. |
| `music`, `musicVolume` | A sound file in the job folder, and its volume (default 0.08). |

## Footage behind you

For reactions, or to talk over a clip:

```json
{
  "behind": {
    "credit": "@creator",
    "shots": [
      { "at": "start", "video": "clip.mp4", "from": 0, "mode": "split" },
      { "at": "if you're filming", "video": "clip.mp4", "from": 1.7, "mode": "front" },
      { "at": "like this", "video": "clip.mp4", "from": 22.1, "mode": "split" }
    ]
  },
  "beats": [ { "say": "comment lamp", "small": "comment", "big": "lamp" } ]
}
```

- `split`: the footage is sharp on top, the person is below. Use it while they point at the clip.
- `front`: the footage fills the screen, blurred and dark, with the person in front. Use it while they talk.
- `from` is the second in the footage where the shot starts. Its sound is always off.
- Extra settings in `behind`: `blur` (15), `dim` (0.46), `offset` (-300, moves the footage up or down in the split), `size` (1, how big the person is in front), `splitSize` (1, how big in the split).
- The footage should be vertical. Keep each position for at least 1.5 seconds.
- Use big words in the `front` parts. In a split screen there is little room for them.
