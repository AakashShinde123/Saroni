const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
const MAP = {
  '/products/calm-cream-resq.jpg': '/products/calm-cream-resq.png',
  '/products/cute-n-comely.jpg': '/products/cute-n-comely.png',
  '/products/electriq-gel-for-men-with-gold.jpg': '/products/electriq-gel-for-men-with-gold.png',
  '/products/electriq-gel-for-women-with-gold.jpg': '/products/electriq-gel-for-women-with-gold.png',
  '/products/muscle-flex-gel.jpg': '/products/muscle-flex-gel.png',
  '/products/supportt-bones-powder.jpg': '/products/supportt-bones-powder.png',
};
(async () => {
  const imgs = await p.productImage.findMany({ where: { url: { in: Object.keys(MAP) } } });
  for (const img of imgs) {
    await p.productImage.update({ where: { id: img.id }, data: { url: MAP[img.url] } });
    console.log(img.id, img.url, '->', MAP[img.url]);
  }
  await p.$disconnect();
})();