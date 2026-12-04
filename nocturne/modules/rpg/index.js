import {installStarEgg,makeEgg} from './star-egg.js?v=0.10';
import {installLostCompass,makeCompass} from './lost-compass.js?v=0.10';
import {installGoldFurnace,makeFurnace} from './gold-furnace.js?v=0.10';
import {installNameless,makeNameless} from './nameless.js?v=0.10';
import {installSealedCache,makeCache} from './sealed-cache.js?v=0.10';
import {installRoyalSeal,makeSeal} from './royal-seal.js?v=0.10';
export const RPG_FACTORIES=[makeNameless,makeCache,makeSeal,makeEgg,makeCompass,makeFurnace];
export function installRpg(game){const remove=[installNameless(game),installSealedCache(game),installRoyalSeal(game),installStarEgg(game),installLostCompass(game),installGoldFurnace(game)];return()=>remove.reverse().forEach(fn=>fn());}
