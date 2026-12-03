/** Editorial content for the Wellness Journal. Educational, botanical in focus; no health claims. */
export type Article = {
  slug: string;
  title: string;
  category: string;
  readTime: string;
  excerpt: string;
  assetId: string;
  accent: string;
  body: { h?: string; p: string }[];
};

export const ARTICLES: Article[] = [
  {
    slug: "designing-an-evening-ritual",
    title: "Designing an evening ritual that you actually keep",
    category: "Rituals",
    readTime: "4 min read",
    excerpt: "Small, repeatable steps — a warm infusion, dimmer lights, a consistent hour — are the quiet foundation of any wellness routine.",
    assetId: "JRN-01",
    accent: "#6A58C4",
    body: [
      { p: "Rituals work because they are repeatable. The most useful evening routine is rarely the most elaborate one — it is the one you can still do on a tired Wednesday." },
      { h: "Start with an anchor", p: "Choose one small act that marks the end of your day: lowering the lights, brewing a warm herbal infusion, or putting your phone in another room. The anchor tells your day it is time to change pace." },
      { h: "Let botanicals set the scene", p: "Tulsi, or holy basil, has been steeped as an infusion in Indian homes for generations. The aroma and the slow act of waiting for the cup are part of the ritual itself." },
      { h: "Keep it consistent", p: "Choose a time you can honour most days. Consistency, more than intensity, is what turns a one-off treat into a habit." },
      { p: "Always follow the directions on any product you use, and speak with a qualified healthcare professional if you have questions about your own routine." },
    ],
  },
  {
    slug: "turmeric-from-rhizome-to-ritual",
    title: "Turmeric: from rhizome to ritual",
    category: "Ingredients",
    readTime: "3 min read",
    excerpt: "A look at Curcuma longa — the golden rhizome that has coloured Indian kitchens and traditional practice for centuries.",
    assetId: "JRN-02",
    accent: "#B8741A",
    body: [
      { p: "Turmeric (Curcuma longa) belongs to the ginger family, Zingiberaceae. Its large, lance-shaped leaves rise from the ground in a rosette, while the part we use grows quietly underneath." },
      { h: "The rhizome", p: "What looks like a root is actually a rhizome — an underground stem. Cut it open and you find the unmistakable deep orange interior, rich in the pigment that has made turmeric famous." },
      { h: "A kitchen staple", p: "In Indian cooking, turmeric is used fresh, boiled and dried, or ground into a fine powder. It is stirred into dals, warm milk and pickles, long before it appears on a supplement label." },
      { p: "At Saroni, we keep that heritage in view: every ingredient on our pack is named, with the part of the plant it comes from." },
    ],
  },
  {
    slug: "meet-moringa-the-drumstick-tree",
    title: "Meet moringa, the drumstick tree",
    category: "Ingredients",
    readTime: "3 min read",
    excerpt: "Fast-growing, feather-leaved and found across India — a botanical portrait of Moringa oleifera.",
    assetId: "JRN-03",
    accent: "#1D5C42",
    body: [
      { p: "Moringa oleifera is a fast-growing tree with delicate, feathery leaves and long, slender seed pods — the 'drumsticks' familiar from South Indian cooking." },
      { h: "Leaf, pod and flower", p: "Each part of the tree has a place in the kitchen. The pods go into sambar, the flowers into stir-fries, and the small round leaflets are dried and milled into a fine green powder." },
      { h: "A powder for the modern kitchen", p: "Moringa leaf powder blends easily into smoothies, warm water and batters, which is why it has become a modern pantry staple." },
      { p: "As with any botanical, check the pack for directions and consult a healthcare professional if you are unsure whether it suits you." },
    ],
  },
  {
    slug: "hydration-and-the-ocean-within",
    title: "Hydration and the ocean within",
    category: "Rituals",
    readTime: "4 min read",
    excerpt: "The ocean shapes how we think about water, bathing and everyday hydration rituals — a visual journey rather than an ingredient story.",
    assetId: "JRN-04",
    accent: "#14556B",
    body: [
      { p: "Wellness has always lived close to water. Warm baths, steam, a glass of water first thing in the morning — the ocean is the largest reminder that the simplest wellness ingredients are the oldest ones." },
      { h: "Water as a setting", p: "At Saroni, the ocean is part of our visual world: it stands for hydration, for bathing rituals, and for the calm of an evening wind-down. You will see it in our imagery wherever water leads the story." },
      { h: "Everyday hydration rituals", p: "A carafe on the desk, a warm bath after a long day, a splash of cold water in the morning — hydration rituals are less about products and more about rhythm." },
      { p: "Our range currently contains no marine-derived ingredients. If that ever changes, the first place you will read about it is the ingredient index — always named, always on the label." },
    ],
  },
  {
    slug: "minerals-from-the-ground-up",
    title: "Minerals, from the ground up",
    category: "Ingredients",
    readTime: "3 min read",
    excerpt: "Rock salt, purified sulphur preparations and mineral powders — the earth-derived materials already present in the Saroni range.",
    assetId: "JRN-05",
    accent: "#7A5530",
    body: [
      { p: "Not every ingredient in an ayurvedic cupboard is a plant. Minerals have their own long history — rock salts, purified stones and earth preparations sit alongside the botanicals in classical texts." },
      { h: "Named on the label", p: "BioSulf Powder, for example, lists Kala Namak (rock salt) and Gandhak Rasayan, a classical purified-sulphur preparation, right on its label. MSM Powder is built around MSM, a mineral compound the manufacturer describes as originating in subsea volcanoes." },
      { h: "Why origins matter", p: "Knowing whether an ingredient is botanical, mineral or pharmacopoeial tells you how to read the rest of the label. That is why our ingredient index groups everything by origin." },
      { p: "Always read the pack and follow its directions; consult a qualified professional before adding anything new to your routine." },
    ],
  },
  {
    slug: "how-to-read-a-formulation-label",
    title: "How to read a formulation label",
    category: "Science",
    readTime: "5 min read",
    excerpt: "Extracts, excipients, pharmacopoeial names — a plain-language tour of what the words on a wellness label actually mean.",
    assetId: "JRN-06",
    accent: "#6A58C4",
    body: [
      { p: "A good label is a map. It tells you what is in the pack, how much of it, and in what form. Learning to read one takes about five minutes and lasts a lifetime." },
      { h: "The ingredient line", p: "Botanicals usually appear with a plant part: ashwagandha root, tulsi leaf, turmeric rhizome. Minerals appear as materials: rock salt, purified sulphur. Words like 'excipient' mark formulation helpers rather than active ingredients." },
      { h: "Pharmacopoeial names", p: "A name such as Gandhak Rasayan (Pharmacopoeial) refers to a classical preparation made to a documented standard. The word 'pharmacopoeial' signals that the preparation follows an official monograph." },
      { h: "Directions and disclaimers", p: "Usage guidance on the pack always takes precedence. Saroni products follow the same rule we print on every page: read the label, follow the directions, and ask a professional when unsure." },
    ],
  },
];

export const articleBySlug = (s: string) => ARTICLES.find((a) => a.slug === s);
