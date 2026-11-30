// Turns Supabase auth errors into messages a creator can act on.

export const isNetworkError = (error) =>
  Boolean(error) &&
  (error.name === 'AuthRetryableFetchError' ||
    error.status === 0 ||
    /failed to fetch|network|load failed|fetch failed/i.test(error.message || ''));

export function friendlyAuthError(error) {
  if (!error) return '';
  const message = error.message || '';

  if (isNetworkError(error)) {
    return 'We can’t reach Stratos right now. Check your internet connection and try again in a few minutes.';
  }
  if (/invalid login credentials/i.test(message)) {
    return 'That email and password don’t match. Please check them and try again.';
  }
  if (/email not confirmed/i.test(message)) {
    return 'Please confirm your email first. Check your inbox (and spam folder) for the link we sent.';
  }
  if (/already registered|already been registered/i.test(message)) {
    return 'There’s already an account with this email. Log in instead.';
  }
  if (/rate limit|too many requests/i.test(message)) {
    return 'Too many attempts. Please wait a minute and try again.';
  }
  return message || 'Something went wrong. Please try again.';
}
