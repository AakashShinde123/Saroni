/**
 * DATABASE SEED - WELNACEUTICALS
 * Saroni Wellness
 */

// Standalone runs (`node prisma/seed.js`, `node src/seeders/…`) don't go through
// bootstrap-env/server.js, so load .env explicitly before PrismaClient.
try { require('dotenv').config(); } catch { /* dotenv optional */ }
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Welnaceuticals database...');

  // Categories
  const categories = await Promise.all([
    prisma.category.upsert({ where: { slug: 'skin-cure' }, update: {}, create: { name: 'Skin Cure', slug: 'skin-cure', description: 'Treatments for skin conditions', icon: '✨', color: '#F97316', sortOrder: 1 } }),
    prisma.category.upsert({ where: { slug: 'general-health' }, update: {}, create: { name: 'General Health', slug: 'general-health', description: 'Overall health and immunity', icon: '💚', color: '#22C55E', sortOrder: 2 } }),
    prisma.category.upsert({ where: { slug: 'sexual-health' }, update: {}, create: { name: 'Sexual Health', slug: 'sexual-health', description: 'Vitality and performance', icon: '⚡', color: '#F59E0B', sortOrder: 3 } }),
    prisma.category.upsert({ where: { slug: 'skin-care' }, update: {}, create: { name: 'Skin Care', slug: 'skin-care', description: 'Daily skincare routine', icon: '☀️', color: '#8B5CF6', sortOrder: 4 } }),
    prisma.category.upsert({ where: { slug: 'muscle-care' }, update: {}, create: { name: 'Muscle Care', slug: 'muscle-care', description: 'Muscle building and recovery', icon: '💪', color: '#3B82F6', sortOrder: 5 } }),
    prisma.category.upsert({ where: { slug: 'pain-relief' }, update: {}, create: { name: 'Pain Relief', slug: 'pain-relief', description: 'Relief from pain', icon: '🩹', color: '#EF4444', sortOrder: 6 } }),
    prisma.category.upsert({ where: { slug: 'bone-care' }, update: {}, create: { name: 'Bone Care', slug: 'bone-care', description: 'Bone health', icon: '🦴', color: '#14B8A6', sortOrder: 7 } }),
  ]);
  console.log(`✅ Created ${categories.length} categories`);

  const [skinCure, generalHealth, sexualHealth, skinCare, muscleCare, painRelief, boneCare] = categories;

  // Products
  const productsData = [
    // Premium Gold Products
    { sku: 'WN-ELM-001', name: 'ElectriQ Capsules Men Gold', slug: 'electriq-capsules-men', categoryId: sexualHealth.id, price: 2499, mrp: 2999, isPremium: true, hasGold: true, isFeatured: true, shortDescription: 'Premium gold-infused vitality capsules for men', stockQuantity: 100, benefits: ['Enhanced stamina', 'Improved vitality', 'Gold-enriched formula', 'Natural herbs'] },
    { sku: 'WN-ELG-001', name: 'ElectriQ Gel Men Gold', slug: 'electriq-gel-men', categoryId: sexualHealth.id, price: 1299, mrp: 1599, isPremium: true, hasGold: true, isFeatured: true, shortDescription: 'Topical gold-infused performance gel', stockQuantity: 150, benefits: ['Fast absorption', 'Long-lasting effect', 'Natural ingredients'] },
    { sku: 'WN-ELW-001', name: 'ElectriQ Capsules Women Gold', slug: 'electriq-capsules-women', categoryId: sexualHealth.id, price: 2499, mrp: 2999, isPremium: true, hasGold: true, shortDescription: 'Premium vitality capsules for women', stockQuantity: 80, benefits: ['Hormonal balance', 'Enhanced energy', 'Gold-enriched'] },
    { sku: 'WN-ELW-002', name: 'ElectriQ Gel Women Gold', slug: 'electriq-gel-women', categoryId: sexualHealth.id, price: 1299, mrp: 1599, isPremium: true, hasGold: true, shortDescription: 'Intimate wellness gel for women', stockQuantity: 120, benefits: ['Natural moisture', 'Comfort formula', 'Ayurvedic herbs'] },
    { sku: 'WN-MFC-001', name: 'Muscle Flex Capsules Gold', slug: 'muscle-flex-capsules', categoryId: muscleCare.id, price: 1999, mrp: 2499, isPremium: true, hasGold: true, isFeatured: true, shortDescription: 'Gold-enriched muscle building formula', stockQuantity: 90, benefits: ['Muscle growth', 'Fast recovery', 'Strength boost'] },
    { sku: 'WN-MFG-001', name: 'Muscle Flex Gel Gold', slug: 'muscle-flex-gel', categoryId: muscleCare.id, price: 899, mrp: 1199, isPremium: true, hasGold: true, shortDescription: 'Muscle recovery and pain relief gel', stockQuantity: 200, benefits: ['Pain relief', 'Faster recovery', 'Deep penetration'] },
    
    // Skin Cure
    { sku: 'WN-DRM-001', name: 'Dermat Capsules', slug: 'dermat-capsules', categoryId: skinCure.id, price: 599, mrp: 749, isFeatured: true, shortDescription: 'Internal skin health and blood purification', stockQuantity: 150, benefits: ['Clear skin', 'Blood purification', 'Detoxification'] },
    { sku: 'WN-CLM-001', name: 'CalmCream', slug: 'calmcream', categoryId: skinCure.id, price: 349, mrp: 449, shortDescription: 'Soothing cream for irritated skin', stockQuantity: 200, benefits: ['Reduces irritation', 'Calms inflammation', 'Instant relief'] },
    { sku: 'WN-ACN-001', name: 'Acnea Gel', slug: 'acnea-gel', categoryId: skinCure.id, price: 299, mrp: 399, isFeatured: true, shortDescription: 'Anti-acne gel for clear skin', stockQuantity: 250, benefits: ['Clears acne', 'Prevents breakouts', 'Oil control'] },
    { sku: 'WN-PSC-001', name: 'Perfect Skin Cream', slug: 'perfect-skin-cream', categoryId: skinCure.id, price: 399, mrp: 499, isFeatured: true, shortDescription: 'Complete skin perfection formula', stockQuantity: 180, benefits: ['Even tone', 'Smooth texture', 'Natural glow'] },
    { sku: 'WN-PSS-001', name: 'Perfect Skin Syrup', slug: 'perfect-skin-syrup', categoryId: skinCure.id, price: 249, mrp: 329, shortDescription: 'Blood purifying syrup for clear skin', stockQuantity: 120, benefits: ['Detoxification', 'Clear complexion', 'Internal cleansing'] },
    { sku: 'WN-ECZ-001', name: 'Eczema Care Cream', slug: 'eczema-care', categoryId: skinCure.id, price: 449, mrp: 549, shortDescription: 'Specialized eczema relief formula', stockQuantity: 100, benefits: ['Reduces itching', 'Heals dry patches', 'Long-lasting moisture'] },
    { sku: 'WN-PSO-001', name: 'Psoriasis Relief Oil', slug: 'psoriasis-relief', categoryId: skinCure.id, price: 549, mrp: 699, shortDescription: 'Natural psoriasis treatment oil', stockQuantity: 80, benefits: ['Reduces scaling', 'Soothes skin', 'Natural herbs'] },
    { sku: 'WN-FNG-001', name: 'FungiClear Cream', slug: 'fungiclear', categoryId: skinCure.id, price: 299, mrp: 399, shortDescription: 'Anti-fungal treatment cream', stockQuantity: 150, benefits: ['Kills fungus', 'Prevents spread', 'Quick relief'] },
    { sku: 'WN-VTL-001', name: 'Vitiligo Care Oil', slug: 'vitiligo-care', categoryId: skinCure.id, price: 649, mrp: 799, shortDescription: 'Vitiligo management oil', stockQuantity: 60, benefits: ['Promotes melanin', 'Even pigmentation', 'Natural formula'] },
    { sku: 'WN-LCN-001', name: 'Leucoderma Cream', slug: 'leucoderma-cream', categoryId: skinCure.id, price: 599, mrp: 749, shortDescription: 'White patch treatment cream', stockQuantity: 70, benefits: ['Re-pigmentation', 'Natural color restoration'] },
    { sku: 'WN-RNG-001', name: 'RingGuard Cream', slug: 'ringguard', categoryId: skinCure.id, price: 249, mrp: 329, shortDescription: 'Ringworm treatment cream', stockQuantity: 200, benefits: ['Antifungal action', 'Fast relief', 'Prevents recurrence'] },
    { sku: 'WN-SCB-001', name: 'Scabies Relief Lotion', slug: 'scabies-relief', categoryId: skinCure.id, price: 349, mrp: 449, shortDescription: 'Scabies treatment lotion', stockQuantity: 90, benefits: ['Kills mites', 'Stops itching', 'Safe formula'] },
    { sku: 'WN-HRP-001', name: 'Herpes Heal Gel', slug: 'herpes-heal', categoryId: skinCure.id, price: 449, mrp: 549, shortDescription: 'Herpes outbreak relief gel', stockQuantity: 75, benefits: ['Speeds healing', 'Reduces outbreaks', 'Soothing formula'] },
    
    // General Health
    { sku: 'WN-GDH-001', name: 'Gud-Hart Capsules', slug: 'gud-hart', categoryId: generalHealth.id, price: 699, mrp: 849, isFeatured: true, shortDescription: 'Heart health support capsules', stockQuantity: 120, benefits: ['Healthy cholesterol', 'Strong heart', 'Blood circulation'] },
    { sku: 'WN-CC9-001', name: 'CC-99 Cough Syrup', slug: 'cc-99', categoryId: generalHealth.id, price: 199, mrp: 279, isFeatured: true, shortDescription: 'Natural cough and cold relief', stockQuantity: 300, benefits: ['Soothes throat', 'Clears congestion', 'Natural herbs'] },
    { sku: 'WN-MSM-001', name: 'MSM Powder', slug: 'msm-powder', categoryId: generalHealth.id, price: 499, mrp: 649, shortDescription: 'Joint support supplement', stockQuantity: 100, benefits: ['Joint flexibility', 'Reduces inflammation', 'Cartilage health'] },
    { sku: 'WN-BSF-001', name: 'BioSulf Powder', slug: 'biosulf', categoryId: generalHealth.id, price: 599, mrp: 749, shortDescription: 'Organic sulfur detox powder', stockQuantity: 80, benefits: ['Detoxification', 'Skin health', 'Joint support'] },
    { sku: 'WN-IMM-001', name: 'Immunity Booster', slug: 'immunity-booster', categoryId: generalHealth.id, price: 449, mrp: 549, shortDescription: 'Daily immunity support', stockQuantity: 200, benefits: ['Stronger immunity', 'Disease resistance', 'Natural defense'] },
    { sku: 'WN-DGS-001', name: 'DigestoZyme', slug: 'digestozyme', categoryId: generalHealth.id, price: 399, mrp: 499, shortDescription: 'Digestive enzyme supplement', stockQuantity: 150, benefits: ['Better digestion', 'Reduces bloating', 'Nutrient absorption'] },
    { sku: 'WN-LVR-001', name: 'LiverCare Syrup', slug: 'livercare', categoryId: generalHealth.id, price: 349, mrp: 449, shortDescription: 'Liver detox and support', stockQuantity: 130, benefits: ['Liver cleansing', 'Better metabolism', 'Detoxification'] },
    { sku: 'WN-DBT-001', name: 'DiabetiCare', slug: 'diabeticare', categoryId: generalHealth.id, price: 599, mrp: 749, shortDescription: 'Blood sugar management', stockQuantity: 100, benefits: ['Sugar control', 'Pancreas support', 'Natural formula'] },
    { sku: 'WN-THY-001', name: 'ThyroBalance', slug: 'thyrobalance', categoryId: generalHealth.id, price: 549, mrp: 699, shortDescription: 'Thyroid support supplement', stockQuantity: 90, benefits: ['Hormone balance', 'Energy levels', 'Metabolism support'] },
    { sku: 'WN-KDN-001', name: 'KidneyCare Syrup', slug: 'kidneycare', categoryId: generalHealth.id, price: 449, mrp: 549, shortDescription: 'Kidney health support', stockQuantity: 85, benefits: ['Kidney cleansing', 'UTI prevention', 'Detoxification'] },
    { sku: 'WN-BPR-001', name: 'BP Regulator', slug: 'bp-regulator', categoryId: generalHealth.id, price: 499, mrp: 649, shortDescription: 'Blood pressure support', stockQuantity: 110, benefits: ['Normal BP levels', 'Heart health', 'Stress reduction'] },
    
    // Skin Care
    { sku: 'WN-SGC-001', name: 'Skin-Glow Cream', slug: 'skin-glow', categoryId: skinCare.id, price: 449, mrp: 549, shortDescription: 'Radiance enhancing day cream', stockQuantity: 200, benefits: ['Natural glow', 'Moisturizing', 'Sun protection'] },
    { sku: 'WN-MGC-001', name: 'MagiCream', slug: 'magicream', categoryId: skinCare.id, price: 399, mrp: 499, shortDescription: 'Multi-purpose beauty cream', stockQuantity: 180, benefits: ['Anti-aging', 'Brightening', 'Deep nourishment'] },
    { sku: 'WN-CNC-001', name: 'Cute-N-Comely', slug: 'cute-n-comely', categoryId: skinCare.id, price: 349, mrp: 449, shortDescription: 'Youth enhancing face cream', stockQuantity: 160, benefits: ['Youthful skin', 'Soft texture', 'Natural beauty'] },
    { sku: 'WN-ANT-001', name: 'Anti-Aging Serum', slug: 'anti-aging-serum', categoryId: skinCare.id, price: 699, mrp: 899, shortDescription: 'Advanced anti-aging formula', stockQuantity: 100, benefits: ['Reduces wrinkles', 'Firms skin', 'Collagen boost'] },
    
    // Pain Relief
    { sku: 'WN-SJP-001', name: 'Supportt-Joint Powder', slug: 'supportt-joint', categoryId: painRelief.id, price: 549, mrp: 699, shortDescription: 'Joint pain relief powder', stockQuantity: 120, benefits: ['Reduces joint pain', 'Improves mobility', 'Cartilage support'] },
    { sku: 'WN-VDB-001', name: 'Vedarin Balm', slug: 'vedarin-balm', categoryId: painRelief.id, price: 199, mrp: 279, shortDescription: 'Multipurpose pain relief balm', stockQuantity: 250, benefits: ['Quick relief', 'Muscle relaxation', 'Headache relief'] },
    
    // Bone Care
    { sku: 'WN-SBP-001', name: 'Supportt-Bones Powder', slug: 'supportt-bones', categoryId: boneCare.id, price: 649, mrp: 799, shortDescription: 'Bone strength formula', stockQuantity: 90, benefits: ['Stronger bones', 'Calcium absorption', 'Prevents osteoporosis'] },
  ];

  // Upsert keyed on slug (the storefront-facing unique key) and REFRESH fields
  // on existing rows: `update: {}` left stale catalog data behind on re-seeds,
  // and sku-keyed upserts crashed with P2002 when slug ownership changed.
  for (const product of productsData) {
    await prisma.product.upsert({ where: { slug: product.slug }, update: { ...product }, create: product });
  }
  console.log(`✅ Created ${productsData.length} products`);

  // Admin User
  // `update` MUST refresh the password hash: `update: {}` left stale hashes in
  // existing databases and produced permanent "Invalid email or password" 401s
  // on admin login (see src/seeders/admin-user.seed.js header for the full RCA).
  const adminPassword = await bcrypt.hash(process.env.ADMIN_SEED_PASSWORD || 'Admin@123', 12);
  const adminEmail = (process.env.ADMIN_SEED_EMAIL || 'admin@welnaceuticals.in').toLowerCase();
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { passwordHash: adminPassword, role: 'SUPER_ADMIN', isActive: true, emailVerified: true },
    create: { email: adminEmail, passwordHash: adminPassword, firstName: 'Admin', lastName: 'User', role: 'SUPER_ADMIN', emailVerified: true, isActive: true },
  });
  console.log(`✅ Admin user ready (${adminEmail} / password synced)`);

  // Settings
  await prisma.setting.upsert({
    where: { key: 'store_info' },
    update: {},
    create: { key: 'store_info', value: { name: 'Welnaceuticals', tagline: 'Premium Ayurvedic Care', org: 'Saroni Wellness', registration: 'E-547 Thane', email: 'admin@welnaceuticals.in', phone: '+91 9876543210' }, group: 'general' },
  });
  await prisma.setting.upsert({
    where: { key: 'shipping' },
    update: {},
    create: { key: 'shipping', value: { freeAbove: 500, defaultCharge: 50, estimatedDays: '3-5' }, group: 'shipping' },
  });
  console.log('✅ Settings created');

  console.log('\n🎉 Database seeding complete!\n');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });
