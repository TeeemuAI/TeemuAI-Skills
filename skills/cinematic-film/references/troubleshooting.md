# Troubleshooting

**"was not found after ..."** The words in `at` don't match the transcript, or the scenes aren't in spoken order. Copy them from `words.json`. Numbers are often written as digits. If the transcript is wrong, fix the `w` text there.

**A scene is too short.** The next scene starts too soon. Move one of them with `shift`, or drop one.

**Eyes jump in the face cuts.** One picture has wrong `eyes`. Look at `stills` for the moments of the cuts, run `grid` on that picture and read them again. The first pair is the eye on the left side of the picture.

**A portrait has soft, dark edges.** The picture is smaller than the frame at that size. That's on purpose; use a picture with more room around the head to avoid it.

**The picture search finds nothing or doesn't answer.** Use fewer and more general words, wait a minute, or save a picture straight from Wikimedia Commons with its title: `get "File:Name.jpg" name`. The person's own pictures always work.

**The AI voice says a name wrong.** Write it the way it sounds in the script file, make the voice again, then fix the spelling in `words.json`.

**Setup fails.** Nearly always the internet connection, or a company network that blocks downloads. Run it again: it continues where it stopped. It downloads from npm, huggingface.co (voice and speech models) and remotion.dev (browser).

**A security program blocks a file.** Don't switch protection off. Windows Smart App Control often blocks the downloaded browser; the skill then uses the installed Chrome or Edge by itself. If something else is blocked, tell the person which file it was and let them or their IT person decide.

**Rendering is slow.** Close other programs, and use `draft` while trying things.

**Start over.** Delete the job's folder in `~/.cinematic-film/jobs/`. Ask before deleting anything the person might want. Deleting the whole `~/.cinematic-film` folder removes the engine and frees about 1.5 GB.
