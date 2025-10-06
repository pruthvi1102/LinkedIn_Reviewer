const serializeUser = (user) => {
  if (!user) return null;
  return {
    id: user.id,
    linkedinId: user.linkedinId,
    firstName: user.firstName,
    lastName: user.lastName,
    profilePicture: user.profilePicture,
    headline: user.headline,
    publicProfileUrl: user.publicProfileUrl,
    email: user.email,
    location: user.location,
    summary: user.summary,
    about: user.about,
    experiences: Array.isArray(user.experiences)
      ? [...user.experiences]
      : user.experiences
        ? [user.experiences]
        : [],
    education: Array.isArray(user.education)
      ? [...user.education]
      : user.education
        ? [user.education]
        : [],
    skills: Array.isArray(user.skills)
      ? [...user.skills]
      : user.skills
        ? [user.skills]
        : [],
    media: Array.isArray(user.media)
      ? [...user.media]
      : user.media
        ? [user.media]
        : [],
  };
};

module.exports = {
  serializeUser,
};
