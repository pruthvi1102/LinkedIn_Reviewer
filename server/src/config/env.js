const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const required = (value, name) => {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

module.exports = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 4000,
  clientBaseUrl: required(process.env.CLIENT_BASE_URL, 'CLIENT_BASE_URL'),
  sessionSecret: required(process.env.SESSION_SECRET, 'SESSION_SECRET'),
  linkedinClientId: required(process.env.LINKEDIN_CLIENT_ID, 'LINKEDIN_CLIENT_ID'),
  linkedinClientSecret: required(process.env.LINKEDIN_CLIENT_SECRET, 'LINKEDIN_CLIENT_SECRET'),
  linkedinRedirectUri: required(process.env.LINKEDIN_REDIRECT_URI, 'LINKEDIN_REDIRECT_URI'),
  linkedinScopes: (process.env.LINKEDIN_SCOPES || 'openid profile email')
    .split(/\s+/)
    .filter(Boolean),
  databaseUrl: required(process.env.DATABASE_URL, 'DATABASE_URL'),
  openAiApiKey: process.env.OPENAI_API_KEY || '',
  openAiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  llmProvider:
    process.env.LLM_PROVIDER || (process.env.OPENAI_API_KEY ? 'openai' : 'ollama'),
  ollamaBaseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
  ollamaModel: process.env.OLLAMA_MODEL || 'llama3.1:8b',
};
