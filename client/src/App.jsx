import { useEffect, useMemo, useState } from 'react';
import './App.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

const emptyUser = {
  firstName: '',
  lastName: '',
  profilePicture: '',
  headline: '',
  publicProfileUrl: '',
  email: '',
  location: '',
  summary: '',
  about: '',
  experiences: [],
  education: [],
  skills: [],
  media: [],
};

const normalizeUser = (raw = {}) => {
  const normalized = {
    ...emptyUser,
    ...raw,
  };

  const toArray = (value) => {
    if (!value) return [];
    return Array.isArray(value) ? value : [];
  };

  normalized.experiences = toArray(raw.experiences);
  normalized.education = toArray(raw.education);
  normalized.skills = toArray(raw.skills);
  normalized.media = toArray(raw.media);

  normalized.summary = raw.summary ?? '';
  normalized.about = raw.about ?? '';

  return normalized;
};

const EXPERIENCE_TEMPLATE = {
  title: '',
  company: '',
  startDate: '',
  endDate: '',
  description: '',
};

const EDUCATION_TEMPLATE = {
  school: '',
  degree: '',
  fieldOfStudy: '',
  startYear: '',
  endYear: '',
};

const MEDIA_TEMPLATE = {
  title: '',
  url: '',
};

function AnalysisSummary({ analysis, status, error, onAnalyze, disabled }) {
  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">AI profile analysis</h2>
            <p className="text-sm text-slate-600">
              Evaluate your profile for clarity, tone, and recruiter appeal.
            </p>
          </div>
          <button
            type="button"
            onClick={onAnalyze}
            disabled={disabled || status === 'loading'}
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === 'loading' ? 'Analysing...' : 'Run analysis'}
          </button>
        </div>
        {status === 'error' && error ? (
          <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </p>
        ) : null}
      </div>

      {status === 'loading' ? (
        <div className="flex items-center gap-3 text-sm text-slate-600">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-violet-500" />
          Generating insights...
        </div>
      ) : null}

      {analysis ? (
        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Section feedback
            </h3>
            <dl className="mt-3 grid gap-3 md:grid-cols-2">
              {Object.entries(analysis.feedback || {}).map(([section, feedback]) => (
                <div key={section} className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                  <dt className="font-semibold capitalize text-slate-900">{section}</dt>
                  <dd className="mt-1 whitespace-pre-line">{feedback}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Suggestions</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              {(analysis.suggestions || []).map((suggestion, index) => (
                <li key={index} className="rounded-lg border border-slate-200 bg-white px-4 py-3 shadow-sm">
                  {suggestion}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-3 rounded-xl bg-violet-50 p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-violet-700">Overall profile score</span>
              <span className="text-2xl font-semibold text-violet-900">{analysis.overallScore ?? '—'}</span>
            </div>
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-violet-600">Improvement roadmap</h3>
              <ol className="mt-3 space-y-2 text-sm text-violet-900">
                {(analysis.improvementRoadmap || []).map((item, index) => (
                  <li key={index} className="rounded-lg border border-violet-200 bg-white px-4 py-3 shadow-sm">
                    <div className="flex items-center justify-between text-xs uppercase tracking-wide text-violet-600">
                      <span>{item.title || `Step ${index + 1}`}</span>
                      <span className="font-semibold">{item.impact || '—'} impact</span>
                    </div>
                    <p className="mt-2 text-sm text-slate-700">{item.action}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function Avatar({ name, src }) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className="h-24 w-24 rounded-full border-4 border-white shadow-md"
      />
    );
  }

  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <div className="flex h-24 w-24 items-center justify-center rounded-full bg-sky-600 text-2xl font-semibold text-white shadow-md">
      {initials || '?'}
    </div>
  );
}

function Field({ label, name, value, onChange, placeholder, highlight }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-sm font-medium text-slate-700">
        {label}
        {highlight ? (
          <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
            Action needed
          </span>
        ) : null}
      </span>
      <input
        name={name}
        value={value ?? ''}
        onChange={onChange}
        placeholder={placeholder}
        className={`rounded-lg border px-4 py-2 text-sm shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 ${
          highlight ? 'border-amber-300 bg-amber-50/40' : 'border-slate-200 bg-white'
        }`}
      />
    </label>
  );
}

function TextAreaField({ label, name, value, onChange, placeholder, highlight }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-sm font-medium text-slate-700">
        {label}
        {highlight ? (
          <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
            Action needed
          </span>
        ) : null}
      </span>
      <textarea
        name={name}
        value={value ?? ''}
        onChange={onChange}
        placeholder={placeholder}
        rows={4}
        className={`rounded-lg border px-4 py-2 text-sm shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 ${
          highlight ? 'border-amber-300 bg-amber-50/40' : 'border-slate-200 bg-white'
        }`}
      />
    </label>
  );
}

function SectionHeader({ title, description, highlight }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
        {highlight ? (
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
            Action needed
          </span>
        ) : null}
      </div>
      {description ? <p className="text-sm text-slate-600">{description}</p> : null}
    </div>
  );
}

function ExperienceList({ experiences, onChange, onAdd, onRemove }) {
  return (
    <div className="space-y-4">
      {experiences.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
          No work experience yet. Add your most recent roles to showcase your impact.
        </p>
      ) : (
        experiences.map((experience, index) => (
          <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="grid gap-4 md:grid-cols-2">
              <Field
                label="Title"
                name="title"
                value={experience.title}
                onChange={(event) => onChange(index, 'title', event.target.value)}
                placeholder="e.g. Senior Product Manager"
              />
              <Field
                label="Company"
                name="company"
                value={experience.company}
                onChange={(event) => onChange(index, 'company', event.target.value)}
                placeholder="Company name"
              />
              <Field
                label="Start date"
                name="startDate"
                value={experience.startDate}
                onChange={(event) => onChange(index, 'startDate', event.target.value)}
                placeholder="Jan 2022"
              />
              <Field
                label="End date"
                name="endDate"
                value={experience.endDate}
                onChange={(event) => onChange(index, 'endDate', event.target.value)}
                placeholder="Present"
              />
            </div>
            <TextAreaField
              label="Key achievements"
              name="description"
              value={experience.description}
              onChange={(event) => onChange(index, 'description', event.target.value)}
              placeholder="Summarise responsibilities, results, or metrics."
            />
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={() => onRemove(index)}
                className="text-sm font-medium text-rose-600 transition hover:text-rose-700"
              >
                Remove role
              </button>
            </div>
          </div>
        ))
      )}
      <button
        type="button"
        onClick={onAdd}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-sky-400 hover:text-sky-600"
      >
        <span className="text-lg">＋</span>
        Add experience
      </button>
    </div>
  );
}

function EducationList({ education, onChange, onAdd, onRemove }) {
  return (
    <div className="space-y-4">
      {education.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
          Add your education history to highlight academic achievements.
        </p>
      ) : (
        education.map((item, index) => (
          <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="grid gap-4 md:grid-cols-2">
              <Field
                label="School"
                name="school"
                value={item.school}
                onChange={(event) => onChange(index, 'school', event.target.value)}
                placeholder="University name"
              />
              <Field
                label="Degree"
                name="degree"
                value={item.degree}
                onChange={(event) => onChange(index, 'degree', event.target.value)}
                placeholder="BSc, MBA, etc."
              />
              <Field
                label="Field of study"
                name="fieldOfStudy"
                value={item.fieldOfStudy}
                onChange={(event) => onChange(index, 'fieldOfStudy', event.target.value)}
                placeholder="Major"
              />
              <div className="grid grid-cols-2 gap-3">
                <Field
                  label="Start year"
                  name="startYear"
                  value={item.startYear}
                  onChange={(event) => onChange(index, 'startYear', event.target.value)}
                  placeholder="2018"
                />
                <Field
                  label="End year"
                  name="endYear"
                  value={item.endYear}
                  onChange={(event) => onChange(index, 'endYear', event.target.value)}
                  placeholder="2022"
                />
              </div>
            </div>
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={() => onRemove(index)}
                className="text-sm font-medium text-rose-600 transition hover:text-rose-700"
              >
                Remove education
              </button>
            </div>
          </div>
        ))
      )}
      <button
        type="button"
        onClick={onAdd}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-sky-400 hover:text-sky-600"
      >
        <span className="text-lg">＋</span>
        Add education
      </button>
    </div>
  );
}

function SkillsEditor({ skills, onAdd, onRemove }) {
  const [input, setInput] = useState('');

  const handleAdd = () => {
    const value = input.trim();
    if (value && !skills.includes(value)) {
      onAdd(value);
    }
    setInput('');
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              handleAdd();
            }
          }}
          placeholder="Add a skill and press Enter"
          className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
        />
        <button
          type="button"
          onClick={handleAdd}
          className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700"
        >
          Add
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {skills.length === 0 ? (
          <span className="text-sm text-slate-500">No skills added yet.</span>
        ) : (
          skills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-3 py-1 text-sm font-medium text-sky-700"
            >
              {skill}
              <button
                type="button"
                className="text-xs font-bold text-sky-600 hover:text-sky-800"
                onClick={() => onRemove(skill)}
              >
                ×
              </button>
            </span>
          ))
        )}
      </div>
    </div>
  );
}

function MediaList({ media, onChange, onAdd, onRemove }) {
  return (
    <div className="space-y-4">
      {media.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
          Attach links to portfolios, publications, or rich media to strengthen your profile.
        </p>
      ) : (
        media.map((item, index) => (
          <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <Field
              label="Title"
              name="title"
              value={item.title}
              onChange={(event) => onChange(index, 'title', event.target.value)}
              placeholder="Presentation, article, etc."
            />
            <Field
              label="URL"
              name="url"
              value={item.url}
              onChange={(event) => onChange(index, 'url', event.target.value)}
              placeholder="https://..."
            />
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={() => onRemove(index)}
                className="text-sm font-medium text-rose-600 transition hover:text-rose-700"
              >
                Remove media
              </button>
            </div>
          </div>
        ))
      )}
      <button
        type="button"
        onClick={onAdd}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-sky-400 hover:text-sky-600"
      >
        <span className="text-lg">＋</span>
        Add media
      </button>
    </div>
  );
}

function LoginCard({ message }) {
  return (
    <div className="mx-auto mt-20 max-w-md rounded-2xl bg-white p-8 shadow-xl">
      <h1 className="text-2xl font-semibold text-slate-900">Welcome</h1>
      <p className="mt-2 text-sm text-slate-600">
        Connect your LinkedIn account to quickly import your public profile details
        and keep them up to date.
      </p>
      {message ? (
        <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {message}
        </div>
      ) : null}
      <button
        type="button"
        onClick={() => {
          window.location.href = `${API_BASE_URL}/auth/linkedin`;
        }}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-5 w-5"
        >
          <path d="M4.98 3.5C4.98 4.88 3.86 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.5 8.5H4.5V24H.5V8.5zM8.5 8.5H12.25V10.34H12.31C12.74 9.51 13.87 8.62 15.54 8.62 19.18 8.62 20 10.85 20 14.08V24H16V14.97C16 13.12 15.96 10.78 13.55 10.78 11.1 10.78 10.75 12.77 10.75 14.84V24H6.75V8.5H8.5Z" />
        </svg>
        Sign in with LinkedIn
      </button>
    </div>
  );
}

function ProfileView({
  user,
  onChange,
  onSubmit,
  onExperienceChange,
  onAddExperience,
  onRemoveExperience,
  onEducationChange,
  onAddEducation,
  onRemoveEducation,
  onSkillAdd,
  onSkillRemove,
  onMediaChange,
  onAddMedia,
  onRemoveMedia,
  onAnalyze,
  analysis,
  analysisStatus,
  analysisError,
  saving,
  error,
  success,
}) {
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ') || 'LinkedIn Member';

  const missingFields = useMemo(
    () => ({
      headline: !user.headline,
      publicProfileUrl: !user.publicProfileUrl,
      email: !user.email,
      location: !user.location,
      summary: !user.summary,
      about: !user.about,
      experiences: !user.experiences || user.experiences.length === 0,
      education: !user.education || user.education.length === 0,
      skills: !user.skills || user.skills.length === 0,
      media: !user.media || user.media.length === 0,
    }),
    [user]
  );

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8 p-6">
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-sky-600 via-sky-500 to-cyan-500 p-6 shadow-xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <Avatar name={fullName} src={user.profilePicture} />
          <div className="text-white">
            <h1 className="text-3xl font-semibold">{fullName}</h1>
            <p className="mt-1 text-base text-sky-100">
              {user.headline || 'Add a headline so your profile stands out.'}
            </p>
            {user.publicProfileUrl ? (
              <a
                href={user.publicProfileUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-white/90 underline underline-offset-2 hover:text-white"
              >
                View on LinkedIn
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-4 w-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5M21 3h-6m0 0v6m0-6L10.5 13.5" />
                </svg>
              </a>
            ) : null}
          </div>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-10 rounded-2xl bg-white p-6 shadow-lg">
        <section className="grid gap-6 md:grid-cols-2">
          <SectionHeader
            title="Basic details"
            description="Review the essentials imported from LinkedIn."
          />
          <div />
          <Field
            label="Headline"
            name="headline"
            value={user.headline}
            onChange={onChange}
            placeholder="Add a short headline to describe your role"
            highlight={missingFields.headline}
          />
          <Field
            label="Public Profile URL"
            name="publicProfileUrl"
            value={user.publicProfileUrl}
            onChange={onChange}
            placeholder="https://www.linkedin.com/in/your-vanity-url"
            highlight={missingFields.publicProfileUrl}
          />
          <Field
            label="Email"
            name="email"
            value={user.email}
            onChange={onChange}
            placeholder="you@example.com"
            highlight={missingFields.email}
          />
          <Field
            label="Location"
            name="location"
            value={user.location}
            onChange={onChange}
            placeholder="City, Country"
            highlight={missingFields.location}
          />
          <TextAreaField
            label="Summary"
            name="summary"
            value={user.summary}
            onChange={onChange}
            placeholder="Tell us a bit more about your experience or goals"
            highlight={missingFields.summary}
          />
        </section>

        <section className="space-y-4">
          <SectionHeader
            title="About"
            description="Craft a narrative that explains your background and motivations."
            highlight={missingFields.about}
          />
          <TextAreaField
            label="About"
            name="about"
            value={user.about}
            onChange={onChange}
            placeholder="Share your story, working style, or what you're looking for next."
            highlight={missingFields.about}
          />
        </section>

        <section className="space-y-4">
          <SectionHeader
            title="Experience"
            description="Document your recent roles so we can analyse responsibilities and achievements."
            highlight={missingFields.experiences}
          />
          <ExperienceList
            experiences={user.experiences}
            onChange={onExperienceChange}
            onAdd={onAddExperience}
            onRemove={onRemoveExperience}
          />
        </section>

        <section className="space-y-4">
          <SectionHeader
            title="Education"
            description="Add your studies, certifications, or bootcamps."
            highlight={missingFields.education}
          />
          <EducationList
            education={user.education}
            onChange={onEducationChange}
            onAdd={onAddEducation}
            onRemove={onRemoveEducation}
          />
        </section>

        <section className="space-y-4">
          <SectionHeader
            title="Skills"
            description="List key competencies to help us tailor recommendations."
            highlight={missingFields.skills}
          />
          <SkillsEditor skills={user.skills} onAdd={onSkillAdd} onRemove={onSkillRemove} />
        </section>

        <section className="space-y-4">
          <SectionHeader
            title="Featured media"
            description="Link to work samples, portfolios, press, or other proof points."
            highlight={missingFields.media}
          />
          <MediaList
            media={user.media}
            onChange={onMediaChange}
            onAdd={onAddMedia}
            onRemove={onRemoveMedia}
          />
        </section>

        <div className="flex flex-col gap-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
          <p>
            Review your entries before saving. We will keep the session and database in sync so
            your information stays up to date for downstream analysis.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save profile'}
            </button>
            {error ? <span className="text-sm text-rose-600">{error}</span> : null}
            {success ? (
              <span className="text-sm text-emerald-600">Profile updated successfully.</span>
            ) : null}
          </div>
        </div>
      </form>

      <AnalysisSummary
        analysis={analysis}
        status={analysisStatus}
        error={analysisError}
        onAnalyze={onAnalyze}
        disabled={saving}
      />
    </div>
  );
}

function App() {
  const [status, setStatus] = useState('loading');
  const [user, setUser] = useState(emptyUser);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [authMessage, setAuthMessage] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [analysisStatus, setAnalysisStatus] = useState('idle');
  const [analysisError, setAnalysisError] = useState('');

  useEffect(() => {
    const url = new URL(window.location.href);
    const message = url.searchParams.get('message');
    if (message) {
      setAuthMessage(message);
      url.searchParams.delete('message');
      window.history.replaceState({}, '', url.toString());
    }

    const fetchProfile = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/auth/session`, {
          credentials: 'include',
        });

        if (response.status === 401) {
          setStatus('unauthenticated');
          return;
        }

        if (!response.ok) {
          throw new Error('Unable to fetch profile');
        }

        const data = await response.json();
        setUser(normalizeUser(data.user));
        setStatus('ready');
        setAnalysis(null);
        setAnalysisStatus('idle');
        setAnalysisError('');
      } catch (err) {
        console.error(err);
        setStatus('error');
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setSuccess(false);
    setUser((prev) => ({ ...prev, [name]: value }));
  };

  const updateListItem = (key, index, field, value, template) => {
    setSuccess(false);
    setUser((prev) => {
      const list = Array.isArray(prev[key]) ? [...prev[key]] : [];
      const current = { ...(list[index] ?? template) };
      current[field] = value;
      list[index] = current;
      return {
        ...prev,
        [key]: list,
      };
    });
  };

  const addListItem = (key, template) => {
    setSuccess(false);
    setUser((prev) => {
      const list = Array.isArray(prev[key]) ? [...prev[key]] : [];
      list.push({ ...template });
      return {
        ...prev,
        [key]: list,
      };
    });
  };

  const removeListItem = (key, index) => {
    setSuccess(false);
    setUser((prev) => {
      const list = Array.isArray(prev[key]) ? [...prev[key]] : [];
      list.splice(index, 1);
      return {
        ...prev,
        [key]: list,
      };
    });
  };

  const handleExperienceChange = (index, field, value) =>
    updateListItem('experiences', index, field, value, EXPERIENCE_TEMPLATE);
  const handleAddExperience = () => addListItem('experiences', EXPERIENCE_TEMPLATE);
  const handleRemoveExperience = (index) => removeListItem('experiences', index);

  const handleEducationChange = (index, field, value) =>
    updateListItem('education', index, field, value, EDUCATION_TEMPLATE);
  const handleAddEducation = () => addListItem('education', EDUCATION_TEMPLATE);
  const handleRemoveEducation = (index) => removeListItem('education', index);

  const handleMediaChange = (index, field, value) =>
    updateListItem('media', index, field, value, MEDIA_TEMPLATE);
  const handleAddMedia = () => addListItem('media', MEDIA_TEMPLATE);
  const handleRemoveMedia = (index) => removeListItem('media', index);

  const handleAddSkill = (skill) => {
    const trimmed = skill.trim();
    if (!trimmed) return;
    setSuccess(false);
    setUser((prev) => {
      const existing = new Set(Array.isArray(prev.skills) ? prev.skills : []);
      if (existing.has(trimmed)) {
        return prev;
      }
      return {
        ...prev,
        skills: [...existing, trimmed],
      };
    });
  };

  const handleRemoveSkill = (skill) => {
    setSuccess(false);
    setUser((prev) => ({
      ...prev,
      skills: (prev.skills || []).filter((entry) => entry !== skill),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess(false);
    setAnalysis(null);
    setAnalysisStatus('idle');
    setAnalysisError('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/users/me`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          headline: user.headline,
          publicProfileUrl: user.publicProfileUrl,
          email: user.email,
          location: user.location,
          summary: user.summary,
          about: user.about,
          experiences: user.experiences,
          education: user.education,
          skills: user.skills,
          media: user.media,
        }),
      });

      if (!response.ok) {
        throw new Error('Unable to update profile');
      }

      const data = await response.json();
      setUser(normalizeUser(data.user));
      setSuccess(true);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAnalyzeProfile = async () => {
    setAnalysisStatus('loading');
    setAnalysisError('');
    try {
      const response = await fetch(`${API_BASE_URL}/api/analysis/profile`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.status === 503) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || 'Profile analysis is not configured.');
      }

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        const message = data.message || 'Unable to analyse profile';
        throw new Error(message);
      }

      const data = await response.json();
      setAnalysis(data.analysis || null);
      setAnalysisStatus('ready');
    } catch (err) {
      console.error(err);
      setAnalysisStatus('error');
      setAnalysisError(err.message);
    }
  };

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="h-16 w-16 animate-spin rounded-full border-4 border-slate-300 border-t-sky-500" />
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="rounded-2xl bg-white p-8 text-center shadow-lg">
          <h1 className="text-xl font-semibold text-slate-900">Something went wrong</h1>
          <p className="mt-2 text-sm text-slate-600">
            We could not connect to the server. Please refresh the page or try again later.
          </p>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-100 via-slate-100 to-slate-200 p-4">
        <LoginCard message={authMessage} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-100 via-slate-100 to-slate-200">
      <div className="px-4 py-12 sm:px-6 lg:px-8">
        <ProfileView
          user={user}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onExperienceChange={handleExperienceChange}
          onAddExperience={handleAddExperience}
          onRemoveExperience={handleRemoveExperience}
          onEducationChange={handleEducationChange}
          onAddEducation={handleAddEducation}
          onRemoveEducation={handleRemoveEducation}
          onSkillAdd={handleAddSkill}
          onSkillRemove={handleRemoveSkill}
          onMediaChange={handleMediaChange}
          onAddMedia={handleAddMedia}
          onRemoveMedia={handleRemoveMedia}
          onAnalyze={handleAnalyzeProfile}
          analysis={analysis}
          analysisStatus={analysisStatus}
          analysisError={analysisError}
          saving={saving}
          error={error}
          success={success}
        />
      </div>
    </div>
  );
}

export default App;
