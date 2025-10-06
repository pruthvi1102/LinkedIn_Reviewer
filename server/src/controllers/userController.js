const { User } = require('../models');
const { serializeUser } = require('../utils/userSerializer');

const updateMe = async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  const {
    headline,
    publicProfileUrl,
    email,
    location,
    summary,
    about,
    experiences,
    education,
    skills,
    media,
  } = req.body;

  const user = await User.findByPk(req.session.userId);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  user.headline = headline ?? user.headline;
  user.publicProfileUrl = publicProfileUrl ?? user.publicProfileUrl;
  user.email = email ?? user.email;
  user.location = location ?? user.location;
  user.summary = summary ?? user.summary;
  user.about = about ?? user.about;

  const normalizeArray = (value, fallback = []) => {
    if (value === undefined) return Array.isArray(fallback) ? [...fallback] : [];
    if (Array.isArray(value)) return value;
    if (typeof value === 'string' && value.trim()) {
      try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed : Array.isArray(fallback) ? [...fallback] : [];
      } catch (err) {
        return Array.isArray(fallback) ? [...fallback] : [];
      }
    }
    return Array.isArray(fallback) ? [...fallback] : [];
  };

  user.experiences = normalizeArray(experiences, user.experiences || []);
  user.education = normalizeArray(education, user.education || []);
  user.skills = normalizeArray(skills, user.skills || []);
  user.media = normalizeArray(media, user.media || []);

  await user.save();

  const sessionUser = serializeUser(user);
  req.session.profile = sessionUser;

  return res.json({ user: sessionUser });
};

module.exports = {
  updateMe,
};
