export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:4242',
  // Replace with your Stripe test publishable key, e.g. pk_test_...
  stripePublishableKey: 'pk_test_replace_me',
  // Timeout (ms) to wait for PX script before failing app bootstrap
  pxTimeoutMs: 8000
};
