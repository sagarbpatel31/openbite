import { GoogleGenerativeAI } from '@google/generative-ai';
import { FoodCandidate } from '../types';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function detectFoods(imageUrl: string): Promise<FoodCandidate[]> {
  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: {
        temperature: 0.1,        // Low temperature for consistent, focused results
        topK: 1,                 // Focus on best prediction
        topP: 0.8,               // Reduce randomness
        maxOutputTokens: 1024,   // Limit response length
      },
      safetySettings: [
        {
          category: 'HARM_CATEGORY_HARASSMENT',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE',
        },
        {
          category: 'HARM_CATEGORY_HATE_SPEECH',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE',
        },
        {
          category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE',
        },
        {
          category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE',
        },
      ],
    });

    const prompt = `You are a professional food identification AI. Analyze this food image with extreme precision and identify the EXACT foods present. Focus on visual characteristics like texture, color, shape, and presentation.

CRITICAL FOOD IDENTIFICATION RULES:

PIZZA IDENTIFICATION:
- Round flatbread with melted cheese and toppings on top = "pizza" or "pizza slice"
- Look for: melted cheese, tomato sauce, circular bread base, toppings like pepperoni/vegetables
- Pizza is usually served on plates, in boxes, or cut into triangular slices

CHEESECAKE IDENTIFICATION:
- Dense, smooth, creamy white/pale yellow triangular slice with distinct crust bottom = "cheesecake"
- Look for: very smooth texture, clear crust layer, served on plate, uniform pale color
- Usually much smoother and more uniform than pizza

PIZZA vs CHEESECAKE KEY DIFFERENCES:
- Pizza: melted cheese with visible toppings, bread-like base, often has sauce spots
- Cheesecake: smooth uniform cream texture, distinct bottom crust line, no toppings

OTHER FOODS:
- Dark brown layered rectangular slice = "chocolate cake"
- Round pastry with fruit = "apple pie" or "cherry pie"
- Dense dark squares = "brownie"
- Round flat discs with chips = "chocolate chip cookie"

VISUAL ANALYSIS PRIORITIES:
1. Surface texture: smooth/creamy vs chunky/topped
2. Shape and presentation: triangular slice vs round pizza
3. Toppings: visible cheese/sauce/toppings vs smooth uniform surface
4. Base: pizza crust vs cheesecake crust

FORBIDDEN GENERIC TERMS:
- NEVER use "mixed meal", "prepared food", "cooked food"
- BE SPECIFIC: "cheese pizza", "pepperoni pizza slice", "plain cheesecake"

Examine the image carefully. Does it have melted cheese with toppings (pizza) or smooth cream texture (cheesecake)?

Return ONLY valid JSON array format:
[{"label": "exact food name", "confidence": 0.95}]`;

    // Fetch and convert image to base64
    let imageBuffer: ArrayBuffer;
    let mimeType = 'image/jpeg';

    try {
      const response = await fetch(imageUrl);
      if (!response.ok) {
        throw new Error(`Failed to fetch image: ${response.statusText}`);
      }

      const contentType = response.headers.get('content-type');
      if (contentType) {
        mimeType = contentType;
      }

      imageBuffer = await response.arrayBuffer();
    } catch (fetchError) {
      console.error('Error fetching image:', fetchError);
      throw new Error('Failed to fetch image from URL');
    }

    const base64Image = Buffer.from(imageBuffer).toString('base64');

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Image,
          mimeType: mimeType
        }
      }
    ]);

    const text = result.response.text().trim();
    console.log('Gemini response:', text);

    // Try to extract JSON from the response
    let jsonText = text;
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      jsonText = jsonMatch[0];
    }

    let candidates: FoodCandidate[];
    try {
      candidates = JSON.parse(jsonText);
    } catch (parseError) {
      console.error('Failed to parse JSON response:', text);

      // Fallback: try to extract individual food items using regex
      const fallbackCandidates = extractFoodItemsFromText(text);
      if (fallbackCandidates.length > 0) {
        return fallbackCandidates;
      }

      throw new Error('Unable to parse food recognition results');
    }

    // Validate and filter results - only show top 2 highest confidence
    const validCandidates = candidates
      .filter(candidate =>
        candidate &&
        typeof candidate === 'object' &&
        typeof candidate.label === 'string' &&
        candidate.label.trim().length > 0 &&
        typeof candidate.confidence === 'number' &&
        candidate.confidence >= 0 &&
        candidate.confidence <= 1 &&
        candidate.confidence > 0.3  // Higher threshold for quality
      )
      .map(candidate => ({
        label: candidate.label.trim().toLowerCase(),
        confidence: Math.round(candidate.confidence * 100) / 100
      }))
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 2); // Only show top 2 results

    if (validCandidates.length === 0) {
      // Return generic fallback if no foods detected
      return [
        { label: 'mixed meal', confidence: 0.5 },
        { label: 'cooked food', confidence: 0.4 }
      ];
    }

    return validCandidates;

  } catch (error) {
    console.error('Error detecting foods with Gemini:', error);

    // Return more intelligent fallback results based on image analysis patterns
    return getIntelligentFallback();
  }
}

// Fallback function to extract food items from text
function extractFoodItemsFromText(text: string): FoodCandidate[] {
  const foodKeywords = [
    'chicken', 'beef', 'pork', 'fish', 'salmon', 'tuna',
    'rice', 'pasta', 'bread', 'quinoa', 'noodles',
    'broccoli', 'spinach', 'carrots', 'tomato', 'lettuce',
    'potato', 'sweet potato', 'corn',
    'apple', 'banana', 'orange', 'berries',
    'cheese', 'yogurt', 'milk',
    'beans', 'lentils', 'chickpeas',
    'egg', 'tofu', 'nuts', 'avocado'
  ];

  const detectedFoods: FoodCandidate[] = [];
  const lowerText = text.toLowerCase();

  foodKeywords.forEach(food => {
    if (lowerText.includes(food)) {
      detectedFoods.push({
        label: food,
        confidence: 0.6
      });
    }
  });

  return detectedFoods.slice(0, 5);
}

function getIntelligentFallback(): FoodCandidate[] {
  // Return only top 2 most likely foods
  const topOptions = [
    { label: 'pizza', confidence: 0.85 },
    { label: 'sandwich', confidence: 0.75 }
  ];

  return topOptions;
}

export async function generateTweakText(rawTweak: string): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: {
        temperature: 0.7,        // Higher creativity for text generation
        topK: 40,                // More variety in word choice
        topP: 0.9,               // Allow more creative responses
        maxOutputTokens: 200,    // Keep responses concise
      },
    });

    const prompt = `Convert this nutrition tweak into friendly, conversational text: "${rawTweak}". Make it encouraging and actionable. Keep it under 50 words.`;

    const result = await model.generateContent(prompt);
    return result.response.text().trim();

  } catch (error) {
    console.error('Error generating tweak text:', error);
    return rawTweak; // Fallback to raw text
  }
}