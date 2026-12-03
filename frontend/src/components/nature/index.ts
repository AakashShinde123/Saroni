/**
 * SARONI — reusable Nature × Science visual components.
 *
 * - NatureEnvironmentHero      environment-driven page hero
 * - ForestBotanicalArtwork     forest environment composition (arch frame)
 * - OceanScienceArtwork        ocean environment composition (dome frame)
 * - MineralEarthArtwork        earth-mineral composition (blob frame)
 * - ScientificIngredientArtwork science composition (pebble frame)
 * - NatureOriginCard           one environment as a layered visual card
 * - IngredientOriginSection    ingredient index grouped by origin
 * - NatureEditorialBanner      four-environment editorial strip
 * - ScienceVisualization       diagram presentation panel
 *
 * ProductImageStage and ProductCard already exist as the canonical
 * components (`@/components/ProductStage`, `@/components/ProductCard`);
 * they remain the single product-visual pipeline and are intentionally
 * not re-exported here to avoid duplicate card implementations.
 */
export {
  EnvironmentArtwork,
  ForestBotanicalArtwork,
  OceanScienceArtwork,
  MineralEarthArtwork,
  ScientificIngredientArtwork,
  NatureEnvironmentHero,
  NatureOriginCard,
  type MaskShape,
} from "./EnvironmentArtwork";
export { IngredientOriginSection } from "./IngredientOriginSection";
export { NatureEditorialBanner, ScienceVisualization } from "./NatureEditorial";
