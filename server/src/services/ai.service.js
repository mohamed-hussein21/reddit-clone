import { GoogleGenAI } from '@google/genai';
import Post from '../models/Post.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { checkCommunityAccess } from './community.service.js';

// Gemini client (the API key stays on the server, never sent to the browser)
const ai = new GoogleGenAI({ apiKey: env.geminiKey });

// If the first model is busy, try the next one
const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.1-flash-lite'];

const generateSummary = async (prompt) => {
  for (const model of MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
      });

      return response.text?.trim();
    } catch (error) {
      console.error(`Gemini error (${model}):`, error.message);
    }
  }

  throw new ApiError(502, 'AI service is unavailable, try again later');
};

export const summarizePost = async (postId, userId) => {
  // 1) Find the post (ignore deleted / removed posts)
  const post = await Post.findOne({
    _id: postId,
    isDeleted: false,
    isRemoved: false,
  });

  if (!post) {
    throw new ApiError(404, 'Post not found');
  }

  // 2) Private communities: only members can read (or summarize) their posts.
  //    This runs BEFORE the cache, so a saved summary can't leak either.
  await checkCommunityAccess(userId, post.community);

  // 3) Cache: if we already summarized this post, return the saved summary
  if (post.aiSummary) {
    return { summary: post.aiSummary, cached: true };
  }

  // 4) Short posts don't need a summary
  if (!post.body || post.body.trim().length < 50) {
    throw new ApiError(400, 'Post is too short to summarize');
  }

  // 5) Ask Gemini
  const prompt =
    'Summarize the following Reddit post in 2-3 short sentences. ' +
    'Write the summary in the SAME language the post is written in ' +
    '(an English post gets an English summary, an Arabic post gets an Arabic summary). ' +
    'Return only the summary, with no introduction.\n\n' +
    `Title: ${post.title}\n\n${post.body}`;

  const summary = await generateSummary(prompt);

  if (!summary) {
    throw new ApiError(502, 'AI returned an empty summary');
  }

  // 6) Save it so the next request is instant and free
  post.aiSummary = summary;
  await post.save({ timestamps: false });

  return { summary, cached: false };
};

// Marketplace AI Search

function buildProductPrompt(userPrompt) {

    const prompt =
        'Understand the user product search request. ' +
        'Understand Arabic, English and Franco Arabic. ' +
        'Extract only the following filters:\n\n' +
        'q: product keyword in English, even if the user writes in Arabic or Franco Arabic.\n' +
        'minPrice: minimum price\n' +
        'maxPrice: maximum price\n' +
        'category: electronics, books, clothing, cars, other\n' +
        'For car searches use category cars. Only set q if a specific make or model is given, using just that make or model.\n' +
        'condition: new, like-new, used\n\n' +
        'Prices must be numbers in EGP. ' +
        'Convert 20k to 20000. ' +
        'Do not invent missing filters. ' +
        'Return only a JSON object without markdown. ' +
        'Return {} if no valid filters are found.\n\n' +
        `User request: ${userPrompt}`;

    return prompt;
}

export async function extractProductFilters(userPrompt) {

    const prompt = buildProductPrompt(userPrompt);

    const response = await generateSummary(prompt);

    if (!response)
        throw new ApiError(502, 'AI returned an empty response');

    try {
        return JSON.parse(response);
    } catch {
        throw new ApiError(502, 'Invalid AI response');
    }
}
