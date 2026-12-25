import React from 'react'; import { registerRoot, Composition } from 'remotion'; import { Film } from './Film.jsx'; import { SIZES } from './plan.js';
const D = { film: { scenes: [] }, words: [], meta: { voiceEnd: 1 }, plan: { frames: 30, scenes: [], cues: [], words: [], lead: 0 } };
registerRoot(() => <Composition id="film" component={Film} width={1080} height={1920} fps={30} durationInFrames={30} defaultProps={D} calculateMetadata={({ props }) => { const [width, height] = SIZES[props.film.size] ?? SIZES.vertical; return { width, height, durationInFrames: props.plan.frames }; }} />);
