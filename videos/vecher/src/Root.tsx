import React from 'react';
import {Composition} from 'remotion';
import {Preview} from './Preview';

export const Root: React.FC = () => (
	<Composition id="Preview" component={Preview} width={1080} height={1920} fps={30} durationInFrames={90} />
);
