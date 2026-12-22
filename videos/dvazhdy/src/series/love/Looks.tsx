import React from 'react';

/* Side characters reuse the Даша/Тим rigs with their own look: hair colours and style, eye colour, accessories.
   AnimeFig puts the look in this context; GirlBust/BoyBust (and their eyes) read it. No look = Даша / Тим as before. */
export type HairPal = {top: string; base: string; dk: string; fr: string; line: string; hi: string};
export type IrisPal = {dk: string; mid: string; lt: string};
export type CharLook = {
	hair?: HairPal; iris?: IrisPal;
	/** girls: long (Даша), pony (high ponytail), bob (to the jaw), bun (adults) */
	style?: 'long' | 'pony' | 'bob' | 'bun' | 'pigs';
	/** boys: curly (Тим/Егор), short, side, spiky, messy, long */
	bstyle?: 'curly' | 'short' | 'side' | 'spiky' | 'messy' | 'long' | 'fluffy' | 'fluffy2' | 'tousled' | 'tousled2' | 'medium' | 'medium2' | 'jagged' | 'jagged2' | 'helmet' | 'helmet2' | 'shag' | 'shag2';
	/** dark hair ends (girls, long hair) */ tips?: string; /** big glossy eyes. shine: a star in the pupil; yan (Юна): soft and wet, in the cold expressions wide, empty, with a thin crescent glint */ eyes?: 'shine' | 'yan' | 'ice'; /** eye shape: top, bottom, half width, lash weight, outer corner drop, iris scale, lashes */ eyeK?: {top?: number; bot?: number; w?: number; lash?: number; drop?: number; iris?: number; lashes?: number}; /** neat fringe of soft rounded strands instead of the zig-zag */ neat?: boolean; hairLen?: number; /** crescent hair clip instead of the star */ moon?: boolean; /** small scar over his right brow */ scar?: boolean;
	clip?: boolean; glasses?: boolean; stache?: string; adult?: boolean; scrunchie?: string; skin?: string;
};
export const LookCtx = React.createContext<CharLook>({});
export const useLook = () => React.useContext(LookCtx);

export const HAIRS: Record<string, HairPal> = {
	plum: {top: '#9a7cb4', base: '#8a6ca6', dk: '#7c609a', fr: '#644a84', line: '#4e3868', hi: '#cdb8e6'},
	ginger: {top: '#f09a5a', base: '#e07e40', dk: '#c4622a', fr: '#a84e1e', line: '#8a3c14', hi: '#ffd0a4'},
	chestnut: {top: '#8a5a40', base: '#764832', dk: '#623a28', fr: '#4e2c1e', line: '#3e2216', hi: '#c89a7c'},
	black: {top: '#4a4458', base: '#3a3446', dk: '#2e2a38', fr: '#24202c', line: '#181520', hi: '#8a86a0'},
	ash: {top: '#b8b0a8', base: '#a29a92', dk: '#8a827a', fr: '#726a62', line: '#5a524c', hi: '#e6e0da'},
	sand: {top: '#bb8d4a', base: '#a97a3a', dk: '#8a5e26', fr: '#6c4618', line: '#5e3c12', hi: '#ecc994'},
	auburn: {top: '#c0683e', base: '#a8542e', dk: '#8e4424', fr: '#74361c', line: '#5a2814', hi: '#f0b08a'},
	navy: {top: '#4a5a8a', base: '#3c4a78', dk: '#303c66', fr: '#262f52', line: '#1a2240', hi: '#9aaad8'},
	blonde: {top: '#f2d48a', base: '#e6c070', dk: '#d0a656', fr: '#b88c40', line: '#8e6a2a', hi: '#fff0c4'},
	rose: {top: '#f4b4c8', base: '#e89ab2', dk: '#d6809c', fr: '#bc6684', line: '#8e4460', hi: '#ffe0ea'},
	/* «47 раз»: Юна — нежно-розовый, Юки — тёмно-русый */
	blush: {top: '#fde2ea', base: '#f8cedb', dk: '#efb9cb', fr: '#dfa0b8', line: '#a8607e', hi: '#fffafc'},
	darkbrown: {top: '#6a5048', base: '#543e38', dk: '#44302c', fr: '#342422', line: '#241816', hi: '#a88c80'},
	mint: {top: '#7cc4b4', base: '#62ae9e', dk: '#4c9686', fr: '#3a7c6e', line: '#2c6256', hi: '#c4eee4'},
};
export const IRISES: Record<string, IrisPal> = {
	violet: {dk: '#5a3ca2', mid: '#a888e6', lt: '#dccbf8'},
	blue: {dk: '#173a6a', mid: '#3c76b6', lt: '#93c8ee'},
	green: {dk: '#1e5a3a', mid: '#3e9a62', lt: '#a8e2b8'},
	amber: {dk: '#6a3e12', mid: '#c07c2a', lt: '#f4cc88'},
	rose: {dk: '#8a1e48', mid: '#e0507e', lt: '#ffb8cc'},
	grey: {dk: '#2e3440', mid: '#6a7484', lt: '#c4ccd8'},
	ice: {dk: '#1c4a94', mid: '#4aa2ea', lt: '#bdeeff'},
	turq: {dk: '#0e5a66', mid: '#2ab4ba', lt: '#a6f0ec'},
	greyblue: {dk: '#2a3c56', mid: '#6a8cae', lt: '#c4d8ea'},
	brown: {dk: '#3e2416', mid: '#7a4a2e', lt: '#c89a78'},
};
