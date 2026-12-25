# Cinematic film

A Claude skill that turns an idea into a short film, like a launch video or a mini documentary: fast face cuts, highlighted headlines, pictures inside big numbers, low trailer sounds. No filming, no editing app.

## What you need

- The Claude desktop app with a plan that includes the Code tab
- Node, free, from https://nodejs.org (the big LTS button)
- About 1.5 GB of free space
- Windows, Mac or Linux. It was tested on Windows 11 only.

## Set it up (once)

1. Download [cinematic-film.zip](https://github.com/TeeemuAI/TeemuAI-Skills/raw/main/downloads/cinematic-film.zip).
2. In the Claude app, open **Plugins**, click **Add**, then **Upload plugin**, and choose the ZIP file. If you see **Customize** instead: **Skills**, **+**, **Create skill**, **Upload a skill**.
3. Open the **Code** tab and check that it runs on **Local**.
4. Type: *Set up the cinematic film skill.* It downloads what it needs. This takes a few minutes.

## Make a film

Type something like: *Make a 30 second cinematic film about how my grandfather started our bakery.* Add photos, a script or a voice recording if you have them.

Claude shows you the script and pictures of the scenes first, then makes the film on your own computer.

## Good to know

- Your own voice and photos make the best films. Without them, Claude can use a free AI voice and free pictures from the web.
- Some free pictures need a credit where you post. Claude gives you the list.
- Check facts and picture licences before you post. You're responsible for what you publish.
- It uses free tools with their own licences. The main one, Remotion, is free for individuals and companies of up to three people; larger companies need a licence (https://remotion.dev/license). The AI voice is Kokoro (Apache-2.0), and the speech recognition uses OpenAI's Whisper (MIT).
