const { User } = require('../models');
const {
  getAuthorizationUrl,
  exchangeCodeForToken,
  fetchLinkedInProfile,
  generateStateToken,
} = require('../utils/linkedin');
const { clientBaseUrl } = require('../config/env');
const { serializeUser } = require('../utils/userSerializer');

const startLinkedInAuth = (req, res) => {
  const state = generateStateToken();
  req.session.linkedinState = state;
  const authUrl = getAuthorizationUrl(state);
  res.redirect(authUrl);
};

const linkedinCallback = async (req, res, next) => {
  const { code, state, error, error_description: errorDescription } = req.query;

  if (error) {
    return res.redirect(`${clientBaseUrl}/auth/error?message=${encodeURIComponent(errorDescription || 'LinkedIn authorization failed')}`);
  }

  if (!code || !state) {
    return res.redirect(`${clientBaseUrl}/auth/error?message=Missing%20authorization%20code%20or%20state`);
  }

  if (state !== req.session.linkedinState) {
    return res.redirect(`${clientBaseUrl}/auth/error?message=State%20mismatch`);
  }

  try {
    delete req.session.linkedinState;

    const accessToken = await exchangeCodeForToken(code);
    const profile = await fetchLinkedInProfile(accessToken);

    if (!profile.linkedinId) {
      return res.redirect(`${clientBaseUrl}/auth/error?message=Unable%20to%20fetch%20LinkedIn%20profile`);
    }

    const [user, created] = await User.findOrCreate({
      where: { linkedinId: profile.linkedinId },
      defaults: profile,
    });

    if (!created) {
      await user.update(profile);
    }

    await user.reload();

    const sessionUser = serializeUser(user);

    req.session.userId = user.id;
    req.session.profile = sessionUser;
    req.session.accessToken = accessToken;

    return res.redirect(`${clientBaseUrl}/profile`);
  } catch (err) {
    return next(err);
  }
};

const getCurrentSession = async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  const user = await User.findByPk(req.session.userId);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  return res.json({
    user: serializeUser(user),
  });
};

const logout = (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.status(204).send();
  });
};

module.exports = {
  startLinkedInAuth,
  linkedinCallback,
  getCurrentSession,
  logout,
};
