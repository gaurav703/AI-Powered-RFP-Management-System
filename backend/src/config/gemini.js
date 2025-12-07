import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Gemini client with API key from environment
const apiKey = process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY;

if (!apiKey) {
    console.warn('⚠️  No GEMINI_API_KEY found in environment variables');
}

const genAI = new GoogleGenerativeAI(apiKey);

console.log('✅ Gemini AI initialized with API key:', apiKey ? `${apiKey.substring(0, 20)}...` : 'MISSING');

export default genAI;
