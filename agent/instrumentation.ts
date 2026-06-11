export function initOtel() {
  if (!process.env.OTEL_EXPORTER_OTLP_ENDPOINT) return;

  try {
    // Dynamically import OpenTelemetry packages only when needed
    const { NodeSDK } = require('@opentelemetry/sdk-node');
    const { OTLPTraceExporter } = require('@opentelemetry/exporter-trace-otlp-http');
    const { Resource } = require('@opentelemetry/resources');

    const sdk = new NodeSDK({
      resource: new Resource({
        'service.name': 'atlas',
      }),
      traceExporter: new OTLPTraceExporter({
        url: process.env.OTEL_EXPORTER_OTLP_ENDPOINT,
      }),
    });

    sdk.start();
  } catch (error) {
    // OpenTelemetry packages not available or initialization failed
    console.debug('OpenTelemetry initialization skipped:', error);
  }
}
