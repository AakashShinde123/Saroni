/**
 * EBNL Products Seeder — Full Catalog (38 products)
 * Run: node src/seeders/ebnl-products.seed.js
 *
 * Products are upserted by slug/SKU — safe to re-run.
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const products = [
  {
    "name": "Calm Cream",
    "slug": "calm-cream",
    "shortDescription": "A multipurpose topical skin cream for various skin concerns.",
    "description": "Calm Cream is a multipurpose topical skin cream manufactured by Emmessar Biotech & Nutrition Limited (EBNL) and positioned for a range of skin concerns. It is presented in a convenient 50 g pack. For full ingredient and usage details, please refer to the official product packaging and EBNL documentation.",
    "category": "Skin Care",
    "sku": "EBNL-SKI-001",
    "price": 200,
    "mrp": 250,
    "stock": 100,
    "weight": 50,
    "weightUnit": "g",
    "ingredients": "Full ingredient list is available on the product packaging. Refer to EBNL product documentation for authoritative details.",
    "usage": "Apply as directed on the product packaging. Consult the product label for complete usage instructions.",
    "benefits": [
      "Multipurpose topical formulation",
      "Convenient 50 g pack size",
      "Manufactured by EBNL",
      "For external topical use"
    ],
    "warnings": "For external use only. Keep out of reach of children. Discontinue use if irritation occurs and consult a healthcare professional. Not a substitute for medical advice.",
    "isFeatured": true,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": "/products/calm-cream.jpg",
    "tags": [
      "skin care",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Calm Cream RESQ",
    "slug": "calm-cream-resq",
    "shortDescription": "A topical skin-care product for burn-related skin concerns and irritation.",
    "description": "Calm Cream RESQ is a topical skin-care product manufactured by EBNL and positioned for burn-related skin concerns and skin irritation. It is available in a 50 g pack. This product is not a replacement for professional medical care. Always consult a healthcare professional for serious burns or injuries. Full ingredient and usage details are available on the product packaging.",
    "category": "Skin Care",
    "sku": "EBNL-SKI-002",
    "price": 350,
    "mrp": 438,
    "stock": 100,
    "weight": 50,
    "weightUnit": "g",
    "ingredients": "Full ingredient list is available on the product packaging. Refer to EBNL product documentation for authoritative details.",
    "usage": "Apply as directed on the product packaging. Consult the product label for complete usage instructions. Seek medical attention for serious burns.",
    "benefits": [
      "Targeted topical formulation",
      "Positioned for skin irritation and burn-related concerns",
      "Convenient 50 g pack",
      "Manufactured by EBNL"
    ],
    "warnings": "For external use only. Keep out of reach of children. Not a substitute for professional medical treatment. Discontinue use if irritation worsens and consult a healthcare professional.",
    "isFeatured": true,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": "/products/calm-cream-resq.jpg",
    "tags": [
      "skin care",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Cute-N-Comely (CNC)",
    "slug": "cute-n-comely",
    "shortDescription": "A cosmetic skin-care product for radiance and dryness concerns.",
    "description": "Cute-N-Comely (CNC) is a cosmetic skin-care product manufactured by EBNL and positioned around skin appearance, radiance and dryness concerns. Available in a 50 g pack, it is designed for inclusion in a daily skin care routine. Individual results may vary. Refer to the product packaging for full ingredient and usage information.",
    "category": "Beauty & Skin Care",
    "sku": "EBNL-BEA-003",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": 50,
    "weightUnit": "g",
    "ingredients": "Full ingredient list is available on the product packaging. Refer to EBNL product documentation for authoritative details.",
    "usage": "Apply as directed on the product packaging. Consult the product label for complete usage instructions.",
    "benefits": [
      "Cosmetic skin-care formulation",
      "Positioned for skin appearance and radiance",
      "50 g pack size",
      "Manufactured by EBNL"
    ],
    "warnings": "For external use only. Keep out of reach of children. Discontinue use if irritation occurs and consult a healthcare professional. Individual results may vary.",
    "isFeatured": true,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": "/products/cute-n-comely.jpg",
    "tags": [
      "beauty & skin care",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "MagiCream",
    "slug": "magicream",
    "shortDescription": "A topical skin-care product for scar appearance and certain skin concerns.",
    "description": "MagiCream is a topical skin-care product manufactured by EBNL and positioned for scar appearance and certain skin concerns. It is available in a 50 g pack. Individual results may vary; this product does not guarantee scar removal or specific healing outcomes. For full ingredient and usage information, refer to the product packaging.",
    "category": "Skin Care",
    "sku": "EBNL-SKI-004",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": 50,
    "weightUnit": "g",
    "ingredients": "Full ingredient list is available on the product packaging. Refer to EBNL product documentation for authoritative details.",
    "usage": "Apply as directed on the product packaging. Consult the product label for complete usage instructions.",
    "benefits": [
      "Topical formulation for scar appearance concerns",
      "50 g convenient pack",
      "Manufactured by EBNL",
      "For external topical use"
    ],
    "warnings": "For external use only. Keep out of reach of children. Discontinue use if irritation occurs and consult a healthcare professional. Individual results may vary.",
    "isFeatured": true,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": "/products/magicream.jpg",
    "tags": [
      "skin care",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Muscle Flex Gel",
    "slug": "muscle-flex-gel",
    "shortDescription": "An external massage gel for muscle-related discomfort and tightness.",
    "description": "Muscle Flex Gel is an external massage gel manufactured by EBNL and positioned for muscle-related discomfort and tightness. Presented in a 50 g pack, it is suited to individuals with an active lifestyle. This product does not claim to cure injuries or replace professional medical assessment. For full ingredient and usage details, consult the product packaging.",
    "category": "Muscle Care",
    "sku": "EBNL-MUS-005",
    "price": 300,
    "mrp": 375,
    "stock": 100,
    "weight": 50,
    "weightUnit": "g",
    "ingredients": "Full ingredient list is available on the product packaging. Refer to EBNL product documentation for authoritative details.",
    "usage": "Apply topically and massage as directed on the product packaging. Consult the product label for complete usage instructions.",
    "benefits": [
      "Gel format for external massage application",
      "Positioned for muscle discomfort and tightness",
      "50 g pack size",
      "Manufactured by EBNL"
    ],
    "warnings": "For external use only. Keep out of reach of children. Not a substitute for professional medical assessment. Discontinue use if irritation occurs and consult a healthcare professional.",
    "isFeatured": true,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": "/products/muscle-flex-gel.jpg",
    "tags": [
      "muscle care",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Muscle Flex Capsules (with gold)",
    "slug": "muscle-flex-capsules-with-gold",
    "shortDescription": "An excellent oral solution to develop supple, elastic, flexible and self-restoring muscles. Muscle Flex Capsules (with gold) are extremely effective & helpful in treating various muscle related problems such as sprain, catch, pull, cramp, concussion, strain etc.",
    "description": "Muscle Flex Capsules (with gold) is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Flexibility is essential to voluntary motion which is the hallmark of any living organism. Cellular elasticity at the micro level guarantees the muscular flexibility in humans at the macro level. The high flexibility observed in children progressively reduces in adulthood due to diseases such as Rheumatism & Arthritis. Athletes have extremely high levels of muscular flexibility. A flexible person has a low risk and can easily prevent injuries like sprains, catches, pulls, cramps, etc. Regardless of age and gender, the more flexible an individual, the more physically capable they are! A flexible body is a healthy body and regular exercise can help maintain this flexibility. The principal benefit of these capsules is to bring about muscle flexibility and allow easy movement. Whether you’re into sports, extensive physical work or just looking to maintain a healthy flexible body, Muscle Flex capsules is what you need! Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "Muscle Care",
    "sku": "EBNL-MUS-006",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Sallaki exudate (Boswellia Glabra), Hathjod root (Cissus Quadrangularis), Negad Beej seed (Vitex negundo), Erandmool root (Ricinus communis), Rasna Patti leaf (Vanda Roxburghii), Haldi rhizome (Curcuma Longa), Ginger rhizome (Zingiber Officinale), Tagar seed (Valerianna officinalis), Holy Basil leaf (Ocimum sanctum), Giloy stem (Tinospora cordifolia), Ashwagandha root (Withania somnifera), Malkangini seed (Celastrus paniculata), Ajmod fruit (Apium Graveoleans), Danamethi seed (Trigonella Foenum Graeceum) & Shudha Guggul exudate (Balsamodendron Mukul); Shudha Kuchla seed (Nux vomica strychnos) and Swarna Bhasma (Purified Gold).",
    "usage": "Step 1: After breakfast, have 1 - 2 capsules Step 2: After lunch, have 1 - 2 capsules Step 3: After dinner, have 1 - 2 capsules Step 4: Repeat this cycle for 60 - 90 days",
    "benefits": [
      "Muscle Care product",
      "Capsules formulation",
      "An excellent oral solution to develop supple, elastic, flexible and self-restoring muscles. Muscle Flex Capsules (with gold) are extremely effective & helpful in treating various muscle related problems such as sprain, catch, pull, cramp, concussion, strain etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": true,
    "hasGold": true,
    "isActive": true,
    "image": null,
    "tags": [
      "muscle care",
      "gold",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Gud-Hart Capsules",
    "slug": "gud-hart-capsules",
    "shortDescription": "An effective cardiac tonic for rapid & sustained relief from angina, accelerating postoperative recovery and preventing recurrence. Gud-Hart Capsules are extremely effective & helpful in treating various general health problems such lack of stamina, breathlessness, chest pain, palpitations, fibrillation, irregular heartbeats etc.",
    "description": "Gud-Hart Capsules is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: The organ that continuously works hard to keep us alive without a single moment of rest is the Heart. It beats about 72 times per minute every day throughout the life of an individual to pump blood to and deliver nutrition to all the cells of the body, including itself. When it stops, life ends. In the developed world, one of the main causes of death is due to heart attacks (cardiac arrests). This is due to modern day living conditions, the excessive burden on the heart renders it weak due to high levels of physical and mental stress. Hypertension has become the order of the day even for the very young, reducing the abilities and limiting daily activities. The Heart needs help too, to stay strong and discharge its vital functions. Gud-Hart capsules are the most reliable friend of the heart. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "General Health",
    "sku": "EBNL-GEN-007",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Hart capsules include extracts of - Arjun bark (Terminalia arjuna ), Lahsun bulb (Allium Sativum), Ginger rhizome (Zingiber officinalis), Jatamansi root (Nardostachys jatamansi), Bhrahmi leaf (Centella asiatica), Cinnamon bark (Cinnamomum officinalis), Turmeric rhizome (Curcuma longa), Shankh Pushpi plant (Evolvulus alsinoides), Mulethi root (Glycyrrhiza Glabra), Punarnava root (Boerhavia diffusa ), Pushkarmool root (Iris Florentina), Makoya seed (Solonum Nigrum), Bala beej seed (Sida cordifolia) and Shudha Guggul exudate (Balsomendron mukul).",
    "usage": "Step 1: After breakfast, have 1 capsule Step 2: After lunch, have 1 capsule Step 3: After dinner, have 1 capsule Step 4: Repeat this cycle for 150 - 180 days",
    "benefits": [
      "General Health product",
      "Capsules formulation",
      "An effective cardiac tonic for rapid & sustained relief from angina, accelerating postoperative recovery and preventing recurrence. Gud-Hart Capsules are extremely effective & helpful in treating various general health problems such lack of stamina, breathlessness, chest pain, palpitations, fibrillation, irregular heartbeats etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "general health",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Tire-Not Capsules",
    "slug": "tire-not-capsules",
    "shortDescription": "A powerful rejuvenator for all age groups and a must-have for those engaged in sustained physical work. Tire-Not Capsules are extremely effective & helpful in treating various general health conditions such as low energy, low motivation, fatigue, giddiness, dizziness, sinking feeling etc.",
    "description": "Tire-Not Capsules is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Our measure of productivity at home or outside depends on our ability to be free from tiresomeness. Tired working mothers and fathers make poor parents, not being able to give quality time to their children. Tired employees are never the favorites of their bosses. Sustained hard work, be it physical or mental – tires you. Often, it is not the lack of energy but the buildup of toxins, the byproducts of energy metabolism that causes fatigue. It results in the need for rest and a decrease in “productivity” time. These accumulated bio-toxins need to be regularly and systematically flushed out of the body every day. 'Tire-Not' capsules are the worst enemy of fatigue and your best friend in productivity. The capsules also help in nerve rejuvenation. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "General Health",
    "sku": "EBNL-GEN-008",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Not capsules include extracts of – Alfalfa leaf (Medico sativa), Tulsi leaf (Ocimum sanctum), Green tea leaf (Camellia sinensis), Dandelion seed (Taraxacum officinale), Danamethi seed (Trigonella Foenum graceum), Saunf fruit (Foenuculum vulgare), Ginger rhizome (Zingiber officinalis), Pipal fruit (Piper longum), Kalimirch fruit (Piper nigrum), Aloe Vera leaf (Aloe vera), Anwla fruit (Embellica officinalis), Ashwagandha root (Withania somnifera), Grape Fruit (Citrus paradisi) and Shatavari root (Asparagus racemomus).",
    "usage": "Step 1: After breakfast, have 1 - 2 capsules Step 2: After lunch, have 1 - 2 capsules Step 3: After dinner, have 1 - 2 capsules Step 4: Repeat this cycle for 120 - 150 days",
    "benefits": [
      "General Health product",
      "Capsules formulation",
      "A powerful rejuvenator for all age groups and a must-have for those engaged in sustained physical work. Tire-Not Capsules are extremely effective & helpful in treating various general health conditions such as low energy, low motivation, fatigue, giddiness, dizziness, sinking feeling etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "general health",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Gud-Helth Capsules",
    "slug": "gud-helth-capsules",
    "shortDescription": "An essential solution for high quality of life providing vitality, sustained vibrancy and undiminishing energy. Gud-Helth Capsules are extremely effective & helpful in treating various health conditions such as general sickness, slow convalescence, jaundice, fatty degeneration of liver, low stamina, low tenacity, high bilirubin, liver malfunction, kidney malfunction etc.",
    "description": "Gud-Helth Capsules is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Good health may lead to a long life, but a long life may not necessarily mean good health. Quality of life depends on continuous good physical and mental health. Good health can support your ambitions and dreams. As it is said – “If wealth is lost, something is lost; if health is lost, everything is lost” – with good health, wealth can be created at any time, but the reverse is not possible. A healthy mind and body results in a happy mind and body. Good health is a great source of happiness but unfortunately realized only when it is lost. The degree of health determines the meaning & purpose of life! Health is the main foundation on which the structure of your life is built! Gud-Helth can (re)build a strong & safe foundation for you! Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "General Health",
    "sku": "EBNL-GEN-009",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Helth capsules include extracts of – Ashwagandha root (Withania Somnifera), Satavari root (Asparagus Racemosus), Saunf fruit (Foeniculum Vulgare), Anwla fruit (Phyllantus Emblica), Mulethi root (Glycyrrhiza Glabra), Jatmansi root (Nardastachys jatamansi), Chitrakmool root (Plumbago zeylanica), Saunth rhizome (Zingiber officinale), Brahmi leaf (Centella asiatica), Bada Gokhroo fruit (Tribalus terrestris), Giloy stem (Tinospora cordifolia), Nagarmotha root (Cyperus routundas), Balabeej seed (Sida cordifolia), Javitri fruit (Myristica frangrans) and Ellaichi fruit (Elettaria cardamomum).",
    "usage": "Step 1: After breakfast, have 1 - 2 capsules Step 2: After lunch, have 1 - 2 capsules Step 3: After dinner, have 1 - 2 capsules Step 4: Repeat this cycle for 150 - 180 days",
    "benefits": [
      "General Health product",
      "Capsules formulation",
      "An essential solution for high quality of life providing vitality, sustained vibrancy and undiminishing energy. Gud-Helth Capsules are extremely effective & helpful in treating various health conditions such as general sickness, slow convalescence, jaundice, fatty degeneration of liver, low stamina, low tenacity, high bilirubin, liver malfunction, kidney malfunction etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "general health",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Dermat Capsules",
    "slug": "dermat-capsules",
    "shortDescription": "An oral solution to completely get rid of all your eczema problems, the related pruritus and the resultant secondary infections. Dermat Capsules are extremely effective & helpful in treating various skin related problems such as dry & scaly eczema, wet & weeping eczema, atopic eczema, contact eczema, adult seborrhoeic eczema, infantile seborrhoeic eczema, discoid eczema, pompholyx eczema, asteatotic eczema, varicose eczema etc.",
    "description": "Dermat Capsules is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Eczema can appear anywhere on the body; mainly near joints like the inner elbow or knees. Babies often have eczema on the face, especially the cheeks and chin, the scalp, trunk (chest and back), and outer arms and legs. Children and adults tend to have eczema on the neck, wrists, and ankles. Eczema is usually diagnosed at an early age and the symptoms often become less severe as children grow into adults. For some, it can continue into adulthood and less often, it can start in adulthood. The rash of eczema is different for different persons. It may be mild, moderate, or severe. The common symptom is dry and sensitive skin. The itchiness is so intense that it leads to severe scratching ultimately causing bleeding. This causes secondary infections making the rash worse, leading to even more inflammation and itching! The skin appears leathery affecting one’s confidence. It is known to be one of the most obstinate diseases whose cause is unknown. People often reconcile to living with it for life as they cannot get rid of it. An effective treatment warrants an internal attack! The best warrior to fight is available now, Dermat capsules - that will begin the healing from within. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "Skin Cure",
    "sku": "EBNL-SKI-010",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Manjisth stem (Rubia cordifolia), Sariva (Hemidesmus indicus), Bavchi seed (Psoralia corylifolia), Neem bark (Azadirachita indica), Khadira bark (Acacia catechu), Kutki root (Picrorrhiza Kurrooa), Guduchi stem (Tinospora cordifolia), Chandan bark (Santalam album), Vasaka leaf (Adathoda vasaka), Daruhaldi bark (Barberis Aristata), Karanj seed (Pongamia pinnata), Haldi rhizome (Curcuma longa) & Kutaj bark (Holarrhena antidyscentrica); Choti Ellaichi fruit (Elettaria cardamomum)",
    "usage": "Step 1: After breakfast, have 1 - 2 capsules Step 2: After lunch, have 1 - 2 capsules Step 3: After dinner, have 1 - 2 capsules Step 4: Repeat this cycle for 150 - 180 days",
    "benefits": [
      "Skin Cure product",
      "Capsules formulation",
      "An oral solution to completely get rid of all your eczema problems, the related pruritus and the resultant secondary infections. Dermat Capsules are extremely effective & helpful in treating various skin related problems such as dry & scaly eczema, wet & weeping eczema, atopic eczema, contact eczema, adult seborrhoeic eczema, infantile seborrhoeic eczema, discoid eczema, pompholyx eczema, asteatotic eczema, varicose eczema etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "skin cure",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Dermat Ointment",
    "slug": "dermat-ointment",
    "shortDescription": "An efficacious topical application and the solution to completely get rid of all your eczema problems, the related pruritus and the resultant secondary infections. Dermat Ointment is extremely effective & helpful in treating various skin related problems such as dry & scaly eczema, wet & weeping eczema, atopic eczema, contact eczema, adult seborrhoeic eczema, infantile seborrhoeic eczema, discoid eczema, pompholyx eczema, asteatotic eczema, varicose eczema etc.",
    "description": "Dermat Ointment is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: The word eczema comes from a Greek word that means - to effervesce or bubble or boil over. It is also known as “Atopic Dermatitis”. Eczema is a severe medical condition in which patches of skin become rough and inflamed with blisters causing acute itching and bleeding. Until now, it has been believed to be incurable but in most cases, is manageable. Eczema can appear anywhere on the body; mainly near joints like the inner elbow or knees. Babies often have eczema on the face, especially the cheeks and chin, the scalp, trunk (chest and back), and outer arms and legs. Children and adults tend to have eczema on the neck, wrists, and ankles. Eczema is usually diagnosed at an early age and the symptoms often become less severe as children grow into adults. For some it can continue into adulthood and less often, it can start in adulthood. The rash of eczema is different for different persons. It may be mild, moderate, or severe. The common symptom is dry and sensitive skin. The itchiness is so intense that it leads to severe scratching ultimately causing bleeding. This causes secondary infections making the rash worse, leading to even more inflammation and itching! The skin appears leathery affecting one’s confidence. It is known to be one of the most obstinate diseases whose cause is unknown. People often reconcile to living with it for life as they cannot get rid of it. Dermat ointment will soothe this troubled skin and allow healing eventually leading to healthy skin and restoring confidence. Effective treatment warrants both an external and internal attack. For a holistic approach, try this ointment in combination with ‘Dermat capsules’. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "Skin Cure",
    "sku": "EBNL-SKI-011",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Neem Chaal bark (Azadirachta indica), Rasanjan bark (Berberis aristata), Pawad Beej seed (Cassia tora), Sarphonka leaf (Galega purpurea) & Bhatkatiya plant (Solanum indicum); Loban gum (Styrax benzoin), Kapoor (Camhpora), Satpudina (Mentha piperata), Tankan Bhasma (Pharmacopoeial), Shudha Gandhak (Purified sulphur), Gandhak Rasayan (Pharmacopoeial) and Ointment Base.",
    "usage": "Step 1: Clean the area of the skin with soap water Step 2: Clean with normal water to remove traces of soap Step 3: Dry the area with a clean cloth Step 4: Gently massage Dermat Ointment in the affected area till it is completely absorbed into the skin",
    "benefits": [
      "Skin Cure product",
      "Ointment formulation",
      "An efficacious topical application and the solution to completely get rid of all your eczema problems, the related pruritus and the resultant secondary infections. Dermat Ointment is extremely effective & helpful in treating various skin related problems such as dry & scaly eczema, wet & weeping eczema, atopic eczema, contact eczema, adult seborrhoeic eczema, infantile seborrhoeic eczema, discoid eczema, pompholyx eczema, asteatotic eczema, varicose eczema etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "skin cure",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Releef Capsules",
    "slug": "releef-capsules",
    "shortDescription": "A powerful oral solution for problems originating in the alimentary canal disturbing the flora and fauna in stomach and intestines. Releef Capsules are extremely effective & helpful in treating various general health problems such as hyperacidity, indigestion, flatulence, constipation, heart burn, foul smelling burps, nausea, anal prolapse etc.",
    "description": "Releef Capsules is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Your body is built by the foods you eat. This involves efficient processing of the ingested foods in the stomach and intestines and eventually eliminating the unwanted waste out of the body. Acids are produced in the stomach to aid digestion. Habitual eating of excessive quantities of refined, fried, starchy, sour, spicy and sugary food results in excess production of this acid causing hyperacidity. The symptoms include a constant burning sensation and can lead to ulcer formation. An unhealthy diet coupled with a lack of exercise leads to a disturbed digestion causing accumulation of gas in the intestines known as flatulence. A healthy diet is very important for healthy bowel movements. Constipation is a very common symptom with many causes. One of the main causes is “colonic slow transit” (or hypomobility) which is reflective of the diet of an individual. You need a regulator to help compensate and correct for your current life style forced upon you by work pressures. That help is available for you as ‘Releef Capsules'. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "General Health",
    "sku": "EBNL-GEN-012",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Jeera fruit (Cuminum Cyminum), Ajwaine fruit (Ptychotis Ajowan), Harad fruit (Terminalia chebula), Baheda fruit (Terminalia belerica), Anwala fruit (Phyllanthus Emblica), Sounth rhizome (Zingiber Officinale), Saunf fruit (Foeniculum vulgare), Pipal fruit (Piper Longum), Kali mirch fruit (Piper nigrum), Pudina Patti leaf (Mentha Arvensis), Mulethi root (Glychirrhiza Glabra), Nagarmotha root (Cyperus Rotundus), Bay Bidang fruit (Embelia Ribes), Tejpatra leaf (Cinnamomum tamala), Bhrangraj plant (Eclipta alba), Nishoth stem (Ipomoea Turpethum) & Chitrak Mool root (Plumbago zeylan); Choti Ellaichi fruit (Elettaria cardomum).",
    "usage": "Step 1: After breakfast, have 1 - 2 capsules Step 2: After lunch, have 1 - 2 capsules Step 3: After dinner, have 1 - 2 capsules Step 4: Repeat this cycle for 150 - 180 days",
    "benefits": [
      "General Health product",
      "Capsules formulation",
      "A powerful oral solution for problems originating in the alimentary canal disturbing the flora and fauna in stomach and intestines. Releef Capsules are extremely effective & helpful in treating various general health problems such as hyperacidity, indigestion, flatulence, constipation, heart burn, foul smelling burps, nausea, anal prolapse etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "general health",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Releef Gel",
    "slug": "releef-gel",
    "shortDescription": "A best friend for chronic sufferers of piles, varicose veins and related secondary infections. Releef Gel is extremely effective & helpful in treating various general health problems such as internal piles, external piles, anal fissures, anal itching, painful defecation, constipation etc.",
    "description": "Releef Gel is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Hemorrhoids are masses or clumps of tissue in the anal canal that consist of blood vessels, supportive tissue and muscle fibers. We all have hemorrhoids; however, when these masses become too inflamed that a problem occurs called ‘Piles’ or ‘Pathological hemorrhoids’. Piles can also be caused by chronic constipation that forces you to exert excessive pressure to expel stools. This results in veins in the rectum bulging, protruding, rupturing and bleeding. The pain associated with this condition can be excruciating. The open wounds can lead to several secondary infections compounding the crisis. A simple daily routine of morning ablutions can turn into a nightmare! ‘Releef-Gel’ can rapidly relieve you of this acute discomfort. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "General Health",
    "sku": "EBNL-GEN-013",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Nagkeshar flower (Mesua ferrea), Neem bark (Azadirachita indica), Haldi rhizome (Curcuma longa), Nirgundi seed (Vitex negundo), Bhangra plant (Eclipta Alba) & Lajwanti flower (Mimosa pudica); Tankan Bhasma (Pharmacopoeial), Jasad bhasma (Pharmacopoeial), Kasisyadi Tailam (Pharmacopoeial), Piplyadhya tailam (Pharmacopoeial), Arshohar Lepa (Pharmaclower opoeial) and Ointment Base.",
    "usage": "Step 1: Clean the area of the skin with soap water Step 2: Clean with normal water to remove traces of soap Step 3: Dry the area with a clean cloth Step 4: Gently massage Releef Gel in the affected area till it is completely absorbed into the skin",
    "benefits": [
      "General Health product",
      "Gel formulation",
      "A best friend for chronic sufferers of piles, varicose veins and related secondary infections. Releef Gel is extremely effective & helpful in treating various general health problems such as internal piles, external piles, anal fissures, anal itching, painful defecation, constipation etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "general health",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "BioSulf Powder",
    "slug": "biosulf-powder",
    "shortDescription": "A strong immune booster comprising of natural mineral ingredients that support origin and sustenance of healthy life. BioSulf Powder has been found to be extremely effective & helpful in treating various general health conditions such as poor immunity, frequent sickness, slow recovery, frequent fevers, allergies, auto-immune diseases, repetitive strain injuries etc.",
    "description": "BioSulf Powder is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Origin of life on planet earth occurred in sub-sea volcanoes in the form of bacteria that consumed organic sulphur from the volcanoes as food and thrived at high temperatures. This organic sulphur was known as ‘Gandhaki Rasayan’ in the Sanskrit texts of Ayurveda. Gandhaki Rasayan is found in all vegetables and fruits, but unfortunately, is lost during cooking and processing due to its sublime nature. Oxygen dependent life evolved millions of years later on this planet. These sub-sea volcanoes rose and emerged on the surface of the earth as mountains containing rocks of mineral salts. When animals fall sick due to the vagaries of nature’s atmosphere, they instinctively lick these rocks and ingest a combination of salts to regain health. Bio-Sulf is a harmonious combination of Gandhaki Rasayan and Rock Salts. It is a potent combination of nutrients that can help build a strong body for you capable of withstanding the onslaught of bacterial and viral parasites, both internally & externally. It is the elixir of life! Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "General Health",
    "sku": "EBNL-GEN-014",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Gandhak Rasayan (Pharmacopoeial), Kala Namak powder (rock salt), flavours and excipients.",
    "usage": "Step 1: Add one tablespoon of BioSulf powder in a glass of water or fruit juice Step 2: Mix it well to dissolve fully Step 3: Drink slowly & repeat for 3 - 4 times a day (after every meal) Step 4: Continue this cycle for 150 - 180 days",
    "benefits": [
      "General Health product",
      "Powder formulation",
      "A strong immune booster comprising of natural mineral ingredients that support origin and sustenance of healthy life. BioSulf Powder has been found to be extremely effective & helpful in treating various general health conditions such as poor immunity, frequent sickness, slow recovery, frequent fevers, allergies, auto-immune diseases, repetitive strain injuries etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "general health",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Skin-Glow Cream",
    "slug": "skin-glow-cream",
    "shortDescription": "An anti-ageing cream that can elevate your confidence by subtracting years from your age and adding radiance to your skin. Skin-Glow Cream is extremely effective & helpful in treating various skin related conditions such as wrinkles, lack of luster, visible spots, poor skin texture, less firmness, poor radiance, dryness etc.",
    "description": "Skin-Glow Cream is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Skin is the largest organ of the body that we wear on the outside protecting all our internal organs thus acting as our primary shield of defense. This fleshy covering does a lot more than make us look presentable. Skin is a multifunctional organ which acts as a waterproofing and insulating shield; guarding the body against extreme temperatures, damaging sunlight and harmful chemicals. It also exudes antibacterial substances that prevent infection and manufactures vitamin D for converting calcium into healthy bones. Skin acts as a huge sensor packed with nerves for keeping the brain in touch with the outside world. As the body ages, so does the skin and important properties like elasticity and luster are compromised leading to wrinkles and lack of radiance. Often, health of the skin is an indicator of the health of the person. When the skin glows, the person glows with confidence. When the skin does not age, the person does not appear to age. To achieve this, try 'Skin-Glow Cream' that acts as an 'Anti-Ageing' cream. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "Skin Care",
    "sku": "EBNL-SKI-015",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Glow cream includes - Manjith stem (Rubia cordifolia), Arjun chal bark (Terminalia arjuna), Jeera fruit (Cuminum cyminum), Lodhra bark (Symplocus racemosa), Dhania fruit (Coriandrum sativum), Charoli fruit (Buchanania latifolia), Sarson seed (Brassica juncea), Bach root (Acorus calamus), Cucumber fruit juice (Cucumis sativus), Aq. Extracts of Saffron flower (Crocus sativus), Almond fruit oil (Prunus amygdalus), Ointment base and Fragrance.",
    "usage": "Step 1: Clean the area of the skin with soap water Step 2: Clean with normal water to remove traces of soap Step 3: Dry the area with a clean cloth Step 4: Gently massage Skin-Glow till it is completely absorbed into the skin",
    "benefits": [
      "Skin Care product",
      "Cream formulation",
      "An anti-ageing cream that can elevate your confidence by subtracting years from your age and adding radiance to your skin. Skin-Glow Cream is extremely effective & helpful in treating various skin related conditions such as wrinkles, lack of luster, visible spots, poor skin texture, less firmness, poor radiance, dryness etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "skin care",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Perfect Skin Cream",
    "slug": "perfect-skin-cream",
    "shortDescription": "An external application that is your one stop solution to resolve problems of the skin and restore complete skin health. Perfect Skin Cream is extremely effective & helpful in treating various skin related problems such as dry skin, skin cracks, wrinkles, pregnancy stretch marks, skin blemishes, discoloration, foot cracks, palm cracks, finger cracks, nail cracks etc.",
    "description": "Perfect Skin Cream is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Skin is a multifunctional organ with its excretory role being highly under-valued. Perspiration is vital for good health as ‘sweating’ helps control body temperature in addition to detoxifying the body by removal of excess salts and other unwanted metabolites. Skin is constantly exposed to harsh environmental factors which can cause excessive loss of water from the skin surface causing dryness and a scaly appearance. ‘Perfect Skin Cream” actively nourishes the skin’s deep layers and creates a healthy glow. It is your perfect solution for cracked feet, wrinkles, any discolorations and pregnancy stretch marks. For best results, take in combination with ‘Perfect Skin Syrup’ which will aid the detoxification process by complete blood purification. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "Skin Cure",
    "sku": "EBNL-SKI-016",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Anantmool root (Hemidesmus Indicus), Jatiphal fruit (Myristica fragrans), Manjeeth stem (Rubia cordifolia), Nirgundi seed (Vitex nigundo), Kutki root (Picrorrhiza kurroa), Pilupatra leaf (Salvadora persica), Neem leaf (Azadirachta indica), Haldi rhizome (Curcuma longa), Gandhak Rasayan (Pharmacopoeial), Aq. Extract of Aloe vera leaf (Aloe vera), Almond fruit oil (Prunus amygdalus), Neem leaf oil (Azadirachta indica), Ointment Base and Fragrance.",
    "usage": "Step 1: Clean the area of the skin with soap water Step 2: Clean with normal water to remove traces of soap Step 3: Dry the area with a clean cloth Step 4: Gently massage Perfect Skin Cream in the affected area till it is completely absorbed into the skin",
    "benefits": [
      "Skin Cure product",
      "Cream formulation",
      "An external application that is your one stop solution to resolve problems of the skin and restore complete skin health. Perfect Skin Cream is extremely effective & helpful in treating various skin related problems such as dry skin, skin cracks, wrinkles, pregnancy stretch marks, skin blemishes, discoloration, foot cracks, palm cracks, finger cracks, nail cracks etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "skin cure",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Perfect Skin Syrup",
    "slug": "perfect-skin-syrup",
    "shortDescription": "An effective oral remedy that is your one stop solution to resolve problems of the skin and restore complete skin health. Perfect Skin Syrup is extremely effective & helpful in treating various skin related problems such as dry skin, skin cracks, wrinkles, pregnancy stretch marks, skin blemishes, discoloration, warts, scars, foot cracks, palm cracks, finger cracks, nail cracks etc.",
    "description": "Perfect Skin Syrup is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Perfect Skin syrup acts as a blood purifier. Purification of blood is mainly accomplished by four vital organs; kidneys, lungs, liver and skin. The kidneys remove nitrogenous wastes, salts and excess water from the blood and excrete them in the form of urine. Lungs oxygenate the blood. The liver detoxifies and degrades chemicals, poisons and other toxins that enter and accumulate in the body. For example, when the body digests protein, ammonia is released and the liver converts it into a less toxic substance called urea that is eliminated through urine. The skin also excretes salts and excess water via filtration, similar to the kidneys. A dysfunctional purification process leads to accumulation of toxins in the blood and reflects primarily on the skin. ‘Perfect Skin Syrup’ optimizes the functioning of all these four detoxifiers. When blood is purified, the glow returns to the skin automatically reflecting the state of a healthy body. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "Skin Cure",
    "sku": "EBNL-SKI-017",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Ushba (Smilax Macrophylla), Anwla fruit (Phyllanthus Emblica), Gokhroo fruit (Tribulus Terrestris), Gulab Phool flower (Rosa Centifolia), Manjith stem (Rubia Cordifolia), Nishoth root (Ipomoea Turpethum), Sanay leaf (Cassia Angustifolia), Neem Chaal bark (Azadirachita Indica), Saunf fruit (Foeniculum Vulgare), Munnakka fruit (Vitis Vinifera), Giloy stem (Tinospora Cordifolia), Bavchi seed (Psoralea Corylifolia), Sarfonka leaf (Tephrosia Purpurea), Kutki root (Picrorrhiza Kurroa), Chirayta plant (Swertia Chirata), Sehdevi bark (Vernonia Cinerea), Haldi rhizome (Curcuma longa), Trikatu (Pharmacopoeial), Bay Bidang fruit (Embelia Ribes), Nagarmotha root (Cyperus routundas) and Neem Patti leaf (Azadirachita indica).",
    "usage": "Step 1: After breakfast, have one tablespoon of Perfect Skin Syrup Step 2: After lunch, have one tablespoon of Perfect Skin Syrup Step 3: After dinner, ave one tablespoon of Perfect Skin Syrup Step 4: Repeat this cycle for 150 - 180 days",
    "benefits": [
      "Skin Cure product",
      "Syrup formulation",
      "An effective oral remedy that is your one stop solution to resolve problems of the skin and restore complete skin health. Perfect Skin Syrup is extremely effective & helpful in treating various skin related problems such as dry skin, skin cracks, wrinkles, pregnancy stretch marks, skin blemishes, discoloration, warts, scars, foot cracks, palm cracks, finger cracks, nail cracks etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "skin cure",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Acnea Gel",
    "slug": "acnea-gel",
    "shortDescription": "A soothing fragrant gel for the adolescents and young adults to elevate their confidence by getting rid of their disfiguring acne. Acnea Gel is extremely effective & helpful in treating various skin related problems such as acne vulgaris, comedones, blackheads, whiteheads, papules, pustules, cysts, acne conglobata, acne mechanica, erythematotelangiectatic rosacea, papulopustular rosacea, rhinophyma, ocular rosacea, pimples, micro-boils etc.",
    "description": "Acnea Gel is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Acne Vulgaris (or simply Acne) occurs when hair follicles get clogged with dead skin cells and sebum (oil) from the skin. Acne is characterized by regions of blackheads, whiteheads, pimples and greasy skin, and may result in scarring. The resulting appearance can lead to anxiety, reduced self-esteem and in extreme cases, depression. During puberty, in both sexes, acne is often brought on by an increase in androgens. It affects over 660 million people globally, making it the 8th most common disease worldwide. Acne occurs most commonly during adolescence, affecting an estimated 80–90% of urban teenagers globally. Though less common in adulthood, people in their twenties and thirties continue to have acne. Acne scars are the result of sudden inflammation within the dermal layer of skin followed by abnormal healing. They can be classified as narrow, deep scars that extend into the dermis, round or ovoid indented scars with sharp borders of variable size and rolling scars that are wider and have a wave-like pattern. These scars can fade with time. However, untreated scars can last for months, years, or even be permanent if deeper layers of the skin are affected. Rosacea is a common skin disease closely linked with Acne. It often begins with a redness that can slowly spread beyond the nose and cheeks to the forehead and chin. This may be combined with inflammation and acne-like breakouts as the skin thickens and the texture turns ‘bumpy’. In severe cases, the eyes turn red due to irritation and the eyelids are swollen. The exact cause of rosacea is unknown. There are several environmental triggers such as exposure to temperature extremes and life-style triggers such as strenuous exercise, anxiety, alcoholic beverages, caffeinated drinks and spicy foods. ‘Acnea Gel’ helps in complete, scar-less healing and is the singular solution for both your Acne & Rosacea related skin problems. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "Skin Cure",
    "sku": "EBNL-SKI-018",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Neem Patra leaf (Azadirachta indica), Haldi rhizome (Curcuma longa), Manjeeth stem (Rubia cordifolia), Nirgundi leaf (Vitex nigundo), Lodra bark (Symplococus racemosa), Green Tea leaf (Camellia sinensis) & Liquorice root (Glychhiza glabra); Gandhak Rasayan (Pharmacopoeial), Aloe Vera leaf juice (Aloe barbadensis), Cucumber fruit juice (Cucumis sativus), Chomomile flower oil (Matricaria chamomilla), Wheat germ seed oil (Triticum sativum germ) and Ointment Base.",
    "usage": "Step 1: Clean the area of the skin with soap water Step 2: Clean with normal water to remove traces of soap Step 3: Dry the area with a clean cloth Step 4: Gently massage Acnea Gel in the affected area till it is completely absorbed into the skin",
    "benefits": [
      "Skin Cure product",
      "Gel formulation",
      "A soothing fragrant gel for the adolescents and young adults to elevate their confidence by getting rid of their disfiguring acne. Acnea Gel is extremely effective & helpful in treating various skin related problems such as acne vulgaris, comedones, blackheads, whiteheads, papules, pustules, cysts, acne conglobata, acne mechanica, erythematotelangiectatic rosacea, papulopustular rosacea, rhinophyma, ocular rosacea, pimples, micro-boils etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "skin cure",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Fungi-Rid Capsules",
    "slug": "fungi-rid-capsules",
    "shortDescription": "A stable & enduring oral solution to combat a broad spectrum of fungal infections including the most persisting & recurring types. Fungi-Rid Capsules are extremely effective & helpful in treating skin related problems including athlete's foot, ringworm, tinea capitis, onychomycosis, tinea versicolor, blastomycosis, all types of candidiasis, histoplasmosis, mucormycosis, pneumocystis pneumonia (PCP), sporotrichosis, yeast infection etc.",
    "description": "Fungi-Rid Capsules is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Fungal infections are of a wide spectrum – most are harmless to a few that are life-threatening. However, for most people these fungal infections can be extremely menacing due to their associated symptoms like itchy and dry/scaly skin or discolored skin. Fungal infection of the scalp results in hair breakage close to the scalp along with scaly skin. 'Ringworm' is an easily communicable fungal infection that is circular in shape. It is usually puffy, scaly and itchy with multiple rings. 'Athlete’s Foot' is a very contagious fungal infection lurking in locker rooms everywhere! The redness often begins on the toes and soles of the feet and can develop into pain and severe itchiness. Rarer fungal infections occur in deeper layers of the skin. This occurs when hair follicles are damaged from shaving for instance and are characterized by redness and 'bumpy' texture. They aren’t usually a serious health concern but they do raise questions about the cleanliness of the individual due to their gross appearance. Skin fungal infections may appear similar to other skin conditions which makes self-diagnosis more difficult. However, recurring infections can alert you to your possible weak immune system. Fungi-Rid Capsules triggers your immune system to fight all kinds of fungal infections covering the entire broad spectrum. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "Skin Cure",
    "sku": "EBNL-SKI-019",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Rid capsules include extracts of – Sarfonka leaf (Galega purpurea), Kutki root (Picrorrhiza Kurrooa), Neem bark (Azadirachita indica), Daruhaldi bark (Barberis Aristata), Nagbala plant (Grewia tenax), Sal seed (Shorea robusta) & Gorakhmundi fruit (Sphaeranthus indicus); Shudha Gandhak powder (Purified Sulphur), Gandhak Rasayan (Pharmacopoeial), Shudha Sfatica (Pharmacopoeial), Shudha Suhaga (Sodi biboris) and Excipients.",
    "usage": "Step 1: After breakfast, have 1 - 2 capsules Step 2: After lunch, have 1 - 2 capsules Step 3: After dinner, have 1 - 2 capsules Step 4: Repeat this cycle for 150 - 180 days",
    "benefits": [
      "Skin Cure product",
      "Capsules formulation",
      "A stable & enduring oral solution to combat a broad spectrum of fungal infections including the most persisting & recurring types. Fungi-Rid Capsules are extremely effective & helpful in treating skin related problems including athlete's foot, ringworm, tinea capitis, onychomycosis, tinea versicolor, blastomycosis, all types of candidiasis, histoplasmosis, mucormycosis, pneumocystis pneumonia (PCP), sporotrichosis, yeast infection etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "skin cure",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Fungi-Rid Cream",
    "slug": "fungi-rid-cream",
    "shortDescription": "A stable & enduring topical application to combat a broad spectrum of fungal infections including the most persisting & recurring types. Fungi-Rid Cream is extremely effective & helpful in treating skin related problems including athlete's foot, ringworm, tinea capitis, onychomycosis, tinea versicolor, blastomycosis, all types of candidiasis, histoplasmosis, mucormycosis, pneumocystis pneumonia (PCP), sporotrichosis, yeast infection etc.",
    "description": "Fungi-Rid Cream is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Fungal infections are of a wide spectrum – most are harmless to a few that are life-threatening. However, for most people these fungal infections can be extremely menacing due to their associated symptoms like itchy and dry/scaly skin or discolored skin. Fungal infection of the scalp results in hair breakage close to the scalp along with scaly skin. 'Ringworm' is an easily communicable fungal infection that is circular in shape. It is usually puffy, scaly and itchy with multiple rings. 'Athlete’s Foot' is a very contagious fungal infection lurking in locker rooms everywhere! The redness often begins on the toes and soles of the feet and can develop into pain and severe itchiness. Rarer fungal infections occur in deeper layers of the skin. This occurs when hair follicles are damaged from shaving for instance and are characterized by redness and 'bumpy' texture. They aren’t usually a serious health concern but they do raise questions about the cleanliness of the individual due to their gross appearance. Skin fungal infections may appear similar to other skin conditions which makes self-diagnosis more difficult. However, recurring infections can alert you to your possible weak immune system. ‘Fungi-Rid Cream’ complements the action of ‘Fungi-Rid Capsules’ by fighting the infection externally and protecting the skin from persistent and recurring fungal infections. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "Skin Cure",
    "sku": "EBNL-SKI-020",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Rid cream includes extracts of – Sal seed (Shorea robusta), Nagbala bark (Grewia tenax), Pipal bark & (Piper longum); Shudha Suhaga powder (Sodi biboris), Shudha Sfatica (Pharmacopoeial), Jasad Bhasma (Pharmacopoeial), Shudha Nila Thotha powder (Copper sulphate), Shudha Gandhak powder (Purified Sulphur), Neem seed oil (Azadirachta indica) and Ointment Base.",
    "usage": "Step 1: Clean the area of the skin with soap water Step 2: Clean with normal water to remove traces of soap Step 3: Dry the area with a clean cloth Step 4: Gently massage Fungi-Rid Cream in the affected area till it is completely absorbed into the skin",
    "benefits": [
      "Skin Cure product",
      "Cream formulation",
      "A stable & enduring topical application to combat a broad spectrum of fungal infections including the most persisting & recurring types. Fungi-Rid Cream is extremely effective & helpful in treating skin related problems including athlete's foot, ringworm, tinea capitis, onychomycosis, tinea versicolor, blastomycosis, all types of candidiasis, histoplasmosis, mucormycosis, pneumocystis pneumonia (PCP), sporotrichosis, yeast infection etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "skin cure",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Urtika Lotion",
    "slug": "urtika-lotion",
    "shortDescription": "One perfect topical application for irritating skin problems of different origins resulting in complete normalcy. Urtika Lotion is extremely effective & helpful in treating various skin related problems such as allergic rashes, itching, erythema, phyto allergens, measles rash etc.",
    "description": "Urtika Lotion is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Itchy skin (also known as pruritus) is an external manifestation of an internal malfunction caused by a range of illnesses such as kidney or liver disease, anemia, thyroid disease, nervous system disorders to a range of different skin diseases. The main symptom to different skin related problems like dermatitis, eczema, psoriasis is ‘itchiness’. Different infections like chicken pox, measles, HFMD (Hand, Foot, Mouth disease) and scabies also lead to acute itching. Allergies caused by the environment or food habits, insect bites or irritants lead to itchy skin. Severe itchiness causes a person to excessively scratch and this often leads to secondary infections in the affected region. In addition to treating the cause of the individual diseases, it is important to relieve the itch to avoid dealing with the related problems caused by it. ‘Urtika Lotion’ helps soothe irritating skin without scarring and is effective in returning an 'itch-free' normal skin condition. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "Skin Cure",
    "sku": "EBNL-SKI-021",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Neem Chaal bark (Azadirachta indica), Loban stem oil (Styrax benzoin), Kapoor powder (Camphora), Satpudina (crystal) leaf (Mentha piperata), Aloe Vera leaf oil (Aloe vera), Daru Haldi bark (Berberis aristata), Pawad Beej seed (Cassia tora), Sarphonka leaf (Galega purpurea), Gandhak Rasayan (Pharmacopoeial) and Lotion Base.",
    "usage": "Step 1: Clean the area of the skin with soap water Step 2: Clean with normal water to remove traces of soap Step 3: Dry the area with a clean cloth Step 4: Gently massage Urtika Lotion in the affected area till it is completely absorbed into the skin",
    "benefits": [
      "Skin Cure product",
      "Lotion formulation",
      "One perfect topical application for irritating skin problems of different origins resulting in complete normalcy. Urtika Lotion is extremely effective & helpful in treating various skin related problems such as allergic rashes, itching, erythema, phyto allergens, measles rash etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "skin cure",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "1st Aid Lotion",
    "slug": "1st-aid-lotion",
    "shortDescription": "It's your go-to application for a quick fix for all skin related exigencies & contingencies in your day-to-day life. 1st Aid Lotion is extremely effective & helpful in treating various skin related problems such as superficial cuts, bruises, mosquito bites, insect bites, sun burn, friction sores etc.",
    "description": "1st Aid Lotion is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Accidents take place all the time in our everyday life and being a helpless bystander is never the right choice! First Aid is the immediate care given to an injured person, be it a simple cut or a severe burn. Self- help is of utmost importance in the absence of unavailable or delayed medical assistance as a simple bruise may develop infections that can be catastrophic. Whether at home, at the workplace or on the move, ‘1st Aid Lotion’ can fix cuts (even from rusty metals), bruises, burns and insect bites saving a lot of anxiety and trouble. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "Skin Cure",
    "sku": "EBNL-SKI-022",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Calendula flower (Calendula officinalis), Kalmegh root (Adrographis paniculata), Turmeric rhizome (Curcuma longa), Yarrow flower (Achillia millefolium), Thyme leaf (Thymus vulgaris) & Lavender flower (Lavandula angustifolia); Gandhak Rasayan (Pharmacopoeial), Tea Tree leaf oil (Melaleuca alternifolia), Rosemary flower oil (Rosmarinus officinalis) and Lotion Base.",
    "usage": "Step 1: Clean the area of the skin with soap water Step 2: Clean with normal water to remove traces of soap Step 3: Dry the area with a clean cloth Step 4: Gently massage 1st Aid Lotion in the affected area till it is completely absorbed into the skin",
    "benefits": [
      "Skin Cure product",
      "Lotion formulation",
      "It's your go-to application for a quick fix for all skin related exigencies & contingencies in your day-to-day life. 1st Aid Lotion is extremely effective & helpful in treating various skin related problems such as superficial cuts, bruises, mosquito bites, insect bites, sun burn, friction sores etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "skin cure",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "BanDruff Cream",
    "slug": "bandruff-cream",
    "shortDescription": "A fantastic three-in-one solution for a healthy scalp, preventing hair fall and promoting hair growth. BanDruff Cream is extremely effective & helpful in treating various skin related problems such as sebum dandruff, dry skin dandruff, psoriasis dandruff, fungal dandruff, seborrheic dermatitis, cracky & scaly scalp, hair fall etc.",
    "description": "BanDruff Cream is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Dandruff is a condition of the scalp that causes flaky skin. It is a common condition marked by itching. In some severe cases it can be extremely embarrassing and is definitely not easy to treat. Human skin cells are forever renewing themselves. As skin cells are renewed, the old cells are pushed to the surface replaced by newer cells. Eventually the top layer of skin cells consisting of dead cells are sloughed off. When new cells are produced at a faster rate, the top layers of skin are constantly being shed at a faster rate too, resulting in noticeable ‘dandruff’. When skin is exposed to extreme temperatures, this condition is worsened. Dandruff can be chronic or a result of certain triggers. It may be combined with irritation and redness of the scalp. Excessive flaking may be caused by an underlying illness such as psoriasis or eczema. Severe dandruff may cause social or self-esteem issues and thus an efficient treatment is required for both physiological and psychological stability. ‘BanDruff Cream’ is specially formulated to prevent and cure the conditions manifested due to dandruff. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "Skin Cure",
    "sku": "EBNL-SKI-023",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Anwla fruit (Phyllanthus embellica), Brahmi leaf (Cetella asiatica), Tulsi leaf (Ocimum sanctum), Ginger rhizome (Gingiber officinalis) & Aritha fruit (Sapindus Mukorossi); Gandhak Rasayan (Pharmacopoeial), Aloe Vera leaf juice (Aloe vera), Lemon fruit juice (Citron lemon), Tea tree leaf oil (Melaleuca alternifolia), Bavchi seed oil (Psoralea corylifolia), Neem seed oil (Azadirachta indica), Olive seed oil (Olea europia) and Cream Base.",
    "usage": "Step 1: Wash the hair with a herbal shampoo Step 2: Dry the hair fully with a clean towel Step 3: Apply BanDruff Cream to the scalp and massage well till it is fully absorbed Step 4: Repeat this every night until you are free from Dandruff",
    "benefits": [
      "Skin Cure product",
      "Cream formulation",
      "A fantastic three-in-one solution for a healthy scalp, preventing hair fall and promoting hair growth. BanDruff Cream is extremely effective & helpful in treating various skin related problems such as sebum dandruff, dry skin dandruff, psoriasis dandruff, fungal dandruff, seborrheic dermatitis, cracky & scaly scalp, hair fall etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "skin cure",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Diabeteze Capsules",
    "slug": "diabeteze-capsules",
    "shortDescription": "A systemic oral solution to the vexing and debilitating problem of diabetes through optimizing liver & pancreatic functions and harmonizing metabolism. Diabeteze Capsules is extremely effective & helpful in treating diabetes problems such as type 1 diabetes, type 2 diabetes, gestational diabetes etc.",
    "description": "Diabeteze Capsules is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Diabetes is a metabolic disease, affecting a large population throughout the world, in which the person has high blood glucose either because of insufficient insulin production or because the body's cells do not respond efficiently to the insulin produced or both. Patients will typically experience polyuria (frequent urination), polydipsia (become increasingly thirsty) and polyphagia (excessively hungry). It is a long term condition and can drastically affect your quality of life. Other symptoms of a diabetic patient include constant fatigue, drastic weight fluctuations, cuts and bruises that do not heal, male sexual dysfunction, numbness and a tingling sensation in the hands and feet. They also have an increased risk of cardiovascular diseases. Diabetes is a deadly disease as it makes the person susceptible to a range of secondary complications including glaucoma, ulcers, gangrene, skin infections, kidney failure, stroke, some of which may be fatal. During pregnancy, gestational diabetes may set in which increases the risk of the pregnancy and overall health of the fetus. ‘Diabeteze’ is an excellent oral solution formulated in order to counter all the above symptoms while restoring equilibrium in metabolism and enhancing your quality of life. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "General Health",
    "sku": "EBNL-GEN-024",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Karela fruit (Momordica charantia), Jamun Beej seed (Eugenia jambolna), Gudmar leaf (Gymnema slyvestre), Vijaysaar bark (Pterocarpus marsupium), Neem leaf (Azadirachta indica), Trifla powder (Pharmacopoeial), Amaltas fruit plant (Cassia fistula), Haldi rhizome (Curcuma longa), Chirayta plant (Swertia chirayta), Kutki root (Picrorrhiza kurroa) & Sheetalchini seed (Piper cubea).",
    "usage": "Step 1: After breakfast, have 1 - 2 capsules Step 2: After lunch, have 1 - 2 capsules Step 3: After dinner, have 1 - 2 capsules Step 4: Repeat this cycle daily as long as needed",
    "benefits": [
      "General Health product",
      "Capsules formulation",
      "A systemic oral solution to the vexing and debilitating problem of diabetes through optimizing liver & pancreatic functions and harmonizing metabolism. Diabeteze Capsules is extremely effective & helpful in treating diabetes problems such as type 1 diabetes, type 2 diabetes, gestational diabetes etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "general health",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Topical Treat Cream",
    "slug": "topical-treat-cream",
    "shortDescription": "A reliable protection against the onslaught of air pollution, scorching sun and other diabolic atmospheric factors. Topical Treat Cream is extremely effective & helpful in treating various skin related problems caused due to long exposure to severe sun, exposure to air pollution, exposure to water pollution, clogged pores from dust, minor skin infections etc.",
    "description": "Topical Treat Cream is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Skin is an extremely important organ as it needs to protect the body from the onslaught of violent weather conditions including UV radiation and unmitigated pollution that is ever increasing in the environment, particularly in the urban areas. During this process, the skin bears the brunt and in turn needs protection. UV radiation can lead to skin cancer. Air pollution can lead to excessive dryness of skin, premature aging and skin rashes. While most people are aware of outdoor air pollutants, indoor pollutants such as creosote from stoves and fireplaces, particulate matter from pressed wood products and foam insulation are known to cause serious health risks and skin problems as well. A combination of UV radiation and air pollution causes decreased production of skin collagen leading to lack of elasticity, rough skin texture and wrinkled skin. ‘Topical Treat Cream’ protects the skin cells and enables it to withstand the external challenges posed in addition to allowing efficient regeneration to recuperate and rectify damaged skin. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "Skin Cure",
    "sku": "EBNL-SKI-025",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Chamomile flower (Matricaria chamomilla), Chalendula flower (Calendula officinalis), Horsetail flower (Equisetum laevigatum) & Gotu kola leaf (Centella asiatica); Lavendar flower oil (Lavandula angustifolia), Olive seed oil (Olea europea), Almond fruit oil (Prunus amygdalus), Lemongrass leaf oil (Cymbopogon citratus), Gandhak Rasayan (Pharmacopoeial), Aloevera leaf juice (Aloe Vera), Cucumber fruit juice (Cucumis sativus), Cream base and Fragrance.",
    "usage": "Step 1: Clean the area of the skin with soap water Step 2: Clean with normal water to remove traces of soap Step 3: Dry the area with a clean cloth Step 4: Gently massage Topical Treat Cream in the affected area till it is completely absorbed into the skin",
    "benefits": [
      "Skin Cure product",
      "Cream formulation",
      "A reliable protection against the onslaught of air pollution, scorching sun and other diabolic atmospheric factors. Topical Treat Cream is extremely effective & helpful in treating various skin related problems caused due to long exposure to severe sun, exposure to air pollution, exposure to water pollution, clogged pores from dust, minor skin infections etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "skin cure",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Glide Shaving Cream",
    "slug": "glide-shaving-cream",
    "shortDescription": "A cooling & fragrant cream with rich lather that facilitates a pain free shave by eliminating skin abrasion, burning sensation and skin thickening. Glide Shaving Cream is extremely effective & helpful in preventing various skin problems such as shaving injuries, skin abrasion, burning sensation, minor cuts, epidermal injuries etc.",
    "description": "Glide Shaving Cream is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: A cut is possible only when there is resistance - what yields cannot be cut. A simple example is we can cut ice but not water! A similar idea has been used while formulating ‘Glide Shaving Cream’, where the hair shaft is made stiff and rigid, while the skin is made silky and smooth. This results in the hair being cut while the skin remains intact as the blades slide over the skin. Shaving is a monotonous routine for most men and women and causes the skin to eventually turn leathery. ‘Glide Shaving Cream’ ensures no damage to the skin while maintaining the original skin texture, in addition to making every day shaving an enjoyable experience. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "Skin Care",
    "sku": "EBNL-SKI-026",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Aloe Vera leaf (Aloe vera), Tulsi leaf (Ocimum sanctum), Neem leaf (Azadirachta indica), Haldi rhizome (Curcuma longa) & Calendula flower (Calendula officinalis); Pudina leaf (Mentha pipperata), Gandhak Rasayan (Pharmacopoeial), Alum (Shudha Fitkari) and Cream Base.",
    "usage": "Step 1: Wet the skin with warm water Step 2: Apply Glide Shaving Cream and work out lather Step 3: Soak for couple of mins Step 4: Enjoy the smooth & silky shave",
    "benefits": [
      "Skin Care product",
      "Cream formulation",
      "A cooling & fragrant cream with rich lather that facilitates a pain free shave by eliminating skin abrasion, burning sensation and skin thickening. Glide Shaving Cream is extremely effective & helpful in preventing various skin problems such as shaving injuries, skin abrasion, burning sensation, minor cuts, epidermal injuries etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "skin care",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "PsoriBalm",
    "slug": "psoribalm",
    "shortDescription": "A must have for a patient of chronic psoriasis & related skin conditions to help soothe & relieve the terrible discomfort and also to repair the afflicted skin portions to ensure total normalcy. PsoriBalm has been found to be extremely effective & helpful in treating all types of Psoriasis and its associated symptoms such as lesions, erythematic conditions, cracking & scaling of skin, epidermal thickening, allied skin rashes, suppuration etc.",
    "description": "PsoriBalm is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Psoriasis is believed to be an incurable disease, threatening a lifelong grasp on the patient with progressive complications and degrading their quality of life. Several years of very extensive R&D led to the creation of ‘Psoribalm’, one of the early products of VedaCeuticals. ‘PsoriBalm’ soothes and relieves patients from the terrible discomfort of Psoriasis and also efficiently repairs the afflicted skin portions to make it look normal again. ‘PsoriBalm’ is a unique matrix containing choicest herbs carefully selected from the rich heritage of Ayurveda. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "Skin Cure",
    "sku": "EBNL-SKI-027",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Haridra rhizome (Curcuma longa), Haritaki fruit (Terminalia chebula), Sariva root (Hemidesmus indicus), Neem leaf (Azadirachta indica), Pawad Beej seed (Cassia tora), Sarfonka leaf (Tephrosia Purpurea), Bavchi seed (Psoralea corylifolia), Indrajav leaf (Wrigtia tintoria) & Kali Jiri fruit (Vernonia anthelmintica); Bavchi seed oil (Psoralea corylifolia), Neem seed oil (Azadirachta indica), Coconut fruit oil (Cocos nucifera), Cream Base and Fragrance.",
    "usage": "Step 1: Clean the area of the skin with soap water Step 2: Clean with normal water to remove traces of soap Step 3: Dry the area with a clean cloth Step 4: Gently massage PsoriBalm in the affected area till it is completely absorbed into the skin",
    "benefits": [
      "Skin Cure product",
      "Balm formulation",
      "A must have for a patient of chronic psoriasis & related skin conditions to help soothe & relieve the terrible discomfort and also to repair the afflicted skin portions to ensure total normalcy. PsoriBalm has been found to be extremely effective & helpful in treating all types of Psoriasis and its associated symptoms such as lesions, erythematic conditions, cracking & scaling of skin, epidermal thickening, allied skin rashes, suppuration etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "skin cure",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Supportt-Joint Powder",
    "slug": "supportt-joint-powder",
    "shortDescription": "A potent nutritional dietary supplement combining the most widely used micronutrient ‘Gandhaki Rasayan’ with herbal extracts for restoring the health of joints & muscles. Support-Joint Powder has been found to be extremely effective & helpful in providing pain relief for problems such as osteoarthritis, joint pains, lockjaw, frozen shoulder, backache etc.",
    "description": "Supportt-Joint Powder is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: ‘Supportt-Joint’ was our third proof of principle since the birth of ‘VedaCeuticals’. Rheumatism & Arthritis attack the young & old alike globally due to our current life styles and food habits, industrial and other pollutants. These autoimmune diseases have been classified as incurable by the medical world. A large number of drugs have been developed over the years and are being prescribed to counter the condition, but to no avail. Often the adverse side effects of the drugs further complicate the condition, making complete recovery a dream. Using the science & technology of ‘VedaCeuticals’, we created a nutritional & herbal dietary supplement for healthy Joints and Muscles. ‘Supportt-Joint’ worked miracles as soon as it entered the market! Extensive clinical trials to test cure for Osteoarthritis confirmed the efficacy of this wonder product! Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "Pain Relief",
    "sku": "EBNL-PAI-028",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Joint product includes extracts of – Ashwagandha root (Withania somnifera), Sallaki rhizome (Boswella serrata), Saunth exudate (Gingiber officinalis), Garlic bulb (Allium sativum), Haridra rhizome (Curcuma longa) & Malkangini seed (Celastrus paniculata); Shudha Guggul exudate (Balsomendron mukul), Gandhak Rasayan (Pharmacopoeial) and Flavor.",
    "usage": "Step 1: Add one tablespoon of Supportt-Joint powder in a glass of water or fruit juice Step 2: Mix it well to dissolve fully Step 3: Drink slowly & repeat for 3 - 4 times a day (after every meal) Step 4: Continue this cycle for 150 - 180 days",
    "benefits": [
      "Pain Relief product",
      "Powder formulation",
      "A potent nutritional dietary supplement combining the most widely used micronutrient ‘Gandhaki Rasayan’ with herbal extracts for restoring the health of joints & muscles. Support-Joint Powder has been found to be extremely effective & helpful in providing pain relief for problems such as osteoarthritis, joint pains, lockjaw, frozen shoulder, backache etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": false,
    "image": null,
    "tags": [
      "pain relief",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Supportt-Bones Powder",
    "slug": "supportt-bones-powder",
    "shortDescription": "A potent nutritional dietary supplement combining the most widely used micronutrient ‘Gandhaki Rasayan’ with herbal extracts for providing strong & healthy bones and teeth. Support-Bones has been found to be extremely effective & helpful in treating bone related problems such as osteoporosis, bone pains, toothaches, tooth decay, fractures etc.",
    "description": "Supportt-Bones Powder is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Bones connected together by muscles form the framework of the body (skeleton). They form an important protective cage for most of the internal organs. Thus maintaining bone health is extremely important. Calcium is one of the main ingredients of bone and the most common bone-related problems are due to calcium deficiency and calcium mal-absorption. Most deficiencies are treated by providing an excess of the same; however, it is important to note that increased calcium intake alone cannot help but in combination, improving its absorption and retention in the body will fully restore healthy bones. ‘Supportt-Bones’ is the fourth product of “VedaCeuticals”. It is a dietary supplement for healthy bones, teeth, tendons & ligaments. It corrects the inability of the body to absorb calcium in combination with providing the required calcium, thereby providing the complete solution! Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "Bone Care",
    "sku": "EBNL-BON-029",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Hathjod rhizome (Cissus quadrangula), Sage leaf (Salvia officinalis), Sallaki exudate (Boswella serrata), Dandelion seed (Taraxacum officinale), Alfalfa leaf (Medico sativus) & Nettle leaf (Urtica dioica); Gandhak Rasayan (Pharmacopoeial) and Flavor.",
    "usage": "Step 1: Add one tablespoon of Supportt-Bones powder in a glass of water or fruit juice Step: 2: Mix it well to dissolve fully Step 3: Drink slowly & repeat for 3 - 4 times a day (after every meal) Step 4: Continue this cycle for 150 - 180 days",
    "benefits": [
      "Bone Care product",
      "Powder formulation",
      "A potent nutritional dietary supplement combining the most widely used micronutrient ‘Gandhaki Rasayan’ with herbal extracts for providing strong & healthy bones and teeth. Support-Bones has been found to be extremely effective & helpful in treating bone related problems such as osteoporosis, bone pains, toothaches, tooth decay, fractures etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": false,
    "image": null,
    "tags": [
      "bone care",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Vedarin Balm",
    "slug": "vedarin-balm",
    "shortDescription": "A great topical application with healing properties that provides soothing relief for aches & pains and provides a sense of wellness to mind & body. Vedarin Balm is extremely effective & helpful in providing pain relief for problems such as headache, backache, frozen shoulder, stiff neck, muscular aches, calf muscle ache, thigh muscle ache etc.",
    "description": "Vedarin Balm is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Pain is extremely subjective as what may appear trivial to one can be unbearable to another. It is however used quite liberally as a stubbed toe can be extremely painful and so can frozen shoulders! In very extreme cases, acute and chronic pain can unfortunately drive people to end their lives. The truth is no living organism can escape pain - hence the saying “Pain is inevitable but sufferance is optional”. Most pain relieving drugs do not address the cause of pain but simply block the ability to feel it - like a mild anesthesia. Hence the pain returns when the anesthetic effect wears off. ‘Vedarin’ is formulated to act deep and address the cause within apart from rapidly relieving the acute condition. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "Pain Relief",
    "sku": "EBNL-PAI-030",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Ajwaine Sat powder (Ptychotis Ajowan), Gandhapurna Tailam (Wintergreen Oil), Nilgiri Tailam (Eucalyptus Oil), Pudina Phool powder (Mentha arvensis), Peppermint Oil (Mentha arvensis), Kapoor powder (Camphora), Capsicum Oil (Capsicum annum), Kalimirch Oil (Piper nigrum) and Ointment base.",
    "usage": "Step 1: Clean the area of the skin with soap water Step 2: Clean with normal water to remove traces of soap Step 3: Dry the area with a clean cloth Step 4: Gently massage Vedarin Balm in the affected area till it is completely absorbed into the skin",
    "benefits": [
      "Pain Relief product",
      "Balm formulation",
      "A great topical application with healing properties that provides soothing relief for aches & pains and provides a sense of wellness to mind & body. Vedarin Balm is extremely effective & helpful in providing pain relief for problems such as headache, backache, frozen shoulder, stiff neck, muscular aches, calf muscle ache, thigh muscle ache etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "pain relief",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "ElectriQ Capsules for Men (with gold)",
    "slug": "electriq-capsules-for-men-with-gold",
    "shortDescription": "An excellent formulation for men derived from nature's herbal gifts which has aphrodisiac, strengthening and rejuvenating properties. ElectriQ Capsules for Men (with gold) is extremely effective & helpful in treating sexual health related problems such as erectile dysfunction, precipitancy, premature ejaculation, poor libido, poor stamina etc.",
    "description": "ElectriQ Capsules for Men (with gold) is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Sexual health is defined as “a state of physical, mental and social well-being in relation to sexuality”. It is quite easily affected by both physiological and psychological imbalances. Decreased libido, erectile dysfunction, obesity, impotence and painful intercourse are some of the issues that can affect sexual health. Psychological factors like depression, anxiety, stress and low self-esteem can drastically decrease libido. Hormones play an important role in the sexual health of an individual and any imbalance in the endocrine functionalities can directly or indirectly affect this. A healthy diet and a fit body & mind helps regain this balance. ‘ElectriQ Capsules for Men’ contains gold which is a powerful sexual stimulant and has been specially formulated for men in order to address and correct the psychological, neurological, physiological and hormonal imbalances to provide a lasting solution. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "Sexual Health",
    "sku": "EBNL-SEX-031",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Safed Musli root (Chlorophytum arundinaceum), Ashwagandha root (Withania somnifera), Satavari root (Asparagus racemosus), Vidari Kand fruit (Pueraria tuberosa), Choota Gokhroo fruit (Tribulus terrestris), Talmakhana seed (Hygrophila spinosa) & Kaunch Beej seed (Abraus precatorius); Shilajeet Purified (Asphaltum panjadinum), Jaiphal fruit (Myristica fragrans), Lavang fruit (Caryophyllus aromaticus), Dalchini bark (Cinnamomum zeylanicum), Javitri fruit (Myristica fragrans), Kesar flower (Crocus sativus), Akarkara root (Anacylus pyrethrum) and Swarna Bhasma (Purified Gold).",
    "usage": "Step 1: After breakfast, have 1 - 2 capsules Step 2: After lunch, have 1 - 2 capsules Step 3: After dinner, have 1 - 2 capsules Step 4: Repeat this cycle daily for 150 - 180 days for stable & enduring results",
    "benefits": [
      "Sexual Health product",
      "Capsules formulation",
      "An excellent formulation for men derived from nature's herbal gifts which has aphrodisiac, strengthening and rejuvenating properties. ElectriQ Capsules for Men (with gold) is extremely effective & helpful in treating sexual health related problems such as erectile dysfunction, precipitancy, premature ejaculation, poor libido, poor stamina etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": true,
    "hasGold": true,
    "isActive": true,
    "image": null,
    "tags": [
      "sexual health",
      "gold",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "ElectriQ Gel for Men (with gold)",
    "slug": "electriq-gel-for-men-with-gold",
    "shortDescription": "A great external application for men derived from nature's herbal gifts which have aphrodisiac, strengthening and rejuvenating properties. ElectriQ Gel for Men is extremely effective & helpful in treating sexual health related problems such as <erectile dysfunction, precipitancy, premature ejaculation, poor libido etc.",
    "description": "ElectriQ Gel for Men (with gold) is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Sexual health is defined as “a state of physical, mental and social well-being in relation to sexuality”. It is quite easily affected by both physiological and psychological imbalances. Decreased libido, erectile dysfunction, obesity, impotence and painful intercourse are some of the issues that can affect sexual health. Psychological factors like depression, anxiety, stress and low self-esteem can drastically decrease libido. Hormones play an important role in the sexual health of an individual and any imbalance in the endocrine functionalities can directly or indirectly affect this. ‘ElectriQ Gel for Men’ contains gold which is a powerful sexual stimulant and is an external application-based formulation for men that is complementary to ‘ElectriQ Capsules for Men’. In addition to lubrication, it helps with increased blood supply to the genital blood vessels in order to retain a longer erection. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "Sexual Health",
    "sku": "EBNL-SEX-032",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Jaiphal fruit (Myristica Frangrans), Javitri leaf (Myristica Frangrans), Lavang fruit (Caryophyllus Aromaticus), Dalchini bark (Cinnamomum Zeglanicum), Nirgundi seed (Vitex Nergundo), Malkangini seed oil (Cleastrus Paniculata oil), Ashwaganda root oil (Withania somnifera oil), Keshar flower oil (Crocus sativus oil), Swarna Bhasma (Purified Gold), and Gel Base.",
    "usage": "Step 1: Clean the area with soap water Step 2: Clean with normal water to remove traces of soap Step 3: Dry the area with a clean cloth Step 4: Gently apply ElectriQ Gel for Men (with gold) and massage for few mins",
    "benefits": [
      "Sexual Health product",
      "Gel formulation",
      "A great external application for men derived from nature's herbal gifts which have aphrodisiac, strengthening and rejuvenating properties. ElectriQ Gel for Men is extremely effective & helpful in treating sexual health related problems such as <erectile dysfunction, precipitancy, premature ejaculation, poor libido etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": true,
    "hasGold": true,
    "isActive": true,
    "image": null,
    "tags": [
      "sexual health",
      "gold",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Sepecer Capsules",
    "slug": "sepecer-capsules",
    "shortDescription": "A unique and an effective herbal solution that is a created from a combination of carefully chosen concentrated herbal extracts for neurological and physiological health for the middle ages and beyond. Sepecer Capsules have been found to be extremely effective & helpful in treating various general health conditions such as geriatric problems, shaky gait, swaying while walking, shakiness, tremors in extremities etc.",
    "description": "Sepecer Capsules is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Along with mid-life crisis that occurs during the middle ages, several hormonal changes occur in the body resulting in the weakening of the muscular fibre and the connective tissue at the joints. In addition, signal transduction by the motor neurons that control muscle movement is severely compromised resulting in reduced motor function. ‘Sepecer Capsule’ is a unique & potent oral supplement made from purified herbal extracts for general physiological and neurological well-being. It has been approved by Indian FDA. It aims to fight nervous debility in the middle ages and beyond for both men and women. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "General Health",
    "sku": "EBNL-GEN-033",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Safed Musli root (Chlorophytum arundinaceum), Ashwagandha root (Withania somnifera), Satavari root (Asparagus racemosus), Guggul exudate (Commiphora mukul), Kaunch Beej seed (Mucuna pruriens), Moringa bark (Moringa oleifera) & Garlic bulb (Allium sativum).",
    "usage": "Step 1: After breakfast, have 1 - 2 capsules Step 2: After lunch, have 1 - 2 capsules Step 3: After dinner, have 1 - 2 capsules Step 4: Repeat this cycle daily as long as needed",
    "benefits": [
      "General Health product",
      "Capsules formulation",
      "A unique and an effective herbal solution that is a created from a combination of carefully chosen concentrated herbal extracts for neurological and physiological health for the middle ages and beyond. Sepecer Capsules have been found to be extremely effective & helpful in treating various general health conditions such as geriatric problems, shaky gait, swaying while walking, shakiness, tremors in extremities etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "general health",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "Frejomus Capsules",
    "slug": "frejomus-capsules",
    "shortDescription": "A unique combination of carefully chosen concentrated herbal extracts for ensuring flexible and pain free movements of ankles, knees, hips, elbows, wrists, shoulder & neck joints. Frejomus Capsules have been found to be extremely effective & helpful in treating various general health conditions such as stiff joints, stiff spine, backache, frozen shoulder, locked hips etc.",
    "description": "Frejomus Capsules is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: ‘Frejomus Capsule’ is an oral herbal solution to relieve pain, rigidity and stiffness in joints and muscles thereby increasing flexibility. The proprietary manufacturing technology of VedaCeuticals enhances the healing qualities of these herbs. It was originally formulated as a substitute for ‘Supportt-Joint’ for people with a preference towards a capsule versus a powder form. However, ‘Frejomus Capsule’ can be taken for simple joints and muscular pains due to excessive work and physical strain. It effectively relieves pain and brings about free movement of joints. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "General Health",
    "sku": "EBNL-GEN-034",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Guggul exudate (Commiphora mukul), Sallaki exudate (Beswellia serrata), Ashwagandha root (Withania somnifera), Guduchi stem (Tinospora cordifolia), Ginger rhizome (Zingiber officinalis), Turmeric rhizome (Curcuma longa), Nigundi seed (Vitex negundo) and Hadjod root (Cissus quadrangula).",
    "usage": "Step 1: After breakfast, have 1 - 2 capsules Step 2: After lunch, have 1 - 2 capsules Step 3: After dinner, have 1 - 2 capsules Step 4: Repeat this cycle daily as long as needed",
    "benefits": [
      "General Health product",
      "Capsules formulation",
      "A unique combination of carefully chosen concentrated herbal extracts for ensuring flexible and pain free movements of ankles, knees, hips, elbows, wrists, shoulder & neck joints. Frejomus Capsules have been found to be extremely effective & helpful in treating various general health conditions such as stiff joints, stiff spine, backache, frozen shoulder, locked hips etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "general health",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "CC-99 Cough Syrup",
    "slug": "cc-99-cough-syrup",
    "shortDescription": "An effective cold & cough oral remedy that is gentle yet powerful and suited for all age groups including infants and pregnant women. CC-99 Cough Syrup is extremely effective & helpful in treating various general health conditions such as general colds & coughs, excessive catarrh, running nose, profuse lacrimation etc.",
    "description": "CC-99 Cough Syrup is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Coughs and Colds are the most common problem faced in all homes by all age groups. ‘Cold’ is an immune response of the body to the presence of a virus in the respiratory tract. ‘Cough’ is one of the means of throwing the virus out! The associated symptoms of excessive catarrh and continuous lacrimation can be extremely irritating and exhausting. Coughs can also occur independently of colds, due to disturbances in the respiratory tract and lungs, allergies, air pollution, different stomach and heart conditions. There are several ineffective treatments available in the market for this simple and common problem. ‘CC-99 Cough Syrup’ is a unique & effective, herbal cold & cough formula containing over 15 of the well-proven herbal extracts. Being the 10th product of VedaCeuticals, it reinforces the efficacy of this technology that addresses the primary causes, thereby in addition to providing immediate relief to colds and coughs, it ensures long-lasting health by boosting immunity. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "General Health",
    "sku": "EBNL-GEN-035",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "99 Cough Syrup includes - Shudha Guggul exudate (Balsomendron mukul), Draksha fruit (Vitis vinifera), Vishnupriya leaf (Ocimum sanctum), Jufa seed (Hyssopus officinalis), Guduchi stem (Tinospora cordifolia), Vasaka leaf (Adhatoda vasaka), Betel leaf (Piper betel), Jatipatra leaf (Myristica fragrans), Yashtimadhu root (Glycerrhiza glabra), Gojiha plant (Onosma bracteatum), Neel pushpa flower (Viola odorata), Anwla fruit (Phyllanthus embellica), Harad fruit (Terminallia chebula), Baheda fruit (Terminallia belerica), Saunth rhizome (Zingiber officinalis), Kalimirch fruit (Piper nigrum), Pipal fruit (Piper longum), Vidang fruit (Embillia ribes), Kantakari plant (Solanum xanthocarpum), Taja bark (Cinnamomum cassia), Pudina leaf (Mentha pippereta), Kapoor powder (Camphora) and Flavoured syrup base.",
    "usage": "Step 1: After breakfast, have 2 tablespoons of CC-99 Cough Syrup (1 tablespoon for children below 5 years of age) Step 2: After lunch, have 2 tablespoons of CC-99 Cough Syrup (1 tablespoon for children below 5 years of age) Step 3: After dinner, have 2 tablespoons of CC-99 Cough Syrup (1 tablespoon for children below 5 years of age) Step 4: Repeat this cycle as long as needed",
    "benefits": [
      "General Health product",
      "Syrup formulation",
      "An effective cold & cough oral remedy that is gentle yet powerful and suited for all age groups including infants and pregnant women. CC-99 Cough Syrup is extremely effective & helpful in treating various general health conditions such as general colds & coughs, excessive catarrh, running nose, profuse lacrimation etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "general health",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "ElectriQ Capsules for Women (with gold)",
    "slug": "electriq-capsules-for-women-with-gold",
    "shortDescription": "An excellent formulation for women derived from nature's herbal gifts which have aphrodisiac, strengthening and rejuvenating properties. ElectriQ Capsules for Women (with gold) is extremely effective & helpful in treating sexual health related problems such as frigidity, dry vagina, painful coition, poor sensation, poor libido etc.",
    "description": "ElectriQ Capsules for Women (with gold) is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Sexual health is defined as “a state of physical, mental and social well-being in relation to sexuality”. It is quite easily affected by both physiological and psychological imbalances. Decreased libido, obesity, impotence and painful intercourse are some of the issues that can affect sexual health. Psychological factors like depression, anxiety, stress and low self-esteem can drastically decrease libido. Hormones play an important role in the sexual health of an individual and any imbalance in the endocrine functionalities can directly or indirectly affect this. The emotional requirements and urges in women are often undervalued and misunderstood. Women may experience a condition called frigidity where the vaginal passage is constricted making coition very difficult and painful. In addition, a dry vagina can lead to very painful sex. ‘ElectriQ Capsules for Women’ contains gold which is a powerful sexual stimulant and has been specially designed for women in order to address and correct the psychological, neurological, physiological and hormonal imbalances to provide a lasting solution to their sexual health. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "Sexual Health",
    "sku": "EBNL-SEX-036",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Shatavari root (Asparagus racemosa), Mulethi root (Glycyrhhiza glabra), Kaunch seed (Mucuna pruriens), Musli root (Asparagus adscendens), Oats fruit (Avania sativa), Shalmali gum (Shalamlia malabarica), Jeevanti leaf (Leptidina reticulata), Gokhroo fruit (Tribulus terrestris) & Ghritkumari leaf (Aloe vera); Shudha Shilajeet exudate (Natural Asphaltum), Akarkara root (Anacylus pyrethrum), Javitri leaf (Myristica fragrans), Keshar flower (Crocus sativus) and Swarna Bhasma (Purified Gold).",
    "usage": "Step 1: After breakfast, have 1 - 2 capsules Step 2: After lunch, have 1 - 2 capsules Step 3: After dinner, have 1 - 2 capsules Step 4: Repeat this cycle daily for 150 - 180 days for stable & enduring results",
    "benefits": [
      "Sexual Health product",
      "Capsules formulation",
      "An excellent formulation for women derived from nature's herbal gifts which have aphrodisiac, strengthening and rejuvenating properties. ElectriQ Capsules for Women (with gold) is extremely effective & helpful in treating sexual health related problems such as frigidity, dry vagina, painful coition, poor sensation, poor libido etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": true,
    "hasGold": true,
    "isActive": true,
    "image": null,
    "tags": [
      "sexual health",
      "gold",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "ElectriQ Gel for Women (with gold)",
    "slug": "electriq-gel-for-women-with-gold",
    "shortDescription": "A great external application for women derived from nature's herbal gifts which have aphrodisiac, strengthening and rejuvenating properties. ElectriQ Gel for Women is extremely effective & helpful in treating sexual health related problems such as frigidity, dry vagina, painful coition, poor sensation, poor libido etc.",
    "description": "ElectriQ Gel for Women (with gold) is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Sexual health is defined as “a state of physical, mental and social well-being in relation to sexuality”. It is quite easily affected by both physiological and psychological imbalances. Decreased libido, obesity, impotence and painful intercourse are some of the issues that can affect sexual health. Psychological factors like depression, anxiety, stress and low self-esteem can drastically decrease libido. Hormones play an important role in the sexual health of an individual and any imbalance in the endocrine functionalities can directly or indirectly affect this. The emotional requirements and urges in women are often undervalued and misunderstood. Women may experience a condition called frigidity where the vaginal passage is constricted making coition very difficult and painful. In addition, a dry vagina can lead to very painful sex. ‘ElectriQ Gel for Women’ contains gold which is a powerful sexual stimulant and is an external application-based formulation for women that is complementary to ‘ElectriQ Capsules for Women’. In addition to lubrication, it helps with increased blood supply to the genital blood vessels, enhancing the sensitivity of the clitoris to help obtain and heighten the orgasm. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "Sexual Health",
    "sku": "EBNL-SEX-037",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "Manjuphal fruit (Quercus Infectoria), Satavari root (Asparagus Racemosus), Mulethi root (Glycirrhiza Glabra), Neem bark (Azadirachita Indica), Javitri flower (Myristica Frangrans), Haldi rhizome (Curcuma Longa), Kuth root (Saussurea Lappa) & Keshar flower (Crocus sativus); Swarna Bhasma (Purified Gold), Aloe vera leaf juice (Aloe barbadensis), Almond fruit oil (Prunus amygdalus), Mochras gum (Bombax malabari) and Gel Base.",
    "usage": "Step 1: Clean the area with soap water Step 2: Clean with normal water to remove traces of soap Step 3: Dry the area with a clean cloth Step 4: Gently apply ElectriQ Gel for Women (with gold) and massage for few mins",
    "benefits": [
      "Sexual Health product",
      "Gel formulation",
      "A great external application for women derived from nature's herbal gifts which have aphrodisiac, strengthening and rejuvenating properties. ElectriQ Gel for Women is extremely effective & helpful in treating sexual health related problems such as frigidity, dry vagina, painful coition, poor sensation, poor libido etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": true,
    "hasGold": true,
    "isActive": true,
    "image": null,
    "tags": [
      "sexual health",
      "gold",
      "ebnl",
      "ayurvedic"
    ]
  },
  {
    "name": "MSM Powder",
    "slug": "msm-powder",
    "shortDescription": "An essential naturally occurring life supporting mineral originating in subsea volcanoes, extracted & synthesized from vegetable origin for imparting cellular elasticity with multiple benefits. MSM has been found to be extremely effective & helpful in treating general health related problems such as allergic rashes, allergic skin, allergies, toxicity, nutritional malabsorption, oxidative stress, hormonal imbalance, enzymatic deficiency, autoimmune diseases, calf muscle ache, constipation, hair fall, insect bites, osteoarthritis, poor immunity, poor stamina, prickly heat, slow convalescence, toothache etc.",
    "description": "MSM Powder is an EBNL product listed in the EBNL Product Page Content Master. The source document describes it as follows: Sulphur is one of the most abundant minerals in the body. It is concentrated in the muscles, skin and bones and is essential for life. Sulphur is incorporated into the vital amino acids used to synthesize proteins to build cells and tissues and for hormones, enzymes and antibodies. The body can accept sulphur only in its organic form and not its inorganic form. ‘MSM (Methyl Sulfonyl Methane)’ is known as 'Gandhaki Rasayan' in Ayurveda and 'Aushadhi Lavan' in the Siddha system of medicine practiced in South India. It naturally occurs in subsea volcanoes and comes down with rain water as part of the water cycle. It is absorbed by all vegetation and is one of the most vital nutrients acting as an organic sulphur donor in all vegetables, grains and fruits. However, due to its sublime nature, this vital nutrient is lost during cooking processes. There is an ocean of knowledge providing the nutritional and therapeutic value of this natural mineral. It is often sought in non-drug pain relief applications, anti-allergic treatments and as an effective additive in many different formulations of health care. Product size and pricing were not specified in the supplied master document. Refer to current approved product labelling for complete product information.",
    "category": "General Health",
    "sku": "EBNL-GEN-038",
    "price": 400,
    "mrp": 500,
    "stock": 100,
    "weight": null,
    "weightUnit": "g",
    "ingredients": "",
    "usage": "Step 1: Add one tablespoon of MSM powder in a glass of water or fruit juice Step 2: Mix it well to dissolve fully Step 3: Drink slowly & repeat for 3 - 4 times a day (after every meal) Step 4: Continue this cycle for 150 - 180 days",
    "benefits": [
      "General Health product",
      "Powder formulation",
      "An essential naturally occurring life supporting mineral originating in subsea volcanoes, extracted & synthesized from vegetable origin for imparting cellular elasticity with multiple benefits. MSM has been found to be extremely effective & helpful in treating general health related problems such as allergic rashes, allergic skin, allergies, toxicity, nutritional malabsorption, oxidative stress, hormonal imbalance, enzymatic deficiency, autoimmune diseases, calf muscle ache, constipation, hair fall, insect bites, osteoarthritis, poor immunity, poor stamina, prickly heat, slow convalescence, toothache etc",
      "Manufactured by EBNL"
    ],
    "warnings": "Use only as directed on the current product label. Keep out of reach of children. If irritation, an adverse reaction, or a health concern occurs, discontinue use and consult a healthcare professional. Do not use as a substitute for professional medical advice or treatment.",
    "isFeatured": false,
    "isPremium": false,
    "hasGold": false,
    "isActive": true,
    "image": null,
    "tags": [
      "general health",
      "ebnl",
      "ayurvedic"
    ]
  }
];

const categoryMeta = {
  'Skin Care':          { icon: '✨', color: '#52B788' },
  'Beauty & Skin Care': { icon: '💄', color: '#A07850' },
  'Skin Cure':          { icon: '🌿', color: '#2D6A4F' },
  'Muscle Care':        { icon: '💪', color: '#1A3C2A' },
  'General Health':     { icon: '🩺', color: '#52796F' },
  'Pain Relief':        { icon: '🌡️', color: '#354F52' },
  'Bone Care':          { icon: '🦴', color: '#6B4F3A' },
  'Sexual Health':      { icon: '❤️', color: '#6B4F3A' },
};

async function seedProducts() {
  console.log('Starting EBNL full product catalog seeding...');

  const categoryMap = {};
  const uniqueCategories = [...new Set(products.map(p => p.category))];

  for (const catName of uniqueCategories) {
    const slug = catName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const meta = categoryMeta[catName] || { icon: '🌱', color: '#52B788' };

    let category = await prisma.category.findFirst({
      where: { OR: [{ slug }, { name: catName }] },
    });

    if (category) {
      category = await prisma.category.update({
        where: { id: category.id },
        data: { name: catName, icon: meta.icon, color: meta.color, isActive: true },
      });
    } else {
      category = await prisma.category.create({
        data: {
          name: catName,
          slug,
          description: catName + ' products from EBNL VedaCeuticals',
          icon: meta.icon,
          color: meta.color,
          isActive: true,
        },
      });
    }

    categoryMap[catName] = category.id;
    console.log('Category ready:', catName, category.id);
  }

  let created = 0;
  let updated = 0;

  for (const p of products) {
    const existing = await prisma.product.findFirst({
      where: { OR: [{ slug: p.slug }, { sku: p.sku }] },
    });

    const data = {
      name: p.name,
      slug: p.slug,
      shortDescription: p.shortDescription,
      description: p.description,
      sku: p.sku,
      price: p.price,
      mrp: p.mrp,
      stockQuantity: p.stock,
      weight: p.weight,
      weightUnit: p.weightUnit,
      ingredients: p.ingredients ? { text: p.ingredients } : null,
      benefits: p.benefits,
      dosage: p.usage,
      contraindications: p.warnings || null,
      isFeatured: p.isFeatured,
      isPremium: p.isPremium,
      hasGold: p.hasGold,
      isActive: p.isActive,
      tags: p.tags,
      categoryId: categoryMap[p.category],
    };

    let productId;
    if (existing) {
      await prisma.product.update({ where: { id: existing.id }, data });
      productId = existing.id;
      updated++;
    } else {
      const createdProd = await prisma.product.create({ data });
      productId = createdProd.id;
      created++;
    }

    if (p.image) {
      const existingImg = await prisma.productImage.findFirst({ where: { productId } });
      if (!existingImg) {
        await prisma.productImage.create({
          data: {
            productId,
            url: p.image,
            alt: p.name,
            sortOrder: 0,
            isPrimary: true,
          },
        });
      }
    }
  }

  console.log('Seeding complete! Created:', created, 'Updated:', updated, 'Categories:', uniqueCategories.length);
}

seedProducts()
  .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
