/**
 * ADVANCED FACE READING HEALTH DETECTION SERVICE
 * Welnaceuticals
 * 
 * Comprehensive facial analysis for health detection using:
 * - Traditional Face Reading (Physiognomy)
 * - Ayurvedic Face Mapping
 * - Traditional Chinese Medicine (TCM) Face Reading
 * - Iridology Principles
 * - Dermatological Analysis
 * - Facial Phenotype Screening
 * - ModiFace-style Skin Metrics
 * 
 * Supports: Real-time camera scanning & Image upload
 */

const Anthropic = require('@anthropic-ai/sdk');

class FaceReadingHealthService {
  constructor() {
    this.anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }

  // ===========================================================================
  // COMPREHENSIVE FACE ANALYSIS
  // ===========================================================================

  /**
   * Perform complete face health analysis
   * @param {string} imageBase64 - Base64 encoded image
   * @param {object} options - Analysis options
   * @returns {object} Complete health analysis
   */
  async analyzeface(imageBase64, options = {}) {
    const {
      includeAyurveda = true,
      includeTCM = true,
      includePhysiognomy = true,
      includeDermatology = true,
      includeIridology = true,
      includePhenotype = true,
      userAge = null,
      userGender = null,
      existingConditions = [],
    } = options;

    // Parallel analysis for speed
    const analyses = await Promise.all([
      includeAyurveda ? this.ayurvedicFaceMapping(imageBase64) : null,
      includeTCM ? this.tcmFaceReading(imageBase64) : null,
      includePhysiognomy ? this.physiognomyAnalysis(imageBase64) : null,
      includeDermatology ? this.dermatologyAnalysis(imageBase64) : null,
      includeIridology ? this.iridologyAnalysis(imageBase64) : null,
      includePhenotype ? this.phenotypeScreening(imageBase64, userAge, userGender) : null,
      this.skinMetricsAnalysis(imageBase64),
      this.facialSymmetryAnalysis(imageBase64),
      this.colorAnalysis(imageBase64),
    ]);

    const [
      ayurveda,
      tcm,
      physiognomy,
      dermatology,
      iridology,
      phenotype,
      skinMetrics,
      symmetry,
      colorAnalysis,
    ] = analyses;

    // Synthesize all findings
    const synthesis = await this.synthesizeFindings({
      ayurveda,
      tcm,
      physiognomy,
      dermatology,
      iridology,
      phenotype,
      skinMetrics,
      symmetry,
      colorAnalysis,
      existingConditions,
    });

    return {
      success: true,
      timestamp: new Date().toISOString(),
      analyses: {
        ayurveda,
        tcm,
        physiognomy,
        dermatology,
        iridology,
        phenotype,
        skinMetrics,
        symmetry,
        colorAnalysis,
      },
      synthesis,
      recommendations: synthesis.recommendations,
      productSuggestions: await this.getProductSuggestions(synthesis),
      disclaimer: this.getDisclaimer(),
    };
  }

  // ===========================================================================
  // AYURVEDIC FACE MAPPING
  // ===========================================================================

  /**
   * Ayurvedic Face Mapping Analysis
   * Maps facial zones to organs and doshas
   */
  async ayurvedicFaceMapping(imageBase64) {
    const prompt = `You are an expert Ayurvedic practitioner performing face mapping analysis.

Analyze this face image according to Ayurvedic face mapping principles:

## FACIAL ZONES & ORGAN MAPPING:

1. **FOREHEAD (Vata Zone)**
   - Upper forehead: Bladder, intestines
   - Mid forehead: Heart, small intestine
   - Lower forehead: Liver, gallbladder
   - Look for: Lines, discoloration, texture

2. **BETWEEN EYEBROWS (Liver Zone)**
   - Vertical lines: Liver stress, anger
   - Puffiness: Liver overload
   - Discoloration: Toxin accumulation

3. **UNDER EYES (Kidney Zone)**
   - Dark circles: Kidney fatigue, dehydration
   - Puffiness: Water retention, allergies
   - Color: Blue (Vata), Yellow (Pitta), White (Kapha)

4. **NOSE (Heart Zone)**
   - Tip: Heart health
   - Bridge: Stomach, pancreas
   - Redness: Pitta imbalance, circulation

5. **CHEEKS**
   - Upper cheeks: Lungs, respiratory
   - Lower cheeks: Stomach, spleen
   - Look for: Acne, redness, broken capillaries

6. **LIPS & MOUTH AREA**
   - Upper lip: Stomach
   - Lower lip: Intestines
   - Corners: Kidneys, reproductive organs
   - Color and texture indicate digestive health

7. **CHIN & JAW (Hormonal Zone)**
   - Chin: Reproductive organs, hormones
   - Jawline: Colon, lymphatic system
   - Breakouts: Hormonal imbalance

8. **EARS**
   - Shape and color: Kidney health
   - Lobes: Heart, circulation

## DOSHA ASSESSMENT:
Determine primary dosha (Vata/Pitta/Kapha) from:
- Face shape
- Skin texture
- Color and complexion
- Features proportions

Provide JSON response:
{
  "doshaAssessment": {
    "primary": "Vata|Pitta|Kapha",
    "secondary": "Vata|Pitta|Kapha|null",
    "balance": "balanced|vataImbalance|pittaImbalance|kaphaImbalance",
    "confidence": 0-100
  },
  "zoneAnalysis": [
    {
      "zone": "zone name",
      "organSystem": "related organs",
      "observations": "what is observed",
      "indication": "health indication",
      "severity": "mild|moderate|significant",
      "doshaImplication": "which dosha affected"
    }
  ],
  "overallHealth": {
    "digestiveHealth": 0-100,
    "liverHealth": 0-100,
    "kidneyHealth": 0-100,
    "heartHealth": 0-100,
    "hormonalBalance": 0-100,
    "stressLevel": 0-100,
    "toxinLevel": 0-100
  },
  "recommendations": {
    "dietary": ["list of dietary recommendations"],
    "lifestyle": ["lifestyle changes"],
    "herbs": ["recommended Ayurvedic herbs"],
    "practices": ["yoga, pranayama, etc."]
  }
}`;

    return this.analyzeWithAIModel(imageBase64, prompt, 'ayurvedicFaceMapping');
  }

  // ===========================================================================
  // TRADITIONAL CHINESE MEDICINE (TCM) FACE READING
  // ===========================================================================

  /**
   * TCM Face Reading Analysis
   * Based on Mian Xiang principles
   */
  async tcmFaceReading(imageBase64) {
    const prompt = `You are an expert Traditional Chinese Medicine (TCM) practitioner performing Mian Xiang (face reading).

Analyze this face according to TCM face reading principles:

## TCM FACIAL ZONES (Wu Guan - Five Officials):

1. **FOREHEAD (Fire Element - Heart/Small Intestine)**
   - Career palace, ancestral influences
   - Lines: Life experiences, stress patterns
   - Color: Red (excess heat), Pale (blood deficiency)

2. **EYEBROWS (Wood Element - Liver/Gallbladder)**
   - Health palace
   - Thick: Strong liver qi
   - Thin/sparse: Liver blood deficiency
   - Gap between: Liver qi stagnation

3. **EYES (Wood Element - Liver)**
   - Shen (spirit) visibility
   - Bright: Good shen, healthy liver
   - Dull: Depleted shen
   - Yellowing: Liver/gallbladder issues
   - Red: Heat, inflammation

4. **NOSE (Earth Element - Spleen/Stomach)**
   - Wealth palace, digestive indicator
   - Red tip: Stomach heat
   - Pale: Spleen qi deficiency
   - Oily: Damp-heat

5. **CHEEKS (Metal Element - Lungs/Large Intestine)**
   - Left: Liver
   - Right: Lungs
   - Redness: Heat in respective organ
   - Pale: Qi/blood deficiency

6. **MOUTH & LIPS (Earth Element - Spleen)**
   - Spleen health indicator
   - Pale lips: Blood deficiency
   - Red/dry: Yin deficiency, heat
   - Swollen: Dampness

7. **CHIN (Water Element - Kidneys)**
   - Reproductive health
   - Weak chin: Kidney deficiency
   - Breakouts: Hormonal/kidney issues

8. **EARS (Water Element - Kidneys)**
   - Longevity indicator
   - Large lobes: Strong kidney essence
   - Color: Indicates blood circulation

## FIVE ELEMENT BALANCE:
Assess Wood, Fire, Earth, Metal, Water balance

## QI & BLOOD ASSESSMENT:
- Qi deficiency signs
- Blood deficiency signs
- Qi stagnation signs
- Blood stasis signs

Provide JSON response:
{
  "fiveElements": {
    "wood": { "status": "balanced|excess|deficient", "organs": "Liver/Gallbladder", "signs": [] },
    "fire": { "status": "balanced|excess|deficient", "organs": "Heart/Small Intestine", "signs": [] },
    "earth": { "status": "balanced|excess|deficient", "organs": "Spleen/Stomach", "signs": [] },
    "metal": { "status": "balanced|excess|deficient", "organs": "Lungs/Large Intestine", "signs": [] },
    "water": { "status": "balanced|excess|deficient", "organs": "Kidneys/Bladder", "signs": [] }
  },
  "qiBloodAssessment": {
    "qiLevel": "normal|deficient|stagnant|excess",
    "bloodLevel": "normal|deficient|stasis",
    "yinYangBalance": "balanced|yinDeficient|yangDeficient|yinExcess|yangExcess"
  },
  "shenAssessment": {
    "clarity": 0-100,
    "brightness": 0-100,
    "indication": "description"
  },
  "organHealth": {
    "liver": { "score": 0-100, "findings": [] },
    "heart": { "score": 0-100, "findings": [] },
    "spleen": { "score": 0-100, "findings": [] },
    "lungs": { "score": 0-100, "findings": [] },
    "kidneys": { "score": 0-100, "findings": [] }
  },
  "constitutionType": "description of TCM body constitution",
  "recommendations": {
    "acupressurePoints": ["list of beneficial points"],
    "herbs": ["TCM herbs"],
    "foods": ["therapeutic foods"],
    "lifestyle": ["lifestyle adjustments"]
  }
}`;

    return this.analyzeWithAIModel(imageBase64, prompt, 'tcmFaceReading');
  }

  // ===========================================================================
  // PHYSIOGNOMY ANALYSIS
  // ===========================================================================

  /**
   * Traditional Physiognomy Analysis
   * Character and health from facial features
   */
  async physiognomyAnalysis(imageBase64) {
    const prompt = `You are an expert in physiognomy (face reading for health and character).

Analyze this face according to physiognomy principles:

## FACIAL FEATURES ANALYSIS:

1. **FACE SHAPE**
   - Oval: Balanced constitution
   - Round: Good digestion, tendency to weight
   - Square: Strong, robust constitution
   - Heart: Sensitive, creative
   - Long: Refined constitution
   - Diamond: Unique metabolism

2. **FOREHEAD ANALYSIS**
   - Height: Intelligence, planning ability
   - Width: Breadth of thinking
   - Lines: Life experiences (each line = decade of challenge)
   - Hairline: Energy levels

3. **EYE ANALYSIS**
   - Size: Perception, awareness
   - Set (close/wide): Focus vs. vision
   - Shape: Personality and health tendencies
   - Sclera visibility: Thyroid, stress indicators
   - Sanpaku (white below iris): Stress, danger indicators

4. **NOSE ANALYSIS**
   - Length: Ambition, drive
   - Width: Generosity, wealth
   - Bridge: Stamina, resilience
   - Tip: Heart health indicator

5. **MOUTH & LIPS**
   - Width: Expressiveness
   - Thickness: Sensuality, generosity
   - Shape: Communication style
   - Color: Circulation, health

6. **EARS**
   - Size: Longevity potential
   - Position: Intelligence style
   - Lobes: Wealth, health indicators

7. **CHIN & JAW**
   - Strength: Willpower, determination
   - Shape: Energy reserves
   - Definition: Physical vitality

8. **SKIN QUALITY**
   - Texture: Overall health
   - Color: Organ function
   - Lines/wrinkles: Health history

Provide JSON response:
{
  "faceShape": {
    "type": "oval|round|square|heart|long|diamond",
    "constitutionalType": "description",
    "healthTendencies": []
  },
  "featureAnalysis": {
    "forehead": { "observations": [], "healthIndicators": [] },
    "eyes": { "observations": [], "healthIndicators": [], "sanpaku": "none|yin|yang" },
    "nose": { "observations": [], "healthIndicators": [] },
    "mouth": { "observations": [], "healthIndicators": [] },
    "ears": { "observations": [], "healthIndicators": [] },
    "chin": { "observations": [], "healthIndicators": [] }
  },
  "constitutionalStrengths": [],
  "constitutionalWeaknesses": [],
  "healthPredispositions": [],
  "lifestyleRecommendations": []
}`;

    return this.analyzeWithAIModel(imageBase64, prompt, 'physiognomy');
  }

  // ===========================================================================
  // DERMATOLOGICAL ANALYSIS
  // ===========================================================================

  /**
   * Clinical Dermatological Skin Analysis
   */
  async dermatologyAnalysis(imageBase64) {
    const prompt = `You are a dermatologist performing a comprehensive skin analysis.

Analyze this face for dermatological health indicators:

## SKIN ANALYSIS PARAMETERS:

1. **SKIN TYPE**
   - Normal / Dry / Oily / Combination / Sensitive

2. **SKIN CONDITIONS**
   - Acne (comedones, papules, pustules, nodules, cysts)
   - Rosacea (erythema, papules, pustules, telangiectasia)
   - Eczema/Dermatitis
   - Psoriasis signs
   - Melasma/Hyperpigmentation
   - Vitiligo
   - Seborrheic dermatitis

3. **AGING SIGNS**
   - Fine lines
   - Deep wrinkles
   - Loss of elasticity
   - Volume loss
   - Skin laxity
   - Age spots/sun spots

4. **SUN DAMAGE**
   - Photoaging signs
   - UV damage indicators
   - Solar lentigines
   - Actinic changes

5. **TEXTURE ANALYSIS**
   - Pore size
   - Surface roughness
   - Scarring
   - Keloids

6. **COLOR ANALYSIS**
   - Even tone vs. discoloration
   - Redness/Erythema
   - Sallowness
   - Dark circles

7. **HYDRATION INDICATORS**
   - Dehydration lines
   - Flakiness
   - Dullness

8. **BARRIER FUNCTION**
   - Sensitivity indicators
   - Inflammation signs
   - Compromised barrier signs

Provide JSON response:
{
  "skinType": {
    "primary": "normal|dry|oily|combination|sensitive",
    "tZone": "description",
    "uZone": "description"
  },
  "conditions": [
    {
      "condition": "name",
      "severity": "mild|moderate|severe",
      "locations": ["list of areas"],
      "characteristics": []
    }
  ],
  "agingAnalysis": {
    "apparentAge": "number",
    "photoaging": "none|mild|moderate|severe",
    "wrinkleScore": 0-100,
    "elasticityScore": 0-100,
    "volumeScore": 0-100
  },
  "skinHealth": {
    "hydration": 0-100,
    "barrier": 0-100,
    "texture": 0-100,
    "clarity": 0-100,
    "evenness": 0-100
  },
  "concerns": [
    {
      "concern": "name",
      "priority": "high|medium|low",
      "treatmentUrgency": "immediate|soon|routine"
    }
  ],
  "recommendations": {
    "ingredients": ["beneficial ingredients"],
    "avoid": ["ingredients to avoid"],
    "treatments": ["professional treatments"],
    "lifestyle": ["lifestyle recommendations"]
  },
  "referralNeeded": {
    "needed": true|false,
    "reason": "reason if needed",
    "urgency": "routine|soon|urgent"
  }
}`;

    return this.analyzeWithAIModel(imageBase64, prompt, 'dermatology');
  }

  // ===========================================================================
  // IRIDOLOGY ANALYSIS
  // ===========================================================================

  /**
   * Iridology-inspired Eye Zone Analysis
   */
  async iridologyAnalysis(imageBase64) {
    const prompt = `You are an iridologist analyzing the visible eye area for health indicators.

Note: This is a face photo, not a close-up iris image, so analyze what's visible of the eyes and surrounding area.

## EYE ZONE ANALYSIS:

1. **SCLERA (White of Eye)**
   - Color: White (healthy), Yellow (liver), Red (inflammation)
   - Blood vessels: Visibility, pattern
   - Spots or discoloration

2. **IRIS (if visible)**
   - Color consistency
   - Ring patterns
   - Clarity

3. **PUPIL**
   - Size equality
   - Roundness
   - Reactivity appearance

4. **PERIORBITAL AREA**
   - Dark circles: Kidney, adrenal, allergies
   - Puffiness: Water retention, allergies, thyroid
   - Milia: Cholesterol, digestion
   - Fine lines: Dehydration, sun damage

5. **EYELIDS**
   - Drooping: Fatigue, thyroid
   - Swelling: Allergies, kidney
   - Color: Circulation indicators

6. **EYEBROW AREA**
   - Thinning (outer third): Thyroid indicator
   - Texture: Hormonal health

Provide JSON response:
{
  "scleraAnalysis": {
    "color": "white|yellow|red|other",
    "vesselVisibility": "minimal|moderate|prominent",
    "abnormalities": []
  },
  "periorbitalAnalysis": {
    "darkCircles": { "present": true|false, "severity": "mild|moderate|severe", "possibleCauses": [] },
    "puffiness": { "present": true|false, "location": "upper|lower|both", "possibleCauses": [] },
    "lines": { "type": "none|fine|moderate|deep", "cause": "string" }
  },
  "eyelidAnalysis": {
    "condition": "normal|drooping|swollen",
    "indications": []
  },
  "eyebrowAnalysis": {
    "density": "full|thinning|sparse",
    "outerThird": "normal|thinning",
    "thyroidIndicator": true|false
  },
  "overallEyeHealth": {
    "score": 0-100,
    "primaryConcerns": [],
    "organIndicators": {
      "liver": "healthy|attention|concern",
      "kidney": "healthy|attention|concern",
      "adrenal": "healthy|attention|concern",
      "thyroid": "healthy|attention|concern"
    }
  },
  "recommendations": []
}`;

    return this.analyzeWithAIModel(imageBase64, prompt, 'iridology');
  }

  // ===========================================================================
  // PHENOTYPE SCREENING
  // ===========================================================================

  /**
   * Facial Phenotype Screening for Genetic Conditions
   */
  async phenotypeScreening(imageBase64, age = null, gender = null) {
    const prompt = `You are a clinical geneticist performing facial phenotype screening.

IMPORTANT: This is a screening tool, not a diagnostic tool. Be appropriately cautious.

${age ? `Patient age: ${age}` : ''}
${gender ? `Patient gender: ${gender}` : ''}

## PHENOTYPE MARKERS TO ASSESS:

1. **FACIAL PROPORTIONS**
   - Facial thirds balance
   - Orbital spacing (hypertelorism/hypotelorism)
   - Facial symmetry

2. **INDIVIDUAL FEATURES**
   - Forehead: Height, shape, hairline
   - Eyes: Shape, slant, spacing, epicanthal folds
   - Nose: Bridge, tip, nostrils
   - Ears: Position, size, shape, rotation
   - Mouth: Size, lip thickness, philtrum
   - Chin: Size, position, shape
   - Jaw: Width, angle

3. **SYNDROME-ASSOCIATED FEATURES**
   (Screen for common patterns, not diagnose)
   - Down syndrome features
   - Turner syndrome features
   - Williams syndrome features
   - Thyroid-related features
   - Cushing's features
   - Acromegaly features

4. **METABOLIC INDICATORS**
   - Facial fat distribution
   - Skin changes
   - Hair patterns

Provide JSON response:
{
  "facialProportions": {
    "verticalThirds": "balanced|imbalanced",
    "horizontalFifths": "balanced|imbalanced",
    "symmetry": 0-100
  },
  "featureAssessment": {
    "forehead": { "characteristics": [], "normalVariant": true|false },
    "eyes": { "characteristics": [], "normalVariant": true|false },
    "nose": { "characteristics": [], "normalVariant": true|false },
    "ears": { "characteristics": [], "normalVariant": true|false },
    "mouth": { "characteristics": [], "normalVariant": true|false },
    "chin": { "characteristics": [], "normalVariant": true|false }
  },
  "screeningFlags": [
    {
      "finding": "description",
      "significance": "normal_variant|requires_attention|specialist_referral",
      "relatedConditions": []
    }
  ],
  "metabolicIndicators": {
    "thyroid": "normal|hyperthyroid_signs|hypothyroid_signs",
    "adrenal": "normal|cushingoid_features|addisonian_features",
    "pituitary": "normal|acromegalic_features|other"
  },
  "overallAssessment": {
    "appearsFenotypicallyTypical": true|false,
    "recommendSpecialistReview": true|false,
    "reason": "string if referral recommended"
  },
  "disclaimer": "This is a screening tool only. Any concerns should be evaluated by a qualified medical geneticist."
}`;

    return this.analyzeWithAIModel(imageBase64, prompt, 'phenotype');
  }

  // ===========================================================================
  // SKIN METRICS (ModiFace-style)
  // ===========================================================================

  /**
   * ModiFace-style Skin Metrics Analysis
   */
  async skinMetricsAnalysis(imageBase64) {
    const prompt = `You are an AI skin analysis system providing quantitative skin metrics similar to professional skin analysis tools.

Analyze the facial skin and provide detailed metrics:

## SKIN METRICS TO MEASURE:

1. **WRINKLES**
   - Forehead lines
   - Crow's feet
   - Nasolabial folds
   - Marionette lines
   - Lip lines

2. **SPOTS & PIGMENTATION**
   - Sun spots
   - Age spots
   - Post-inflammatory hyperpigmentation
   - Melasma patches

3. **TEXTURE**
   - Pore visibility
   - Surface smoothness
   - Roughness areas

4. **REDNESS**
   - Diffuse redness
   - Localized redness
   - Visible capillaries

5. **PORES**
   - T-zone pores
   - Cheek pores
   - Overall pore size

6. **UNDER-EYE**
   - Dark circles intensity
   - Puffiness level
   - Fine lines

7. **SKIN BRIGHTNESS**
   - Overall radiance
   - Dullness areas
   - Glow level

8. **FIRMNESS**
   - Jawline definition
   - Cheek volume
   - Overall elasticity appearance

Provide JSON response with scores 0-100:
{
  "globalScore": 0-100,
  "skinAge": "estimated skin age",
  "metrics": {
    "wrinkles": {
      "score": 0-100,
      "forehead": 0-100,
      "crowsFeet": 0-100,
      "nasolabial": 0-100,
      "marionette": 0-100,
      "lipLines": 0-100
    },
    "spots": {
      "score": 0-100,
      "count": "estimated number",
      "severity": "none|few|moderate|many",
      "distribution": "description"
    },
    "texture": {
      "score": 0-100,
      "smoothness": 0-100,
      "refinement": 0-100
    },
    "redness": {
      "score": 0-100,
      "areas": ["list of affected areas"],
      "type": "none|diffuse|localized|vascular"
    },
    "pores": {
      "score": 0-100,
      "tZone": 0-100,
      "cheeks": 0-100,
      "visibility": "minimal|visible|enlarged"
    },
    "underEye": {
      "score": 0-100,
      "darkCircles": 0-100,
      "puffiness": 0-100,
      "fineLines": 0-100
    },
    "brightness": {
      "score": 0-100,
      "radiance": 0-100,
      "evenness": 0-100
    },
    "firmness": {
      "score": 0-100,
      "jawline": 0-100,
      "cheeks": 0-100,
      "elasticity": 0-100
    }
  },
  "topConcerns": [
    { "concern": "name", "score": 0-100, "priority": 1-5 }
  ],
  "improvements": [
    { "area": "name", "potential": "percentage improvement possible" }
  ]
}`;

    return this.analyzeWithAIModel(imageBase64, prompt, 'skinMetrics');
  }

  // ===========================================================================
  // FACIAL SYMMETRY ANALYSIS
  // ===========================================================================

  /**
   * Facial Symmetry Analysis
   */
  async facialSymmetryAnalysis(imageBase64) {
    const prompt = `Analyze the facial symmetry of this image.

Facial symmetry can indicate:
- Developmental factors
- Dental/jaw alignment
- Muscle tension patterns
- Potential structural issues

## ANALYZE:

1. **OVERALL SYMMETRY**
   - Left vs right comparison
   - Midline alignment

2. **FEATURE SYMMETRY**
   - Eye level and size
   - Eyebrow position
   - Ear position
   - Nostril size
   - Lip corners
   - Jaw/chin alignment

3. **MUSCLE PATTERNS**
   - Expression line symmetry
   - Tension indicators

Provide JSON response:
{
  "overallSymmetry": {
    "score": 0-100,
    "classification": "highly_symmetric|normal|mild_asymmetry|notable_asymmetry"
  },
  "featureSymmetry": {
    "eyes": { "symmetric": true|false, "difference": "description" },
    "eyebrows": { "symmetric": true|false, "difference": "description" },
    "ears": { "symmetric": true|false, "difference": "description" },
    "nose": { "symmetric": true|false, "difference": "description" },
    "lips": { "symmetric": true|false, "difference": "description" },
    "jaw": { "symmetric": true|false, "difference": "description" }
  },
  "asymmetryFindings": [
    {
      "area": "area name",
      "type": "structural|muscular|postural",
      "significance": "normal_variant|attention|evaluation_recommended"
    }
  ],
  "possibleCauses": [],
  "recommendations": []
}`;

    return this.analyzeWithAIModel(imageBase64, prompt, 'symmetry');
  }

  // ===========================================================================
  // COLOR ANALYSIS
  // ===========================================================================

  /**
   * Facial Color Analysis for Health
   */
  async colorAnalysis(imageBase64) {
    const prompt = `Analyze facial coloration for health indicators.

Facial color can indicate:
- Circulation status
- Organ function
- Nutritional status
- Emotional/stress state

## COLOR ZONES TO ANALYZE:

1. **OVERALL COMPLEXION**
   - Healthy glow vs pallor
   - Undertones (warm/cool/neutral)

2. **ZONE-SPECIFIC COLORS**
   - Forehead: Should be even
   - Cheeks: Healthy flush vs redness
   - Nose: Red tip = heart/digestion
   - Lips: Pink = healthy circulation
   - Under eyes: Color indicates various conditions
   - Chin: Hormonal indicators

3. **ABNORMAL COLORATIONS**
   - Yellow: Liver/gallbladder
   - Gray/ashen: Circulation, fatigue
   - Greenish: Liver, toxicity
   - Purple/blue: Circulation issues
   - Red patches: Inflammation, heat

Provide JSON response:
{
  "overallComplexion": {
    "tone": "healthy|pale|flushed|sallow|ashen",
    "undertone": "warm|cool|neutral",
    "evenness": 0-100
  },
  "zoneColors": {
    "forehead": { "color": "description", "indication": "string" },
    "cheeks": { "color": "description", "indication": "string" },
    "nose": { "color": "description", "indication": "string" },
    "lips": { "color": "description", "indication": "string" },
    "underEyes": { "color": "description", "indication": "string" },
    "chin": { "color": "description", "indication": "string" }
  },
  "abnormalColorations": [
    {
      "location": "area",
      "color": "description",
      "possibleCause": "string",
      "healthImplication": "string"
    }
  ],
  "circulationAssessment": {
    "score": 0-100,
    "findings": []
  },
  "recommendations": []
}`;

    return this.analyzeWithAIModel(imageBase64, prompt, 'colorAnalysis');
  }

  // ===========================================================================
  // REAL-TIME GUIDANCE
  // ===========================================================================

  /**
   * Provide real-time camera guidance for optimal photo capture
   */
  getRealTimeGuidance() {
    return {
      positioning: [
        'Center your face in the frame',
        'Keep your face straight, looking directly at the camera',
        'Position camera at eye level',
        'Maintain a neutral expression',
      ],
      lighting: [
        'Use natural, diffused lighting',
        'Avoid harsh shadows on face',
        'Light should be in front of you, not behind',
        'Avoid direct sunlight causing squinting',
      ],
      preparation: [
        'Remove glasses if possible',
        'Pull hair back from face',
        'Remove heavy makeup for accurate analysis',
        'Ensure face is clean and dry',
      ],
      distance: [
        'Keep face about 12-18 inches from camera',
        'Entire face should be visible including ears',
        'Some neck/shoulder should be visible',
      ],
      quality: {
        minResolution: '640x480',
        recommendedResolution: '1280x720',
        format: 'JPEG or PNG',
        focusRequired: true,
      },
    };
  }

  /**
   * Validate image quality for analysis
   */
  async validateImageQuality(imageBase64) {
    const prompt = `Evaluate this facial image for analysis quality.

Check:
1. Face visibility (is face clearly visible?)
2. Lighting quality (even, not too dark/bright?)
3. Focus (is image sharp?)
4. Face angle (frontal view?)
5. Obstructions (glasses, hair covering face?)
6. Expression (neutral?)

Provide JSON:
{
  "isAcceptable": true|false,
  "qualityScore": 0-100,
  "issues": [
    { "issue": "description", "severity": "blocking|warning|minor", "suggestion": "how to fix" }
  ],
  "faceDetected": true|false,
  "faceCount": number,
  "recommendations": ["list of improvements if needed"]
}`;

    return this.analyzeWithAIModel(imageBase64, prompt, 'imageValidation');
  }

  // ===========================================================================
  // SYNTHESIS & RECOMMENDATIONS
  // ===========================================================================

  /**
   * Synthesize findings from all analyses
   */
  async synthesizeFindings(allAnalyses) {
    const { ayurveda, tcm, physiognomy, dermatology, iridology, phenotype, skinMetrics, symmetry, colorAnalysis, existingConditions } = allAnalyses;

    // Build a comprehensive summary
    const findings = [];
    const concerns = [];
    const strengths = [];

    // Extract key findings from each analysis
    if (ayurveda) {
      findings.push(`Dosha: ${ayurveda.doshaAssessment?.primary || 'Unknown'}`);
      if (ayurveda.zoneAnalysis) {
        ayurveda.zoneAnalysis.forEach(zone => {
          if (zone.severity === 'significant' || zone.severity === 'moderate') {
            concerns.push(`${zone.zone}: ${zone.indication}`);
          }
        });
      }
    }

    if (tcm) {
      if (tcm.qiBloodAssessment?.qiLevel === 'deficient') {
        concerns.push('Qi deficiency detected');
      }
      if (tcm.organHealth) {
        Object.entries(tcm.organHealth).forEach(([organ, data]) => {
          if (data.score < 70) {
            concerns.push(`${organ} health attention needed`);
          }
        });
      }
    }

    if (dermatology) {
      if (dermatology.conditions && dermatology.conditions.length > 0) {
        dermatology.conditions.forEach(cond => {
          concerns.push(`${cond.condition} (${cond.severity})`);
        });
      }
      if (dermatology.skinHealth) {
        Object.entries(dermatology.skinHealth).forEach(([metric, score]) => {
          if (score >= 80) {
            strengths.push(`Good ${metric}`);
          }
        });
      }
    }

    if (skinMetrics) {
      if (skinMetrics.topConcerns) {
        skinMetrics.topConcerns.forEach(c => {
          if (c.priority <= 2) {
            concerns.push(c.concern);
          }
        });
      }
    }

    // Generate recommendations based on all findings
    const recommendations = {
      immediate: [],
      shortTerm: [],
      longTerm: [],
      lifestyle: [],
      products: [],
      professional: [],
    };

    // Add recommendations based on concerns
    if (concerns.some(c => c.toLowerCase().includes('liver'))) {
      recommendations.lifestyle.push('Reduce alcohol and processed foods');
      recommendations.products.push('Liver-supporting herbs like Kutki, Bhringraj');
    }

    if (concerns.some(c => c.toLowerCase().includes('kidney'))) {
      recommendations.lifestyle.push('Increase water intake');
      recommendations.lifestyle.push('Reduce salt consumption');
      recommendations.products.push('Kidney-supporting herbs like Punarnava');
    }

    if (concerns.some(c => c.toLowerCase().includes('stress') || c.toLowerCase().includes('qi deficiency'))) {
      recommendations.lifestyle.push('Practice daily meditation or pranayama');
      recommendations.lifestyle.push('Ensure 7-8 hours of sleep');
      recommendations.products.push('Adaptogenic herbs like Ashwagandha');
    }

    return {
      summary: {
        overallHealthScore: this.calculateOverallScore(allAnalyses),
        primaryFindings: findings,
        topConcerns: concerns.slice(0, 5),
        strengths: strengths.slice(0, 5),
      },
      recommendations,
      followUp: {
        recommendProfessional: concerns.length > 3,
        urgency: concerns.some(c => c.includes('severe')) ? 'soon' : 'routine',
        specialistsToConsider: this.getRecommendedSpecialists(concerns),
      },
    };
  }

  /**
   * Calculate overall health score
   */
  calculateOverallScore(analyses) {
    const scores = [];

    if (analyses.skinMetrics?.globalScore) scores.push(analyses.skinMetrics.globalScore);
    if (analyses.symmetry?.overallSymmetry?.score) scores.push(analyses.symmetry.overallSymmetry.score);
    if (analyses.dermatology?.skinHealth) {
      const skinScores = Object.values(analyses.dermatology.skinHealth);
      scores.push(...skinScores.filter(s => typeof s === 'number'));
    }

    if (scores.length === 0) return 75; // Default
    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  }

  /**
   * Get recommended specialists based on concerns
   */
  getRecommendedSpecialists(concerns) {
    const specialists = new Set();

    concerns.forEach(concern => {
      const lower = concern.toLowerCase();
      if (lower.includes('skin') || lower.includes('acne') || lower.includes('rosacea')) {
        specialists.add('Dermatologist');
      }
      if (lower.includes('thyroid')) {
        specialists.add('Endocrinologist');
      }
      if (lower.includes('liver') || lower.includes('digestive')) {
        specialists.add('Gastroenterologist');
      }
      if (lower.includes('hormone')) {
        specialists.add('Endocrinologist');
      }
      if (lower.includes('eye')) {
        specialists.add('Ophthalmologist');
      }
    });

    // Always suggest Ayurvedic consultation
    specialists.add('Ayurvedic Practitioner');

    return Array.from(specialists);
  }

  /**
   * Get product suggestions based on analysis
   */
  async getProductSuggestions(synthesis) {
    // This would query the product database
    // For now, return category suggestions
    const suggestions = [];

    if (synthesis.summary.topConcerns.some(c => c.toLowerCase().includes('skin'))) {
      suggestions.push({
        category: 'Skin Care',
        products: ['Kumkumadi Tailam', 'Nalpamaradi Keram', 'Eladi Keram'],
      });
    }

    if (synthesis.summary.topConcerns.some(c => c.toLowerCase().includes('stress'))) {
      suggestions.push({
        category: 'Stress Relief',
        products: ['Ashwagandha Capsules', 'Brahmi Tablets', 'Stress Relief Oil'],
      });
    }

    if (synthesis.summary.topConcerns.some(c => c.toLowerCase().includes('digest'))) {
      suggestions.push({
        category: 'Digestive Health',
        products: ['Triphala Churna', 'Digestive Tablets', 'Hingvastak Churna'],
      });
    }

    // Default suggestions
    if (suggestions.length === 0) {
      suggestions.push({
        category: 'General Wellness',
        products: ['Chyawanprash', 'Immunity Booster', 'Daily Wellness Kit'],
      });
    }

    return suggestions;
  }

  // ===========================================================================
  // HELPER METHODS
  // ===========================================================================

  /**
   * Analyze image with the configured AI model
   */
  async analyzeWithAIModel(imageBase64, prompt, analysisType) {
    try {
      // Remove data URL prefix if present
      const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '');

      const response = await this.anthropic.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4096,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: {
                  type: 'base64',
                  media_type: 'image/jpeg',
                  data: base64Data,
                },
              },
              {
                type: 'text',
                text: prompt,
              },
            ],
          },
        ],
      });

      const content = response.content[0].text;

      // Parse JSON from response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }

      return { raw: content, parseError: true };
    } catch (error) {
      console.error(`${analysisType} analysis error:`, error);
      return { error: error.message, analysisType };
    }
  }

  /**
   * Get disclaimer
   */
  getDisclaimer() {
    return {
      text: `IMPORTANT DISCLAIMER: This AI-powered face reading analysis is for informational and wellness purposes only. It is NOT a medical diagnosis. The analysis is based on traditional practices (Ayurveda, TCM, Physiognomy) combined with modern skin analysis techniques. Results should not replace professional medical advice, diagnosis, or treatment. Always consult qualified healthcare providers for medical concerns. Individual results may vary. Saroni and Welnaceuticals are not liable for decisions made based on this analysis.`,
      acceptanceRequired: true,
      version: '2.0',
      lastUpdated: '2024-12-27',
    };
  }
}

module.exports = FaceReadingHealthService;
