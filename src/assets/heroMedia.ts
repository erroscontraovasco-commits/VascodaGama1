import heroTreino640Avif from './images/hero_treino_640.avif';
import heroTreino1280Avif from './images/hero_treino_1280.avif';
import heroTreino640Webp from './images/hero_treino_640.webp';
import heroTreino1280Webp from './images/hero_treino_1280.webp';
import heroTreino640Jpg from './images/hero_treino_640.jpg';
import heroTreino1280Jpg from './images/hero_treino_1280.jpg';

import heroBase640Avif from './images/hero_base_640.avif';
import heroBase1280Avif from './images/hero_base_1280.avif';
import heroBase640Webp from './images/hero_base_640.webp';
import heroBase1280Webp from './images/hero_base_1280.webp';
import heroBase640Jpg from './images/hero_base_640.jpg';
import heroBase1280Jpg from './images/hero_base_1280.jpg';

export interface ResponsiveImageAsset {
  avifSrcSet: string;
  webpSrcSet: string;
  jpgSrcSet: string;
  fallbackSrc: string;
  width: number;
  height: number;
}

export const HERO_TREINO_MEDIA: ResponsiveImageAsset = {
  avifSrcSet: `${heroTreino640Avif} 640w, ${heroTreino1280Avif} 1280w`,
  webpSrcSet: `${heroTreino640Webp} 640w, ${heroTreino1280Webp} 1280w`,
  jpgSrcSet: `${heroTreino640Jpg} 640w, ${heroTreino1280Jpg} 1280w`,
  fallbackSrc: heroTreino1280Jpg,
  width: 1280,
  height: 720,
};

export const HERO_BASE_MEDIA: ResponsiveImageAsset = {
  avifSrcSet: `${heroBase640Avif} 640w, ${heroBase1280Avif} 1280w`,
  webpSrcSet: `${heroBase640Webp} 640w, ${heroBase1280Webp} 1280w`,
  jpgSrcSet: `${heroBase640Jpg} 640w, ${heroBase1280Jpg} 1280w`,
  fallbackSrc: heroBase1280Jpg,
  width: 1280,
  height: 720,
};
