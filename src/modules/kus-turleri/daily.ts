import type { DailyItem } from '../types';
import { buildCheck } from '../../lib/dailyCheck';
import { TURKEY_BIRDS, TURKEY_HOTSPOTS, type BirdSpecies, type HotspotLocation } from './data/birds';

const others = <T,>(list: T[], self: T, pick: (x: T) => string): string[] =>
  list.filter((x) => x !== self).map(pick);

const birdItem = (bird: BirdSpecies, i: number): DailyItem => {
  const kind = i % 3;
  const check =
    kind === 0
      ? buildCheck(`${bird.name} en çok nerede yaşar?`, bird.habitat, others(TURKEY_BIRDS, bird, (b) => b.habitat), i + 1)
      : kind === 1
        ? buildCheck(`${bird.name} ne ile beslenir?`, bird.diet, others(TURKEY_BIRDS, bird, (b) => b.diet), i + 1)
        : buildCheck(`${bird.name} kuşunun gaga tipi hangisi?`, bird.beakType, others(TURKEY_BIRDS, bird, (b) => b.beakType), i + 1, bird.beakAdaptation);
  return {
    id: `bird-${bird.id}`,
    title: bird.name,
    imageUrl: bird.imageUrl,
    imageFallbackUrl: bird.fallbackImageUrl,
    subtitle: bird.scientificName,
    body: `${bird.features.join('. ')}. ${bird.beakAdaptation}`,
    tip: `Sesi: ${bird.voiceDescription}`,
    facts: [
      { label: 'Yaşam alanı', value: bird.habitat },
      { label: 'Beslenme', value: bird.diet },
      { label: 'Göç', value: bird.migration }
    ],
    speak: { text: `${bird.name}. ${bird.features.join('. ')}`, lang: 'tr' },
    check
  };
};

const hotspotItem = (spot: HotspotLocation, i: number): DailyItem => {
  const primary = TURKEY_BIRDS.find((b) => b.id === spot.primaryBirdId);
  const otherSeason = TURKEY_HOTSPOTS.find((h) => h !== spot && h.bestSeason !== spot.bestSeason)?.bestSeason;
  const sayTrue = i % 2 === 0;
  const check: DailyItem['check'] =
    i % 3 === 2 && otherSeason
      ? {
          kind: 'truefalse',
          statement: `${spot.name} için en iyi gözlem dönemi: ${sayTrue ? spot.bestSeason : otherSeason}.`,
          isTrue: sayTrue,
          explanation: `En iyi dönem ${spot.bestSeason}.`
        }
      : i % 2 === 0 || !primary
      ? buildCheck(`${spot.name} hangi ildedir?`, spot.city, others(TURKEY_HOTSPOTS, spot, (h) => h.city), i + 1)
      : buildCheck(
          `${spot.name} en çok hangi türle öne çıkar?`,
          primary.name,
          TURKEY_BIRDS.filter((b) => !spot.birdIds.includes(b.id)).map((b) => b.name),
          i + 1
        );
  return {
    id: `spot-${spot.id}`,
    title: spot.name,
    subtitle: `${spot.city} · ${spot.region}`,
    body: `${spot.description} ${spot.whyHotspot}`,
    tip: `En iyi gözlem dönemi: ${spot.bestSeason}`,
    facts: [
      { label: 'Ortam', value: spot.habitatType },
      { label: 'Yoğunluk', value: spot.density },
      ...(primary ? [{ label: 'Simge tür', value: primary.name }] : [])
    ],
    speak: { text: `${spot.name}. ${spot.description}`, lang: 'tr' },
    check
  };
};

/** Kuşlar günlük sırası: bir tür, bir gözlem noktası dönüşümlü; noktalar bitince kalan türler. */
export const BIRDS_DAILY: DailyItem[] = (() => {
  const out: DailyItem[] = [];
  const n = Math.max(TURKEY_BIRDS.length, TURKEY_HOTSPOTS.length);
  for (let i = 0; i < n; i++) {
    if (TURKEY_BIRDS[i]) out.push(birdItem(TURKEY_BIRDS[i], i));
    if (TURKEY_HOTSPOTS[i]) out.push(hotspotItem(TURKEY_HOTSPOTS[i], i));
  }
  return out;
})();
