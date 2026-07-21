import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadOutfit} from '@remotion/google-fonts/Outfit';

export const {fontFamily: inter} = loadInter('normal', {
  weights: ['400', '600', '700'],
  subsets: ['latin'],
});

export const {fontFamily: outfit} = loadOutfit('normal', {
  weights: ['400', '500', '600', '700'],
  subsets: ['latin'],
});

/** @deprecated Prefer `inter` — kept for existing starter comps */
export const fontFamily = inter;
