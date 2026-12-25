# Troubleshooting

**"was not found after ..."** The words in `say` don't match the transcript. Copy them from `words.json`, in order. The message shows what comes next. If the transcript itself is wrong, fix the `w` text in `words.json`.

**Cut-out is wrong.** A bad cut-out comes from the footage: dark clothes on a dark wall, strong light from behind, or another person in the frame. Try another part of the clip with `--from` and `--to`. If it's only the edge flickering, `"background": "soft"` hides most of it.

**Big word is hidden by the head.** Lower `overlap` to 0.1, use a shorter word, or use `"place": "front"` for that beat. If there's little room above the head, `"background": "soft"` makes space.

**Prep stops or the computer runs out of memory on the graphics card.** Run it again with `--cpu`. Slower, same result.

**Setup fails.** Nearly always the internet connection, or a company network that blocks downloads. Run it again: it continues where it stopped. It downloads from npm, github.com (cut-out model), huggingface.co (speech model) and remotion.dev (browser).

**A security program blocks a file.** Don't switch protection off. Windows Smart App Control often blocks the downloaded browser; the skill then uses the installed Chrome or Edge by itself. If something else is blocked, tell the person which file it was and let them or their IT person decide.

**Words are timed slightly early or late.** Change the `s` value of that word in `words.json` by hand, by about 0.1.

**Rendering is slow.** Close other programs, use `draft` while trying things, and keep videos under 45 seconds.

**Start over.** Delete the job's folder in `~/.talking-head-edit/jobs/`. Ask before deleting anything the person might want. Deleting the whole `~/.talking-head-edit` folder removes the engine and frees about 1.5 GB.
