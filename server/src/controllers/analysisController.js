const { User } = require('../models');
const { serializeUser } = require('../utils/userSerializer');
const { analyzeProfileWithLLM } = require('../utils/llmClient');

const buildProfilePayload = (user) => ({
  headline: user.headline,
  photo: user.profilePicture,
  about: user.about || user.summary,
  summary: user.summary,
  experiences: user.experiences,
  education: user.education,
  skills: user.skills,
  media: user.media,
  location: user.location,
  email: user.email,
  publicProfileUrl: user.publicProfileUrl,
});

const analyzeProfile = async (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  try {
    const user = await User.findByPk(req.session.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const serialized = serializeUser(user);
    const profilePayload = buildProfilePayload(serialized);

    try {
      const analysis = await analyzeProfileWithLLM(profilePayload);
      return res.json({
        profile: profilePayload,
        analysis,
      });
    } catch (err) {
      if (err.code === 'LLM_CONFIG_MISSING') {
        return res.status(503).json({
          message: 'Profile analysis is not configured. Provide an OpenAI API key to enable this feature.',
        });
      }

      if (err.code === 'LLM_PARSE_ERROR') {
        return res.status(502).json({
          message: 'Unable to interpret LLM response',
          raw: err.raw,
        });
      }

      if (err.code === 'LLM_RATE_LIMIT') {
        return res.status(429).json({
          message: 'OpenAI rate limit reached. Please wait a moment before trying again.',
        });
      }

      if (err.code === 'LLM_AUTH_ERROR') {
        return res.status(401).json({
          message: 'OpenAI rejected the request. Check that your API key is valid and has sufficient quota.',
        });
      }

      if (err.code === 'LLM_PROVIDER_UNSUPPORTED') {
        return res.status(500).json({
          message: err.message,
        });
      }

      if (err.code === 'LLM_CONNECTION_ERROR') {
        return res.status(502).json({
          message: 'Unable to reach the configured LLM provider. Make sure the service is running and reachable.',
        });
      }

      throw err;
    }
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  analyzeProfile,
};
