
import { GoogleGenAI, Type } from "@google/genai";
import { ReceiptAnalysis } from "../types";

const receiptSchema = {
    type: Type.OBJECT,
    properties: {
        receipt_id: { type: Type.STRING, description: "A unique identifier for this receipt analysis, like a UUID." },
        is_receipt: { type: Type.BOOLEAN, description: "True if the content represents a receipt, false otherwise." },
        detection_confidence: { type: Type.NUMBER, description: "Confidence score (0.0 to 1.0) for the is_receipt classification." },
        country: { type: Type.STRING, description: "ISO2 country code (e.g., 'IT', 'US', 'GB') detected from language, currency, or fiscal IDs." },
        country_confidence: { type: Type.NUMBER, description: "Confidence score (0.0 to 1.0) for the country classification." },
        receipt_type: { type: Type.STRING, description: "Classify as 'Fiscal', 'POS', 'Mixed', or 'Unknown'." },
        merchant_name: { type: Type.STRING, description: "The name of the merchant or store." },
        merchant_address: { type: Type.STRING, description: "The full address of the merchant." },
        date: { type: Type.STRING, description: "Date of the transaction in YYYY-MM-DD format." },
        time: { type: Type.STRING, description: "Time of the transaction in HH:MM format." },
        currency: { type: Type.STRING, description: "Currency symbol or ISO code (e.g., '€', 'USD')." },
        subtotal: { type: Type.NUMBER, description: "The subtotal amount before tax." },
        tax: { type: Type.NUMBER, description: "The total tax amount (VAT/IVA)." },
        total_amount: { type: Type.NUMBER, description: "The final total amount paid." },
        payment_method: { type: Type.STRING, description: "Method of payment (e.g., 'Cash', 'Card', 'Credit Card')." },
        card_last4: { type: Type.STRING, description: "The last 4 digits of the payment card, if visible." },
        fiscal_id: { type: Type.STRING, description: "Fiscal identifier like VAT number or Partita IVA." },
        contains_electronic_payment: { type: Type.BOOLEAN, description: "True if keywords 'electronic payment' or 'pagamento elettronico' are found." },
        electronic_payment_snippet: { type: Type.STRING, description: "A small snippet of text containing the electronic payment keyword." },
        notes: { type: Type.STRING, description: "Any other relevant notes or observations about the receipt." },
    },
    required: [
        "receipt_id", "is_receipt", "detection_confidence", "country", "country_confidence", "receipt_type",
        "merchant_name", "merchant_address", "date", "time", "currency", "subtotal", "tax", "total_amount",
        "payment_method", "card_last4", "fiscal_id", "contains_electronic_payment", "electronic_payment_snippet", "notes"
    ],
};

const schema = {
    type: Type.ARRAY,
    items: receiptSchema
};


export const analyzeReceipt = async (base64ImageData: string, mimeType: string): Promise<ReceiptAnalysis[]> => {
    // This is a placeholder for a real API key.
    // In a real application, this should be handled securely.
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        throw new Error("API_KEY environment variable not set.");
    }

    const ai = new GoogleGenAI({ apiKey });

    const imagePart = {
        inlineData: {
            data: base64ImageData,
            mimeType: mimeType,
        },
    };

    const textPart = {
        text: `Analyze the provided document (image or PDF), which could be in Italian or English and may contain one or more receipts. 
        For each distinct receipt you find, perform the following:
        1. Determine if it's a receipt with a confidence score. 
        2. Extract all specified fields.
        3. Classify the receipt type and country.
        4. Check for specific keywords ('electronic payment' or 'pagamento elettronico'). 
        5. Generate a unique ID for each analysis. 
        If a field is not present for a particular receipt, return null for that field. 
        Provide the response as a JSON array, where each object in the array represents one analyzed receipt and strictly follows the specified JSON object schema.
        If no receipts are found, return an empty array.`,
    };

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: { parts: [textPart, imagePart] },
            config: {
                responseMimeType: "application/json",
                responseSchema: schema,
            },
        });
        
        const jsonText = response.text.trim();
        const parsedJson = JSON.parse(jsonText);

        // Basic validation to ensure the parsed object is an array.
        if (!Array.isArray(parsedJson)) {
            // It might be a single object if the model is confident there is only one.
            // Let's wrap it in an array for consistency.
             if (parsedJson && typeof parsedJson.is_receipt !== 'undefined') {
                return [parsedJson as ReceiptAnalysis];
            }
            throw new Error("Invalid JSON structure received from API. Expected an array.");
        }

        return parsedJson as ReceiptAnalysis[];

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to analyze receipt. The AI model could not process the request.");
    }
};