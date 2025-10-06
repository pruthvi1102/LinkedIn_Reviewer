const axios = require('axios');
const {
  openAiApiKey,
  openAiModel,
  llmProvider,
  ollamaBaseUrl,
  ollamaModel,
} = require('../config/env');

const OPENAI_CHAT_COMPLETIONS_URL = 'https://api.openai.com/v1/chat/completions';

const systemPrompt = `You are an AI career advisor. Analyse LinkedIn profile content for quality, clarity, professional tone, and recruiter appeal. Respond with strict JSON using this shape:
{
  "feedback": {
    "headline": "...",
    "photo": "...",
    "about": "...",
    "experience": "...",
    "education": "...",
    "skills": "..."
  },
  "suggestions": ["..."],
  "overallScore": 0,
  "improvementRoadmap": [
    { "title": "...", "impact": "high|medium|low", "action": "..." }
  ]
}
`;

const normalizeJson = (raw) => {
  if (!raw) return null;
  const trimmed = raw.trim();
  const withoutFence = trimmed.replace(/^```json|```$/g, '').trim();
  try {
    return JSON.parse(withoutFence);
  } catch (err) {
    return null;
  }
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const MAX_RETRIES = 2;

const callOpenAi = async (messages, attempt = 0) => {
  if (!openAiApiKey) {
    const error = new Error('OpenAI API key not configured');
    error.code = 'LLM_CONFIG_MISSING';
    throw error;
  }

  try {
    const { data } = await axios.post(
      OPENAI_CHAT_COMPLETIONS_URL,
      {
        model: openAiModel,
        temperature: 0.6,
        messages,
      },
      {
        headers: {
          Authorization: `Bearer ${openAiApiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 20000,
      }
    );

    return data?.choices?.[0]?.message?.content;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      const status = err.response?.status;
      const message = err.response?.data?.error?.message || err.message || 'OpenAI request failed';

      if (status === 429 && attempt < MAX_RETRIES) {
        await sleep(1000 * (attempt + 1));
        return callOpenAi(messages, attempt + 1);
      }

      const error = new Error(message);
      if (status === 429) {
        error.code = 'LLM_RATE_LIMIT';
      } else if (status === 401 || status === 403) {
        error.code = 'LLM_AUTH_ERROR';
      } else {
        error.code = 'LLM_API_ERROR';
      }
      error.status = status;
      throw error;
    }

    throw err;
  }
};

const callOllama = async (messages) => {
  try {
    const { data } = await axios.post(
      `${ollamaBaseUrl.replace(/\/$/, '')}/api/chat`,
      {
        model: ollamaModel,
        stream: false,
        messages,
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 20000,
      }
    );

    return data?.message?.content;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      const status = err.response?.status;
      const message = err.response?.data?.error || err.message || 'Ollama request failed';
      const error = new Error(message);
      error.code = status ? 'LLM_API_ERROR' : 'LLM_CONNECTION_ERROR';
      error.status = status;
      throw error;
    }

    throw err;
  }
};

const analyzeProfileWithLLM = async (profileData) => {
  const messages = [
    { role: 'system', content: systemPrompt },
    {
      role: 'user',
      content: `Analyse the following LinkedIn profile data and respond with the requested JSON.\n\nProfile Data:\n${JSON.stringify(profileData, null, 2)}`,
    },
  ];

  let content;

  if (llmProvider === 'openai') {
    content = await callOpenAi(messages);
  } else if (llmProvider === 'ollama') {
    content = await callOllama(messages);
  } else {
    const error = new Error(`Unsupported LLM provider: ${llmProvider}`);
    error.code = 'LLM_PROVIDER_UNSUPPORTED';
    throw error;
  }

  const parsed = normalizeJson(content);

  if (!parsed) {
    const error = new Error('Unable to parse LLM response');
    error.code = 'LLM_PARSE_ERROR';
    error.raw = content;
    throw error;
  }

  return parsed;
};

module.exports = {
  analyzeProfileWithLLM,
};
