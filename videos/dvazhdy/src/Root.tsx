import React from 'react';
import {Composition} from 'remotion';
import {Dvazhdy} from './Video';
import {Sheet} from './cartoon/Sheet';
import {DvazhdyCartoon} from './cartoon/Cartoon';
import {SubsDemo} from './subs/Karaoke';
import {KeeperPreview} from './series/Keeper';
import {OdinFilm, FILM_SECONDS} from './series/OdinFilm';
import {OdinSheetMatvey, OdinSheetVlad, OdinTrialCorridor, OdinTrialRing} from './series/Odin';
import {FutTrialField, FutTrialBench} from './series/Futbol';
import {Fut2TrialYard, Fut2TrialPenalty} from './series/Futbol2';
import {Fut2Film, FUT2_SECONDS} from './series/Fut2Film';
import {NamesFilm, NAMES_SECONDS} from './series/Names';
import {Ovo9Film, OVO9_SECONDS} from './series/ovo/Ovo9';
import {AntTrialOutside, AntTrialRoom} from './series/antarctica/Sets';
import {AntDuskOutside, AntDuskRoom} from './series/antarctica/Dusk';
import {AntMotion, MOTION_SECONDS} from './series/antarctica/Motion';
import {ZAMELO_SECONDS, ZameloFilm} from './series/zamelo/Film';
import {SideSheet} from './series/antarctica/KidSide';
import {FaceShapes} from './series/antarctica/FaceShapes';
import {FaceGirl} from './series/antarctica/FaceGirl';
import {Koleso1, KOLESO1_SECONDS} from './series/koleso/Koleso1';
import {FutFilm, FUT_SECONDS} from './series/FutFilm';
import {OknoTrialBinocular, OknoTrialHook} from './series/okno/Trial';
import {OKNO_SECONDS, OknoFilm} from './series/okno/Film';
import {REAL_SECONDS, RealFilm} from './series/real/Film';
import {WalkTest} from './series/real/WalkTest';
import {TsunTest} from './series/real/TsunTest';
import {Proba3} from './series/real/Proba3';
import {Ava} from './series/real/Ava';
import {LoveProba} from './series/love/Proba';
import {LOVE1_SECONDS, LoveFilm1} from './series/love/Film';
import {HairTest} from './series/real/HairTest';
import {HairAB} from './series/real/HairAB';
import {RealFilm2, REAL2_SECONDS} from './series/real/Film2';
import {RealFilm3, REAL3_SECONDS} from './series/real/Film3';
import {RealFilm4, REAL4_SECONDS} from './series/real/Film4';
import {Motiv, MOTIV_SECONDS} from './series/motiv/Motiv';
import {Proba5} from './series/real/Proba5';
import {GamerProbe} from './series/gamer/Probe';
import {Gamer1, GAMER1_SECONDS} from './series/gamer/Gamer1';
import {Tyap1, TYAP1_SECONDS} from './series/tyap/Tyap1';
import {School1, SCHOOL1_SECONDS} from './series/school/School1';
import {Roul1, ROUL1_SECONDS} from './series/roul/Roul1';
import {ProbeA} from './series/roul/ProbeA';
import {AnimeProba} from './series/love/AnimeFace';
import {AProbeG} from './series/love/AProbeG';
import {AnimeBodyProbe} from './series/love/AnimeBody';
import {CastProbe, LoveAvatar, SosedCastProbe, PeresCastProbe} from './series/love/Cast';
import {LoveBanner} from './series/love/Brand';
import {AnimeFigProbe, AnimeWardrobe, AnimeShyProbe, AnimeSitProbe, AnimeWalkProbe} from './series/love/AnimeFig';
import {AnimeSetsSheet} from './series/love/AnimeSets';
import {AnimeFlatSheet} from './series/love/AnimeFlat';
import {Zont1, ZONT1_SECONDS} from './series/love/ZontFilm';
import {Zont2, ZONT2_SECONDS} from './series/love/Zont2Film';
import {Sosed1, SOSED1_SECONDS} from './series/love/SosedFilm';
import {Peres1, PERES1_SECONDS} from './series/love/PeresFilm';
import {Zont3, ZONT3_SECONDS} from './series/love/Zont3Film';
import {Zont4, ZONT4_SECONDS} from './series/love/Zont4Film';
import {Zont5, ZONT5_SECONDS} from './series/love/Zont5Film';
import {Zont6, ZONT6_SECONDS} from './series/love/Zont6Film';
import {Zont7, ZONT7_SECONDS} from './series/love/Zont7Film';
import {Zont9, Zont9Proba, ZONT9_SECONDS} from './series/love/Zont9Film';
import {AProbeB} from './series/love/AProbeB';
import {ExprProba} from './series/love/ExprProba';
import {EyeProba} from './series/love/EyeProba';
import {StyleProba} from './series/love/StyleProba';
import {HeadProba, HeadProbaFull} from './series/love/HeadProba';
import {DimaHair} from './series/love/DimaHair';
import {SosedProba} from './series/love/SosedProba';
import {BackProba} from './series/love/BackFig';
import {Parta1, PARTA1_SECONDS} from './series/love/Parta1Film';
import {Parta2, PARTA2_SECONDS} from './series/love/Parta2Film';
import {Raz47, RAZ47_SECONDS} from './series/love/Raz47Film';
import {Raz47Proba} from './series/love/Raz47Proba';
import {Parta3, PARTA3_SECONDS} from './series/love/Parta3Film';
import {BlinyProba} from './series/love/Bliny';
import {ProbeB} from './series/roul/ProbeB';
import {ProbeC} from './series/roul/ProbeC';
import {RealFilm5, REAL5_SECONDS} from './series/real/Film5';
import timeline from '../public/timeline.json';

export const Root: React.FC = () => (
	<>
	<Composition id="DvazhdyCartoon" component={DvazhdyCartoon} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(timeline.total * 30)} />
	<Composition id="SubsDemo" component={SubsDemo} width={1080} height={1920} fps={30} durationInFrames={180} />
	<Composition id="KeeperPreview" component={KeeperPreview} width={1080} height={1920} fps={30} durationInFrames={72} />
	<Composition id="FutFilm" component={FutFilm} width={1080} height={1920} fps={30} durationInFrames={Math.round(FUT_SECONDS * 30)} />
	<Composition id="FutTrialField" component={FutTrialField} width={1080} height={1920} fps={30} durationInFrames={60} />
	<Composition id="AntTrialOutside" component={AntTrialOutside} width={1080} height={1920} fps={30} durationInFrames={60} />
	<Composition id="AntTrialRoom" component={AntTrialRoom} width={1080} height={1920} fps={30} durationInFrames={60} />
	<Composition id="AntDuskOutside" component={AntDuskOutside} width={1080} height={1920} fps={30} durationInFrames={60} />
	<Composition id="AntDuskRoom" component={AntDuskRoom} width={1080} height={1920} fps={30} durationInFrames={60} />
	<Composition id="Koleso1" component={Koleso1} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(KOLESO1_SECONDS * 30)} />
	<Composition id="FaceGirl" component={FaceGirl} width={1080} height={1920} fps={30} durationInFrames={60} />
	<Composition id="FaceShapes" component={FaceShapes} width={1080} height={1920} fps={30} durationInFrames={1} />
	<Composition id="SideSheet" component={SideSheet} width={1080} height={1920} fps={30} durationInFrames={1} />
	<Composition id="ZameloFilm" component={ZameloFilm} width={1080} height={1920} fps={30} durationInFrames={Math.round(ZAMELO_SECONDS * 30)} />
	<Composition id="OknoTrialHook" component={OknoTrialHook} width={1080} height={1920} fps={30} durationInFrames={60} />
	<Composition id="OknoTrialBinocular" component={OknoTrialBinocular} width={1080} height={1920} fps={30} durationInFrames={60} />
	<Composition id="OknoFilm" component={OknoFilm} width={1080} height={1920} fps={30} durationInFrames={Math.round(OKNO_SECONDS * 30)} />
	<Composition id="HairAB" component={HairAB} width={1080} height={1920} fps={30} durationInFrames={30} />
	<Composition id="HairTest" component={HairTest} width={1080} height={1920} fps={30} durationInFrames={60} />
	<Composition id="WalkTest" component={WalkTest} width={1080} height={1920} fps={30} durationInFrames={120} />
	<Composition id="TsunTest" component={TsunTest} width={1080} height={1920} fps={30} durationInFrames={60} />
	<Composition id="Proba3" component={Proba3} width={1080} height={1920} fps={30} durationInFrames={60} />
	<Composition id="Ava" component={Ava} width={1080} height={1080} fps={30} durationInFrames={1} />
	<Composition id="LoveProba" component={LoveProba} width={1080} height={1920} fps={30} durationInFrames={2} />
	<Composition id="LoveFilm1" component={LoveFilm1} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(LOVE1_SECONDS * 30)} />
	<Composition id="RealFilm2" component={RealFilm2} width={1080} height={1920} fps={30} durationInFrames={Math.round(REAL2_SECONDS * 30)} />
	<Composition id="RealFilm3" component={RealFilm3} width={1080} height={1920} fps={30} durationInFrames={Math.round(REAL3_SECONDS * 30)} />
	<Composition id="RealFilm4" component={RealFilm4} width={1080} height={1920} fps={30} durationInFrames={Math.round(REAL4_SECONDS * 30)} />
			<Composition id="Motiv" component={Motiv} width={1080} height={1920} fps={30} durationInFrames={Math.round(MOTIV_SECONDS * 30)} />
			<Composition id="AnimeBody" component={AnimeBodyProbe} width={1080} height={1920} fps={30} durationInFrames={120} />
			<Composition id="AnimeFig" component={AnimeFigProbe} width={1080} height={1920} fps={30} durationInFrames={120} />
			<Composition id="AnimeWardrobe" component={AnimeWardrobe} width={3600} height={2600} fps={30} durationInFrames={60} />
			<Composition id="AnimeShy" component={AnimeShyProbe} width={1080} height={1920} fps={30} durationInFrames={60} />
			<Composition id="Cast" component={CastProbe} width={1080} height={1920} fps={30} durationInFrames={30} />
			<Composition id="PeresCast" component={PeresCastProbe} width={1080} height={1920} fps={30} durationInFrames={30} />
			<Composition id="SosedCast" component={SosedCastProbe} width={1080} height={1920} fps={30} durationInFrames={30} />
			<Composition id="LoveAvatar" component={LoveAvatar} width={1080} height={1080} fps={30} durationInFrames={1} />
			<Composition id="LoveBanner" component={LoveBanner} width={2560} height={1440} fps={30} durationInFrames={1} />
			<Composition id="AnimeWalk" component={AnimeWalkProbe} width={1080} height={1920} fps={30} durationInFrames={90} />
			<Composition id="AnimeSit" component={AnimeSitProbe} width={1080} height={1920} fps={30} durationInFrames={60} />
			<Composition id="AnimeSets" component={AnimeSetsSheet} width={1080} height={1920} fps={30} durationInFrames={30} defaultProps={{which: "elevator"}} />
			<Composition id="Zont1" component={Zont1} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(ZONT1_SECONDS * 30)} />
			<Composition id="Zont2" component={Zont2} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(ZONT2_SECONDS * 30)} />
			<Composition id="Sosed1" component={Sosed1} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(SOSED1_SECONDS * 30)} />
			<Composition id="Peres1" component={Peres1} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(PERES1_SECONDS * 30)} />
			<Composition id="Zont3" component={Zont3} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(ZONT3_SECONDS * 30)} />
			<Composition id="Zont4" component={Zont4} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(ZONT4_SECONDS * 30)} />
			<Composition id="Zont5" component={Zont5} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(ZONT5_SECONDS * 30)} />
			<Composition id="Zont6" component={Zont6} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(ZONT6_SECONDS * 30)} />
			<Composition id="Zont7" component={Zont7} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(ZONT7_SECONDS * 30)} />
			<Composition id="Zont9" component={Zont9} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(ZONT9_SECONDS * 30)} />
			<Composition id="Zont9Proba" component={Zont9Proba} width={1080} height={1920} fps={30} durationInFrames={2} />
			<Composition id="AnimeFlat" component={AnimeFlatSheet} width={1080} height={1920} fps={30} durationInFrames={30} defaultProps={{which: "elevator"}} />
			<Composition id="AProbeG" component={AProbeG} width={1080} height={1920} fps={30} durationInFrames={150} />
			<Composition id="Bliny" component={BlinyProba} width={1080} height={1920} fps={30} durationInFrames={60} defaultProps={{shot: 1}} />
			<Composition id="EyeProba" component={EyeProba} width={1080} height={1920} fps={30} durationInFrames={60} />
				<Composition id="StyleProba" component={StyleProba} width={2160} height={1920} fps={30} durationInFrames={60} />
		<Composition id="DimaHair" component={DimaHair} width={1080} height={1920} fps={30} durationInFrames={60} />
		<Composition id="HeadProba" component={HeadProba} width={1080} height={1920} fps={30} durationInFrames={60} />
		<Composition id="HeadProbaFull" component={HeadProbaFull} width={1080} height={1920} fps={30} durationInFrames={60} />
		<Composition id="Parta2" component={Parta2} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(PARTA2_SECONDS * 30)} />
		<Composition id="Raz47" component={Raz47} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(RAZ47_SECONDS * 30)} defaultProps={{dbg: false, mute: false, fps: 30}} calculateMetadata={({props}) => ({fps: Number(props.fps ?? 30), durationInFrames: Math.ceil(RAZ47_SECONDS * Number(props.fps ?? 30))})} />
		<Composition id="Raz47Proba" component={Raz47Proba} width={1080} height={1920} fps={30} durationInFrames={90} defaultProps={{k: 0, dbg: false}} />
		<Composition id="Parta3" component={Parta3} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(PARTA3_SECONDS * 30)} defaultProps={{dbg: false}} />
		<Composition id="Parta1" component={Parta1} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(PARTA1_SECONDS * 30)} />
		<Composition id="SosedProba" component={SosedProba} width={1080} height={1920} fps={30} durationInFrames={60} defaultProps={{v: "a" as const}} />
		<Composition id="BackProba" component={BackProba} width={1080} height={1920} fps={30} durationInFrames={30} defaultProps={{v: "stand" as const}} />
			<Composition id="ExprProba" component={ExprProba} width={1080} height={1920} fps={30} durationInFrames={90} defaultProps={{who: 'g' as const, page: 0}} />
			<Composition id="AProbeB" component={AProbeB} width={1080} height={1920} fps={30} durationInFrames={150} />
			<Composition id="AnimeProba" component={AnimeProba} width={1080} height={1920} fps={30} durationInFrames={120} />
			<Composition id="ProbeA" component={ProbeA} width={1080} height={1920} fps={30} durationInFrames={300} />
			<Composition id="ProbeB" component={ProbeB} width={1080} height={1920} fps={30} durationInFrames={300} />
			<Composition id="ProbeC" component={ProbeC} width={1080} height={1920} fps={30} durationInFrames={300} />
			<Composition id="Roul1" component={Roul1} width={1080} height={1920} fps={30} durationInFrames={Math.round(ROUL1_SECONDS * 30)} />
			<Composition id="School1" component={School1} width={1080} height={1920} fps={30} durationInFrames={Math.round(SCHOOL1_SECONDS * 30)} />
			<Composition id="Tyap1" component={Tyap1} width={1080} height={1920} fps={30} durationInFrames={Math.round(TYAP1_SECONDS * 30)} />
			<Composition id="Gamer1" component={Gamer1} width={1080} height={1920} fps={30} durationInFrames={Math.round(GAMER1_SECONDS * 30)} />
			<Composition id="GamerProbe" component={GamerProbe} width={1080} height={1920} fps={30} durationInFrames={1} />
			<Composition id="Proba5" component={Proba5} width={1080} height={1920} fps={30} durationInFrames={2} />
			<Composition id="RealFilm5" component={RealFilm5} width={1080} height={1920} fps={30} durationInFrames={Math.round(REAL5_SECONDS * 30)} />
	<Composition id="RealFilm" component={RealFilm} width={1080} height={1920} fps={30} durationInFrames={Math.round(REAL_SECONDS * 30)} />
	<Composition id="AntMotion" component={AntMotion} width={1080} height={1920} fps={30} durationInFrames={Math.round(MOTION_SECONDS * 30)} />
	<Composition id="Ovo9Film" component={Ovo9Film} width={1080} height={1920} fps={30} durationInFrames={Math.round(OVO9_SECONDS * 30)} />
	<Composition id="NamesFilm" component={NamesFilm} width={1080} height={1920} fps={30} durationInFrames={Math.round(NAMES_SECONDS * 30)} />
	<Composition id="Fut2Film" component={Fut2Film} width={1080} height={1920} fps={30} durationInFrames={Math.round(FUT2_SECONDS * 30)} />
	<Composition id="Fut2TrialYard" component={Fut2TrialYard} width={1080} height={1920} fps={30} durationInFrames={60} />
	<Composition id="Fut2TrialPenalty" component={Fut2TrialPenalty} width={1080} height={1920} fps={30} durationInFrames={60} />
	<Composition id="FutTrialBench" component={FutTrialBench} width={1080} height={1920} fps={30} durationInFrames={60} />
	<Composition id="OdinFilm" component={OdinFilm} width={1080} height={1920} fps={30} durationInFrames={Math.round(FILM_SECONDS * 30)} />
	<Composition id="OdinSheetMatvey" component={OdinSheetMatvey} width={1080} height={1920} fps={30} durationInFrames={60} />
	<Composition id="OdinSheetVlad" component={OdinSheetVlad} width={1080} height={1920} fps={30} durationInFrames={60} />
	<Composition id="OdinTrialCorridor" component={OdinTrialCorridor} width={1080} height={1920} fps={30} durationInFrames={60} />
	<Composition id="OdinTrialRing" component={OdinTrialRing} width={1080} height={1920} fps={30} durationInFrames={60} />
	<Composition id="Sheet" component={Sheet} width={1080} height={1920} fps={30} durationInFrames={30} />
	<Composition
		id="Dvazhdy"
		component={Dvazhdy}
		width={1080}
		height={1920}
		fps={30}
		durationInFrames={Math.ceil(timeline.total * 30)}
	/>
	</>
);
