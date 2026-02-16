
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const geminiService = {
  async improveCaption(caption: string): Promise<string> {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `You are a social media expert. Improve this post caption to be more engaging and add relevant emojis if missing. Keep it concise. Original: "${caption}"`,
      });
      return response.text || caption;
    } catch (error) {
      console.error('Error improving caption:', error);
      return caption;
    }
  },

  async suggestComment(postContent: string): Promise<string> {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Given this social media post content: "${postContent}", suggest a short, friendly, and relevant comment.`,
      });
      return response.text || "That's cool!";
    } catch (error) {
      console.error('Error suggesting comment:', error);
      return "Nice post!";
    }
  }
};
