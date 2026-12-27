import React from 'react';
import {Composition} from 'remotion';
import {Cherta, CHERTA_SECONDS, CHERTA_SHOTS} from './series/love/ChertaFilm';
export const ChertaRoot: React.FC = () => <Composition id="Cherta" component={Cherta} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(CHERTA_SECONDS * 30)} defaultProps={{dbg: false, mute: false}} calculateMetadata={() => ({props: {dbg: false, mute: false, shots: CHERTA_SHOTS} as never})} />;
