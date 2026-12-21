import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Vanna} from './Vanna';
registerRoot(() => <Composition id="Vanna" component={Vanna} width={1080} height={1920} fps={30} durationInFrames={82 * 30} defaultProps={{audio: true}} />);
