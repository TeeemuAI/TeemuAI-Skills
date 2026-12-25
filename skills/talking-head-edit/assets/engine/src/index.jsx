import React from 'react'; import { registerRoot, Composition } from 'remotion'; import { Edit } from './Edit.jsx';
const D = { edit: { beats: [] }, words: [], meta: { frames: 30, fps: 30, dur: 1, heads: [[600, 540]], headTop: 600 } };
registerRoot(() => <Composition id="edit" component={Edit} width={1080} height={1920} fps={30} durationInFrames={30} defaultProps={D} calculateMetadata={({ props }) => ({ durationInFrames: props.meta.frames })} />);
