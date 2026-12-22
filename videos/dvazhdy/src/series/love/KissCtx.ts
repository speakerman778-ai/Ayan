import React from 'react';
/** kiss pose of a front-facing head (figure units): dx shifts the head on a bent neck towards the partner,
    mx moves the nose and mouth to that side of the face; the side lock there is tucked away */
export type KissPose = {dx: number; /** head down on the shoulders: a short neck */ dy?: number; mx: number; hideMouth?: boolean};
export const KissCtx = React.createContext<KissPose | null>(null);
