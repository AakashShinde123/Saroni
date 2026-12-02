/**
 * AI FACIAL DIAGNOSIS SERVICE
 * Welnaceuticals
 * 
 * Features:
 * - AI-Powered Facial Medical Diagnosis
 * - AI Dermatologist (Skin Condition Analysis)
 * - ModiFace-style Skin Analysis
 * - Facial Phenotype Screening for Medical Conditions
 * 
 * DISCLAIMER: This is for informational purposes only and not a substitute 
 * for professional medical advice, diagnosis, or treatment.
 */

const Anthropic = require('@anthropic-ai/sdk');

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

/**
 * Skin Conditions Database
 * Maps detected conditions to Welnaceuticals products
 */
const SKIN_CONDITIONS = {
  acne: {
    name: 'Acne',
    severity_levels: ['mild', 'moderate', 'severe'],
    recommended_skus: ['WN-ACN-001', 'WN-PSC-001', 'WN-DRM-001'],
    ayurvedic_herbs: ['Neem', 'Turmeric', 'Aloe Vera', 'Tea Tree'],
  },
  eczema: {
    name: 'Eczema',
    severity_levels: ['mild', 'moderate', 'severe'],
    recommended_skus: ['WN-ECZ-001', 'WN-CLM-001'],
    ayurvedic_herbs: ['Chamomile', 'Calendula', 'Coconut Oil'],
  },
  psoriasis: {
    name: 'Psoriasis',
    severity_levels: ['mild', 'moderate', 'severe'],
    recommended_skus: ['WN-PSR-001'],
    ayurvedic_herbs: ['Neem', 'Turmeric', 'Aloe Vera'],
  },
  vitiligo: {
    name: 'Vitiligo',
    severity_levels: ['localized', 'generalized'],
    recommended_skus: ['WN-VIT-001'],
    ayurvedic_herbs: ['Bakuchi', 'Neem', 'Turmeric'],
  },
  hyperpigmentation: {
    name: 'Hyperpigmentation',
    severity_levels: ['mild', 'moderate', 'severe'],
    recommended_skus: ['WN-SKG-001', 'WN-MGC-001'],
    ayurvedic_herbs: ['Licorice', 'Vitamin C', 'Kojic Acid'],
  },
  wrinkles: {
    name: 'Wrinkles & Fine Lines',
    severity_levels: ['fine_lines', 'moderate', 'deep'],
    recommended_skus: ['WN-AAS-001', 'WN-CNC-001'],
    ayurvedic_herbs: ['Ashwagandha', 'Gotu Kola', 'Rose'],
  },
  dark_circles: {
    name: 'Dark Circles',
    severity_levels: ['mild', 'moderate', 'severe'],
    recommended_skus: ['WN-SKG-001'],
    ayurvedic_herbs: ['Cucumber', 'Almond Oil', 'Vitamin K'],
  },
  rosacea: {
    name: 'Rosacea',
    severity_levels: ['mild', 'moderate', 'severe'],
    recommended_skus: ['WN-CLM-001'],
    ayurvedic_herbs: ['Chamomile', 'Green Tea', 'Licorice'],
  },
  fungal: {
    name: 'Fungal Infection',
    severity_levels: ['mild', 'moderate', 'severe'],
    recommended_skus: ['WN-FNG-001', 'WN-RNG-001'],
    ayurvedic_herbs: ['Neem', 'Tea Tree', 'Garlic'],
  },
  dryness: {
    name: 'Dry Skin',
    severity_levels: ['mild', 'moderate', 'severe'],
    recommended_skus: ['WN-MGC-001', 'WN-SKG-001'],
    ayurvedic_herbs: ['Aloe Vera', 'Coconut Oil', 'Shea Butter'],
  },
};

/**
 * Facial Phenotype Markers
 * Used for screening potential medical conditions based on facial features
 */
const PHENOTYPE_MARKERS = {
  thyroid: {
    name: 'Thyroid Indicators',
    markers: ['puffy_face', 'eyebrow_thinning', 'dry_skin', 'hair_thinning'],
    recommendation: 'Consider thyroid function screening',
    products: ['WN-THY-001'],
  },
  anemia: {
    name: 'Anemia Indicators',
    markers: ['pale_conjunctiva', 'pale_skin', 'pale_lips'],
    recommendation: 'Consider complete blood count test',
    products: [],
  },
  liver: {
    name: 'Liver Health Indicators',
    markers: ['yellowish_skin', 'yellowish_eyes', 'spider_veins'],
    recommendation: 'Consider liver function tests',
    products: ['WN-LVC-001'],
  },
  diabetes: {
    name: 'Diabetes Indicators',
    markers: ['acanthosis_nigricans', 'skin_tags', 'slow_healing'],
    recommendation: 'Consider blood glucose screening',
    products: ['WN-DBC-001'],
  },
  hormonal: {
    name: 'Hormonal Imbalance Indicators',
    markers: ['adult_acne', 'facial_hair', 'hair_loss', 'oily_skin'],
    recommendation: 'Consider hormonal panel testing',
    products: ['WN-ELW-001', 'WN-ELM-001'],
  },
  nutritional: {
    name: 'Nutritional Deficiency Indicators',
    markers: ['angular_cheilitis', 'pale_tongue', 'brittle_hair'],
    recommendation: 'Consider nutritional assessment',
    products: ['WN-IMB-001', 'WN-MSM-001'],
  },
};

/**
 * AI Dermatologist - Analyze skin image
 * @param {string} imageBase64 - Base64 encoded image
 * @param {string} userId - User ID for tracking
 * @returns {Object} Analysis results
 */
async function analyzeSkinCondition(imageBase64, userId, additionalContext = '') {
  const systemPrompt = `You are an AI Dermatology Assistant for Welnaceuticals, a premium Ayurvedic healthcare company.

IMPORTANT DISCLAIMERS:
- This analysis is for informational purposes only
- It is NOT a medical diagnosis
- Users should consult a qualified dermatologist for proper diagnosis
- AI analysis has limitations and may not detect all conditions

Your role is to:
1. Analyze the facial/skin image provided
2. Identify visible skin concerns (acne, pigmentation, dryness, etc.)
3. Assess apparent skin type and condition
4. Provide general skincare guidance
5. Suggest relevant Ayurvedic approaches
6. Recommend when to see a dermatologist

Output your analysis in the following JSON format:
{
  "skin_type": "oily|dry|combination|normal|sensitive",
  "detected_concerns": [
    {
      "condition": "condition_name",
      "confidence": "high|medium|low",
      "severity": "mild|moderate|severe",
      "location": "description of affected area"
    }
  ],
  "skin_health_score": 1-100,
  "hydration_level": "low|normal|high",
  "recommendations": {
    "immediate": ["list of immediate care tips"],
    "long_term": ["list of long-term skincare recommendations"],
    "lifestyle": ["lifestyle modifications"]
  },
  "ayurvedic_suggestions": ["relevant Ayurvedic herbs and treatments"],
  "product_recommendations": ["SKU codes of recommended products"],
  "see_dermatologist": true|false,
  "urgency": "routine|soon|urgent",
  "analysis_notes": "Additional observations"
}`;

  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: 'image/jpeg',
                data: imageBase64,
              },
            },
            {
              type: 'text',
              text: `Please analyze this facial/skin image for skin health assessment. ${additionalContext ? `Additional context from user: ${additionalContext}` : ''}
              
Provide a comprehensive but cautious analysis, emphasizing that this is not a medical diagnosis.`,
            },
          ],
        },
      ],
    });

    const analysisText = response.content[0].text;
    
    // Parse JSON from response
    let analysis;
    try {
      const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
      analysis = jsonMatch ? JSON.parse(jsonMatch[0]) : null;
    } catch (e) {
      analysis = { raw_analysis: analysisText };
    }

    // Enrich with product data
    if (analysis.detected_concerns) {
      analysis.detected_concerns = analysis.detected_concerns.map(concern => {
        const conditionData = Object.values(SKIN_CONDITIONS).find(
          c => c.name.toLowerCase().includes(concern.condition?.toLowerCase())
        );
        return {
          ...concern,
          recommended_products: conditionData?.recommended_skus || [],
          ayurvedic_herbs: conditionData?.ayurvedic_herbs || [],
        };
      });
    }

    return {
      success: true,
      analysis,
      disclaimer: 'This AI analysis is for informational purposes only and does not constitute medical advice. Please consult a qualified dermatologist for proper diagnosis and treatment.',
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Skin analysis error:', error);
    throw new Error('Failed to analyze skin image');
  }
}

/**
 * Facial Phenotype Analysis
 * Screens for potential medical conditions based on facial features
 * @param {string} imageBase64 - Base64 encoded facial image
 * @param {string} userId - User ID
 * @returns {Object} Phenotype analysis results
 */
async function analyzeFacialPhenotype(imageBase64, userId) {
  const systemPrompt = `You are a medical screening AI assistant for Welnaceuticals. Your role is to analyze facial features that may indicate underlying health conditions.

CRITICAL DISCLAIMERS:
- This is a SCREENING tool, NOT a diagnostic tool
- Many facial features have benign causes
- This analysis cannot diagnose any medical condition
- Users MUST consult healthcare professionals for any concerns
- False positives and negatives are possible

Analyze the facial image for these general health indicators:
1. Skin color changes (pallor, yellowing, flushing)
2. Facial swelling or puffiness
3. Eye appearance (clarity, color, puffiness)
4. Hair and eyebrow condition
5. Lip color and condition
6. General facial symmetry
7. Visible skin conditions

Output in JSON format:
{
  "overall_assessment": "healthy_appearance|some_observations|recommend_checkup",
  "observations": [
    {
      "feature": "feature observed",
      "observation": "what was noticed",
      "possible_significance": "what it might indicate",
      "confidence": "high|medium|low",
      "action": "none|monitor|consult_doctor"
    }
  ],
  "health_indicators": {
    "hydration": "good|fair|poor",
    "nutrition": "good|fair|poor",
    "sleep": "good|fair|poor",
    "stress": "low|moderate|high"
  },
  "screening_suggestions": ["list of health screenings to consider"],
  "wellness_recommendations": ["general wellness tips"],
  "urgency": "routine|schedule_appointment|seek_care_soon",
  "important_note": "reminder about limitations"
}`;

  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: 'image/jpeg',
                data: imageBase64,
              },
            },
            {
              type: 'text',
              text: 'Please analyze this facial image for general health indicators. Focus on observable features that might suggest the need for health screenings. Be conservative in your assessments.',
            },
          ],
        },
      ],
    });

    const analysisText = response.content[0].text;
    
    let analysis;
    try {
      const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
      analysis = jsonMatch ? JSON.parse(jsonMatch[0]) : null;
    } catch (e) {
      analysis = { raw_analysis: analysisText };
    }

    // Add phenotype marker information
    if (analysis.observations) {
      analysis.observations = analysis.observations.map(obs => {
        const relatedMarkers = Object.entries(PHENOTYPE_MARKERS).filter(([key, data]) =>
          data.markers.some(m => obs.observation?.toLowerCase().includes(m.replace('_', ' ')))
        );
        return {
          ...obs,
          related_conditions: relatedMarkers.map(([key, data]) => ({
            category: data.name,
            recommendation: data.recommendation,
            products: data.products,
          })),
        };
      });
    }

    return {
      success: true,
      analysis,
      disclaimer: 'IMPORTANT: This facial analysis is a general wellness screening tool only. It cannot diagnose medical conditions. Many observations may have completely benign explanations. Always consult qualified healthcare professionals for any health concerns.',
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Phenotype analysis error:', error);
    throw new Error('Failed to analyze facial phenotype');
  }
}

/**
 * ModiFace-style Skin Analysis
 * Detailed skin quality metrics and aging analysis
 * @param {string} imageBase64 - Base64 encoded image
 * @returns {Object} Detailed skin metrics
 */
async function analyzeModiFaceStyle(imageBase64, userId) {
  const systemPrompt = `You are a skin analysis AI similar to ModiFace technology. Analyze the facial image and provide detailed skin metrics.

Provide analysis in JSON format:
{
  "skin_metrics": {
    "wrinkles": {
      "forehead": 0-100,
      "crows_feet": 0-100,
      "nasolabial": 0-100,
      "overall": 0-100
    },
    "texture": {
      "smoothness": 0-100,
      "pore_visibility": 0-100,
      "roughness": 0-100
    },
    "tone": {
      "evenness": 0-100,
      "brightness": 0-100,
      "redness": 0-100
    },
    "spots": {
      "dark_spots": 0-100,
      "sun_damage": 0-100,
      "acne_marks": 0-100
    },
    "hydration": 0-100,
    "elasticity": 0-100,
    "overall_health": 0-100
  },
  "skin_age": {
    "estimated_age": number,
    "skin_age": number,
    "difference": number,
    "assessment": "younger|matching|older"
  },
  "areas_of_concern": [
    {
      "area": "face region",
      "concern": "specific issue",
      "severity": 1-10,
      "improvement_potential": "high|medium|low"
    }
  ],
  "personalized_routine": {
    "morning": ["step 1", "step 2"],
    "evening": ["step 1", "step 2"],
    "weekly": ["treatment 1"]
  },
  "product_recommendations": {
    "essential": ["must-have products"],
    "recommended": ["helpful additions"],
    "treatments": ["targeted treatments"]
  },
  "progress_tracking": {
    "key_metrics_to_track": ["metric 1", "metric 2"],
    "expected_improvement_timeline": "description"
  }
}`;

  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2500,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: 'image/jpeg',
                data: imageBase64,
              },
            },
            {
              type: 'text',
              text: 'Analyze this facial image and provide detailed skin metrics similar to professional skin analysis tools. Include numerical scores for various skin parameters.',
            },
          ],
        },
      ],
    });

    const analysisText = response.content[0].text;
    
    let analysis;
    try {
      const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
      analysis = jsonMatch ? JSON.parse(jsonMatch[0]) : null;
    } catch (e) {
      analysis = { raw_analysis: analysisText };
    }

    return {
      success: true,
      analysis,
      disclaimer: 'Skin metrics are estimates based on image analysis. Actual skin condition may vary. For accurate assessment, consult a dermatologist.',
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error('ModiFace analysis error:', error);
    throw new Error('Failed to perform skin metrics analysis');
  }
}

/**
 * Combined Comprehensive Analysis
 * Performs all three types of analysis
 */
async function performComprehensiveAnalysis(imageBase64, userId, userContext = '') {
  try {
    const [skinAnalysis, phenotypeAnalysis, modifaceAnalysis] = await Promise.all([
      analyzeSkinCondition(imageBase64, userId, userContext),
      analyzeFacialPhenotype(imageBase64, userId),
      analyzeModiFaceStyle(imageBase64, userId),
    ]);

    return {
      success: true,
      comprehensive_analysis: {
        skin_condition: skinAnalysis.analysis,
        health_screening: phenotypeAnalysis.analysis,
        skin_metrics: modifaceAnalysis.analysis,
      },
      summary: {
        skin_health_score: skinAnalysis.analysis?.skin_health_score,
        skin_age: modifaceAnalysis.analysis?.skin_age,
        overall_assessment: phenotypeAnalysis.analysis?.overall_assessment,
        priority_concerns: extractPriorityConcerns(skinAnalysis, phenotypeAnalysis),
        top_recommendations: extractTopRecommendations(skinAnalysis, modifaceAnalysis),
      },
      disclaimers: {
        general: 'This AI analysis is for informational purposes only.',
        medical: 'This is not a medical diagnosis. Consult healthcare professionals.',
        accuracy: 'Results may vary based on image quality and lighting.',
      },
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Comprehensive analysis error:', error);
    throw new Error('Failed to perform comprehensive analysis');
  }
}

/**
 * Helper: Extract priority concerns from analyses
 */
function extractPriorityConcerns(skinAnalysis, phenotypeAnalysis) {
  const concerns = [];
  
  if (skinAnalysis.analysis?.detected_concerns) {
    skinAnalysis.analysis.detected_concerns
      .filter(c => c.confidence === 'high' || c.severity === 'severe')
      .forEach(c => concerns.push({ type: 'skin', ...c }));
  }
  
  if (phenotypeAnalysis.analysis?.observations) {
    phenotypeAnalysis.analysis.observations
      .filter(o => o.action === 'consult_doctor')
      .forEach(o => concerns.push({ type: 'health', ...o }));
  }
  
  return concerns.slice(0, 5);
}

/**
 * Helper: Extract top recommendations
 */
function extractTopRecommendations(skinAnalysis, modifaceAnalysis) {
  const recommendations = new Set();
  
  if (skinAnalysis.analysis?.recommendations?.immediate) {
    skinAnalysis.analysis.recommendations.immediate.forEach(r => recommendations.add(r));
  }
  
  if (modifaceAnalysis.analysis?.personalized_routine?.morning) {
    modifaceAnalysis.analysis.personalized_routine.morning.forEach(r => recommendations.add(r));
  }
  
  return Array.from(recommendations).slice(0, 5);
}

module.exports = {
  analyzeSkinCondition,
  analyzeFacialPhenotype,
  analyzeModiFaceStyle,
  performComprehensiveAnalysis,
  SKIN_CONDITIONS,
  PHENOTYPE_MARKERS,
};
