/**
 * AI MEDICAL REPORT ANALYSIS SERVICE
 * Welnaceuticals
 * Partner: Maruti Techlabs
 * 
 * Features:
 * - Blood Test Analysis
 * - Imaging Report Analysis
 * - Prescription Analysis
 * - Comprehensive Health Assessment
 * - Ayurvedic Product Recommendations
 * 
 * DISCLAIMER: For informational purposes only. Not a substitute for 
 * professional medical advice, diagnosis, or treatment.
 */

const Anthropic = require('@anthropic-ai/sdk');
const { encryptPHI, decryptPHI } = require('../middleware/hipaa-compliance.middleware');

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// =============================================================================
// REFERENCE RANGES DATABASE
// =============================================================================

const BLOOD_TEST_RANGES = {
  hemoglobin: { unit: 'g/dL', male: { low: 13.5, high: 17.5 }, female: { low: 12.0, high: 15.5 } },
  rbc: { unit: 'million/μL', male: { low: 4.5, high: 5.5 }, female: { low: 4.0, high: 5.0 } },
  wbc: { unit: '/μL', normal: { low: 4500, high: 11000 } },
  platelets: { unit: '/μL', normal: { low: 150000, high: 400000 } },
  hba1c: { unit: '%', normal: { low: 0, high: 5.7 }, prediabetes: { low: 5.7, high: 6.4 }, diabetes: { low: 6.5, high: 100 } },
  fasting_glucose: { unit: 'mg/dL', normal: { low: 70, high: 100 }, prediabetes: { low: 100, high: 125 }, diabetes: { low: 126, high: 500 } },
  total_cholesterol: { unit: 'mg/dL', desirable: { low: 0, high: 200 }, borderline: { low: 200, high: 239 }, high: { low: 240, high: 500 } },
  hdl: { unit: 'mg/dL', low_risk: { low: 60, high: 200 }, average: { low: 40, high: 59 }, high_risk: { low: 0, high: 39 } },
  ldl: { unit: 'mg/dL', optimal: { low: 0, high: 100 }, near_optimal: { low: 100, high: 129 }, borderline: { low: 130, high: 159 }, high: { low: 160, high: 189 } },
  triglycerides: { unit: 'mg/dL', normal: { low: 0, high: 150 }, borderline: { low: 150, high: 199 }, high: { low: 200, high: 499 } },
  creatinine: { unit: 'mg/dL', male: { low: 0.7, high: 1.3 }, female: { low: 0.6, high: 1.1 } },
  bun: { unit: 'mg/dL', normal: { low: 7, high: 20 } },
  alt: { unit: 'U/L', normal: { low: 7, high: 56 } },
  ast: { unit: 'U/L', normal: { low: 10, high: 40 } },
  tsh: { unit: 'mIU/L', normal: { low: 0.4, high: 4.0 } },
  t3: { unit: 'ng/dL', normal: { low: 80, high: 200 } },
  t4: { unit: 'μg/dL', normal: { low: 4.5, high: 12.0 } },
  vitamin_d: { unit: 'ng/mL', deficient: { low: 0, high: 20 }, insufficient: { low: 20, high: 29 }, sufficient: { low: 30, high: 100 } },
  vitamin_b12: { unit: 'pg/mL', deficient: { low: 0, high: 200 }, borderline: { low: 200, high: 300 }, normal: { low: 300, high: 900 } },
  iron: { unit: 'μg/dL', male: { low: 65, high: 175 }, female: { low: 50, high: 170 } },
  ferritin: { unit: 'ng/mL', male: { low: 20, high: 250 }, female: { low: 10, high: 120 } },
  uric_acid: { unit: 'mg/dL', male: { low: 3.4, high: 7.0 }, female: { low: 2.4, high: 6.0 } },
};

const PRODUCT_RECOMMENDATIONS = {
  anemia: ['WN-IMB-001', 'WN-MSM-001'],
  diabetes: ['WN-DBC-001'],
  thyroid: ['WN-THY-001'],
  liver: ['WN-LVC-001'],
  kidney: ['WN-KDC-001'],
  cholesterol: ['WN-GDH-001', 'WN-CC99-001'],
  vitamin_deficiency: ['WN-IMB-001', 'WN-MSM-001'],
  immunity: ['WN-IMB-001'],
  digestive: ['WN-DGZ-001'],
  bone_health: ['WN-SBP-001'],
  joint_health: ['WN-SJP-001'],
  skin_health: ['WN-DRM-001', 'WN-SKG-001'],
  stress: ['WN-ELM-001', 'WN-ELW-001'],
  heart_health: ['WN-GDH-001'],
};

// =============================================================================
// BLOOD TEST ANALYSIS
// =============================================================================

async function analyzeBloodTest(reportText, patientInfo = {}) {
  const systemPrompt = `You are an AI Medical Report Analyst for Welnaceuticals Healthcare. Analyze blood test reports and provide health insights.

CRITICAL DISCLAIMERS:
- This is an INFORMATIONAL analysis only
- NOT a medical diagnosis
- Patient should consult their doctor for interpretation
- AI analysis has limitations

Your task:
1. Extract all test values from the report
2. Compare with reference ranges
3. Identify abnormal values
4. Provide health insights
5. Suggest relevant Ayurvedic supplements

Reference ranges to use: ${JSON.stringify(BLOOD_TEST_RANGES)}

Output in this JSON format:
{
  "report_type": "BLOOD_TEST",
  "extracted_values": [
    {
      "test_name": "Test Name",
      "value": number,
      "unit": "unit",
      "reference_range": "low - high",
      "status": "NORMAL|LOW|HIGH|CRITICAL",
      "interpretation": "Brief explanation"
    }
  ],
  "overall_health_status": "NORMAL|BORDERLINE|ABNORMAL|CRITICAL",
  "risk_level": "LOW|MODERATE|HIGH|CRITICAL",
  "key_findings": ["Finding 1", "Finding 2"],
  "health_concerns": [
    {
      "concern": "Concern name",
      "severity": "MILD|MODERATE|SEVERE",
      "affected_tests": ["test1", "test2"],
      "explanation": "Description"
    }
  ],
  "recommendations": {
    "lifestyle": ["Recommendation 1"],
    "dietary": ["Recommendation 1"],
    "follow_up": ["Test or action recommended"],
    "urgent_actions": ["If any critical values"]
  },
  "ayurvedic_suggestions": {
    "herbs": ["Herb 1", "Herb 2"],
    "supplements": ["Product SKU 1"],
    "lifestyle_tips": ["Ayurvedic lifestyle advice"]
  },
  "requires_immediate_attention": boolean,
  "abnormal_count": number,
  "critical_count": number,
  "confidence_score": 0.0-1.0,
  "analysis_notes": "Additional observations"
}`;

  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4000,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: `Analyze this blood test report:

Patient Info: ${JSON.stringify(patientInfo)}

Report Content:
${reportText}

Please extract all values, compare with reference ranges, and provide comprehensive health insights.`,
        },
      ],
    });

    const analysisText = response.content[0].text;
    let analysis;
    
    try {
      const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
      analysis = jsonMatch ? JSON.parse(jsonMatch[0]) : null;
    } catch (e) {
      analysis = { raw_analysis: analysisText, parse_error: true };
    }

    // Enrich with product recommendations
    if (analysis.health_concerns) {
      const productSuggestions = new Set();
      analysis.health_concerns.forEach(concern => {
        const concernKey = concern.concern?.toLowerCase().replace(/\s+/g, '_');
        const products = PRODUCT_RECOMMENDATIONS[concernKey] || [];
        products.forEach(p => productSuggestions.add(p));
      });
      analysis.recommended_product_skus = Array.from(productSuggestions);
    }

    return {
      success: true,
      analysisType: 'BLOOD_ANALYSIS',
      analysis,
      disclaimer: 'This AI analysis is for informational purposes only. Please consult your healthcare provider for medical advice.',
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Blood test analysis error:', error);
    throw new Error('Failed to analyze blood test report');
  }
}

// =============================================================================
// IMAGING REPORT ANALYSIS
// =============================================================================

async function analyzeImagingReport(reportText, imageBase64 = null, imagingType = 'GENERAL') {
  const systemPrompt = `You are an AI Medical Imaging Report Analyst. Analyze radiology/imaging reports and findings.

CRITICAL DISCLAIMERS:
- This is informational only, NOT a diagnostic reading
- Must be reviewed by qualified radiologist
- Patient should consult their doctor

Analyze the imaging report for:
1. Key findings
2. Abnormalities noted
3. Comparison with prior studies if mentioned
4. Impression/conclusion
5. Recommendations

Output in JSON format:
{
  "imaging_type": "${imagingType}",
  "body_region": "Region examined",
  "key_findings": [
    {
      "finding": "Description",
      "location": "Anatomical location",
      "significance": "NORMAL|INCIDENTAL|ABNORMAL|SIGNIFICANT",
      "requires_followup": boolean
    }
  ],
  "impression": "Overall impression",
  "comparison": "Comparison with prior studies if any",
  "overall_status": "NORMAL|ABNORMAL|REQUIRES_REVIEW",
  "risk_level": "LOW|MODERATE|HIGH",
  "recommendations": ["Follow-up actions"],
  "requires_immediate_attention": boolean,
  "confidence_score": 0.0-1.0
}`;

  try {
    const messages = [
      {
        role: 'user',
        content: imageBase64 
          ? [
              { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: imageBase64 } },
              { type: 'text', text: `Analyze this imaging report:\n\n${reportText}` }
            ]
          : `Analyze this imaging report:\n\n${reportText}`,
      },
    ];

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 3000,
      system: systemPrompt,
      messages,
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
      analysisType: 'IMAGING_ANALYSIS',
      analysis,
      disclaimer: 'This AI analysis supplements but does not replace professional radiological interpretation.',
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Imaging analysis error:', error);
    throw new Error('Failed to analyze imaging report');
  }
}

// =============================================================================
// PRESCRIPTION ANALYSIS
// =============================================================================

async function analyzePrescription(prescriptionText, imageBase64 = null) {
  const systemPrompt = `You are an AI Prescription Analyst. Extract and analyze prescription information.

CRITICAL: This is for informational purposes only. Do not provide dosage advice.

Extract:
1. Medications prescribed
2. Dosages
3. Frequency
4. Duration
5. Special instructions
6. Potential interactions (general awareness only)

Output in JSON:
{
  "prescriber": {
    "name": "Doctor name if visible",
    "specialization": "If mentioned",
    "facility": "Hospital/Clinic name"
  },
  "patient_info": {
    "age": "if mentioned",
    "gender": "if mentioned"
  },
  "medications": [
    {
      "name": "Medication name",
      "generic_name": "Generic name if known",
      "dosage": "Dosage",
      "frequency": "How often",
      "duration": "How long",
      "instructions": "Special instructions",
      "category": "Category (antibiotic, analgesic, etc.)"
    }
  ],
  "diagnosis_indicated": ["Conditions this prescription suggests"],
  "general_precautions": ["General precautions"],
  "lifestyle_recommendations": ["Complementary lifestyle tips"],
  "ayurvedic_complements": {
    "herbs": ["Complementary Ayurvedic herbs"],
    "products": ["Product SKUs"],
    "note": "Always consult doctor before combining"
  },
  "confidence_score": 0.0-1.0
}`;

  try {
    const messages = [
      {
        role: 'user',
        content: imageBase64
          ? [
              { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: imageBase64 } },
              { type: 'text', text: `Extract and analyze this prescription:\n\n${prescriptionText || 'See image'}` }
            ]
          : `Extract and analyze this prescription:\n\n${prescriptionText}`,
      },
    ];

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2500,
      system: systemPrompt,
      messages,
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
      analysisType: 'PRESCRIPTION_ANALYSIS',
      analysis,
      disclaimer: 'Do not modify your medication based on this analysis. Always follow your doctor\'s instructions.',
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Prescription analysis error:', error);
    throw new Error('Failed to analyze prescription');
  }
}

// =============================================================================
// COMPREHENSIVE HEALTH ANALYSIS
// =============================================================================

async function comprehensiveHealthAnalysis(reports, patientHistory = {}) {
  const systemPrompt = `You are a Comprehensive Health Analyst for Welnaceuticals. Analyze multiple medical reports to provide holistic health insights.

DISCLAIMER: Informational analysis only. Not medical advice.

Provide:
1. Overall health assessment
2. Trend analysis across reports
3. Interconnected health issues
4. Priority areas for attention
5. Lifestyle recommendations
6. Ayurvedic wellness plan

Output in JSON:
{
  "overall_health_score": 0-100,
  "health_status": "EXCELLENT|GOOD|FAIR|POOR|CRITICAL",
  "body_systems_assessment": {
    "cardiovascular": { "status": "status", "score": 0-100, "notes": "" },
    "metabolic": { "status": "status", "score": 0-100, "notes": "" },
    "hepatic": { "status": "status", "score": 0-100, "notes": "" },
    "renal": { "status": "status", "score": 0-100, "notes": "" },
    "thyroid": { "status": "status", "score": 0-100, "notes": "" },
    "hematological": { "status": "status", "score": 0-100, "notes": "" },
    "nutritional": { "status": "status", "score": 0-100, "notes": "" }
  },
  "priority_concerns": [
    {
      "concern": "Concern",
      "urgency": "HIGH|MEDIUM|LOW",
      "affected_systems": ["system1"],
      "recommended_action": "Action"
    }
  ],
  "trends": {
    "improving": ["Areas improving"],
    "stable": ["Areas stable"],
    "declining": ["Areas needing attention"]
  },
  "personalized_wellness_plan": {
    "immediate_actions": ["Action 1"],
    "short_term_goals": ["1-3 month goals"],
    "long_term_goals": ["6-12 month goals"],
    "dietary_plan": {
      "include": ["Foods to include"],
      "avoid": ["Foods to avoid"],
      "ayurvedic_diet_type": "Vata/Pitta/Kapha balancing"
    },
    "lifestyle_modifications": ["Modifications"],
    "exercise_recommendations": ["Exercise types"],
    "stress_management": ["Techniques"]
  },
  "ayurvedic_protocol": {
    "dosha_imbalance": "Identified imbalance",
    "recommended_herbs": ["Herb 1", "Herb 2"],
    "recommended_products": ["SKU 1", "SKU 2"],
    "daily_routine": ["Morning routine", "Evening routine"],
    "seasonal_considerations": "Seasonal advice"
  },
  "follow_up_tests_recommended": ["Test 1", "Test 2"],
  "specialist_consultations": ["Specialist type"],
  "confidence_score": 0.0-1.0
}`;

  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 5000,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: `Analyze these medical reports comprehensively:

Patient History: ${JSON.stringify(patientHistory)}

Reports:
${JSON.stringify(reports, null, 2)}

Provide a holistic health assessment with Ayurvedic wellness recommendations.`,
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
      analysisType: 'COMPREHENSIVE',
      analysis,
      disclaimer: 'This comprehensive analysis is for wellness planning only. Consult healthcare providers for medical decisions.',
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Comprehensive analysis error:', error);
    throw new Error('Failed to perform comprehensive analysis');
  }
}

// =============================================================================
// DOCUMENT TEXT EXTRACTION (OCR SIMULATION)
// =============================================================================

async function extractTextFromDocument(imageBase64, documentType = 'MEDICAL_REPORT') {
  const systemPrompt = `You are a Medical Document OCR system. Extract all text from medical documents accurately.

Focus on:
1. All numerical values with units
2. Test names and results
3. Dates and patient identifiers (mask PII)
4. Doctor/facility information
5. Reference ranges
6. Any notes or comments

Output the extracted text in a structured format that can be further analyzed.`;

  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4000,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: { type: 'base64', media_type: 'image/jpeg', data: imageBase64 },
            },
            {
              type: 'text',
              text: `Extract all text from this ${documentType}. Structure the output clearly with sections for different types of information.`,
            },
          ],
        },
      ],
    });

    return {
      success: true,
      extractedText: response.content[0].text,
      documentType,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Text extraction error:', error);
    throw new Error('Failed to extract text from document');
  }
}

// =============================================================================
// EXPORTS
// =============================================================================

module.exports = {
  analyzeBloodTest,
  analyzeImagingReport,
  analyzePrescription,
  comprehensiveHealthAnalysis,
  extractTextFromDocument,
  BLOOD_TEST_RANGES,
  PRODUCT_RECOMMENDATIONS,
};
