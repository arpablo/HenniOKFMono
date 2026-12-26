/**
 * The health check of the image docker/Dockerfile.converters: asks the
 * service in this container for its list of bundles, as the viewer does. It
 * ends with 1 when the service does not answer or has nothing to deliver.
 */

/* global AbortSignal, console, fetch, process */

const { OKF_PRODUCER_TOKEN: token } = process.env;

try {
  const response = await fetch("http://127.0.0.1:3390/okf/bundles", {
    headers: token ? { authorization: `Bearer ${token.trim()}` } : {},
    signal: AbortSignal.timeout(12_000),
  });
  console.log(`${response.status} ${(await response.text()).slice(0, 200).trim()}`);
  process.exitCode = response.ok ? 0 : 1;
} catch (error) {
  console.log(`No answer: ${error.cause?.code ?? error.message}`);
  process.exitCode = 1;
}
