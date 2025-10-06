const axios = require('axios');
const crypto = require('crypto');
const {
  linkedinClientId,
  linkedinClientSecret,
  linkedinRedirectUri,
  linkedinScopes,
} = require('../config/env');

const LINKEDIN_AUTH_URL = 'https://www.linkedin.com/oauth/v2/authorization';
const LINKEDIN_TOKEN_URL = 'https://www.linkedin.com/oauth/v2/accessToken';
const LINKEDIN_ME_URL = 'https://api.linkedin.com/v2/me';
const LINKEDIN_EMAIL_URL = 'https://api.linkedin.com/v2/emailAddress?q=members&projection=(elements*(handle~))';
const LINKEDIN_USERINFO_URL = 'https://api.linkedin.com/v2/userinfo';

const buildQueryString = (params) =>
  Object.entries(params)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');

const getAuthorizationUrl = (state, scope = linkedinScopes) => {
  const query = buildQueryString({
    response_type: 'code',
    client_id: linkedinClientId,
    redirect_uri: linkedinRedirectUri,
    scope: scope.join(' '),
    state,
  });
  return `${LINKEDIN_AUTH_URL}?${query}`;
};

const exchangeCodeForToken = async (code) => {
  const body = buildQueryString({
    grant_type: 'authorization_code',
    code,
    redirect_uri: linkedinRedirectUri,
    client_id: linkedinClientId,
    client_secret: linkedinClientSecret,
  });

  const { data } = await axios.post(LINKEDIN_TOKEN_URL, body, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });

  return data.access_token;
};

const fetchLinkedInProfile = async (accessToken) => {
  const headers = { Authorization: `Bearer ${accessToken}` };

  const profileProjection = 'id,localizedFirstName,localizedLastName,localizedHeadline,vanityName,profilePicture(displayImage~:playableStreams)';
  const profileUrl = `${LINKEDIN_ME_URL}?projection=(${profileProjection})`;

  const [{ data: userInfo }, { data: profile }, { data: emailData }] = await Promise.all([
    axios.get(LINKEDIN_USERINFO_URL, { headers }).catch(() => ({ data: null })),
    axios.get(profileUrl, { headers }).catch(() => ({ data: null })),
    axios.get(LINKEDIN_EMAIL_URL, { headers }).catch(() => ({ data: null })),
  ]);

  let profilePicture = userInfo?.picture || null;
  const imageData = profile?.profilePicture?.['displayImage~']?.elements || [];
  if (!profilePicture && imageData.length) {
    const largestImage = imageData.reduce((prev, current) => {
      const prevSize = prev.data?.['com.linkedin.digitalmedia.mediaartifact.StillImage']?.storageSize || 0;
      const currentSize = current.data?.['com.linkedin.digitalmedia.mediaartifact.StillImage']?.storageSize || 0;
      return currentSize > prevSize ? current : prev;
    });
    profilePicture = largestImage?.identifiers?.[0]?.identifier || null;
  }

  const email = userInfo?.email || emailData?.elements?.[0]?.['handle~']?.emailAddress || null;
  const vanityName = profile?.vanityName || null;

  return {
    linkedinId: userInfo?.sub || profile?.id || null,
    firstName: userInfo?.given_name || profile?.localizedFirstName || null,
    lastName: userInfo?.family_name || profile?.localizedLastName || null,
    headline: profile?.localizedHeadline || null,
    profilePicture,
    email,
    publicProfileUrl: vanityName ? `https://www.linkedin.com/in/${vanityName}` : null,
  };
};

const generateStateToken = () => crypto.randomBytes(16).toString('hex');

module.exports = {
  getAuthorizationUrl,
  exchangeCodeForToken,
  fetchLinkedInProfile,
  generateStateToken,
};
