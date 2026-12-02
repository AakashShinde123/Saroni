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
];

export const articleBySlug = (s: string) => ARTICLES.find((a) => a.slug === s);
