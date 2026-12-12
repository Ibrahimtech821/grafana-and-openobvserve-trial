import { context, trace, metrics, propagation, logs, SeverityNumber } from '@opentelemetry/api';
import { W3CTraceContextPropagator } from '@opentelemetry/core';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { ATTR_SERVICE_NAME } from '@opentelemetry/semantic-conventions';

// 1. TRACES (Tempo)
import { TracerProvider, BatchSpanProcessor, StackContextManager } from '@opentelemetry/sdk-trace';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { FetchInstrumentation } from '@opentelemetry/browser-instrumentation/experimental/fetch';
import { DocumentLoadInstrumentation } from '@opentelemetry/browser-instrumentation/experimental/document-load';

// 2. METRICS (Prometheus)
import { MeterProvider, PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-http';

// 3. LOGS (Loki)
import { LoggerProvider, BatchLogRecordProcessor } from '@opentelemetry/sdk-logs';
import { OTLPLogExporter } from '@opentelemetry/exporter-logs-otlp-http';
import { ErrorsInstrumentation } from '@opentelemetry/browser-instrumentation/experimental/errors';
import { UserActionInstrumentation } from '@opentelemetry/browser-instrumentation/experimental/user-action';

import { onLCP, onINP, onCLS } from 'web-vitals';

const resource = resourceFromAttributes({
  [ATTR_SERVICE_NAME]: 'task-manager-frontend',
});

// --- SETUP 1: TRACES -> TEMPO (/v1/traces) ---
const tracerProvider = new TracerProvider({
  resource,
  spanProcessors: [
    new BatchSpanProcessor({
      exporter: new OTLPTraceExporter({ url: '/v1/traces' }),
    }),
  ],
});
trace.setGlobalTracerProvider(tracerProvider);
context.setGlobalContextManager(new StackContextManager().enable());
propagation.setGlobalPropagator(new W3CTraceContextPropagator());

// --- SETUP 2: METRICS -> PROMETHEUS (/v1/metrics) ---
const meterProvider = new MeterProvider({
  resource,
  readers: [
    new PeriodicExportingMetricReader({
      exporter: new OTLPMetricExporter({ url: '/v1/metrics' }),
      exportIntervalMillis: 5000,
    }),
  ],
});
metrics.setGlobalMeterProvider(meterProvider);

// --- SETUP 3: LOGS -> LOKI (/v1/logs) ---
const loggerProvider = new LoggerProvider({
  resource,
  processors: [
    new BatchLogRecordProcessor({
      exporter: new OTLPLogExporter({ url: '/v1/logs' }),
    }),
  ],
});
logs.setGlobalLoggerProvider(loggerProvider);

// --- AUTO-INSTRUMENTATIONS (Traces + Logs) ---
new DocumentLoadInstrumentation().enable();
new FetchInstrumentation({
  propagateTraceHeaderCorsUrls: [/http:\/\/(localhost|127\.0\.0\.1):8000\/.*/],
}).enable();
new UserActionInstrumentation().enable();
new ErrorsInstrumentation().enable();

// --- CUSTOM FRONTEND METRICS & LOGS ---
const meter = metrics.getMeter('task-manager-frontend-meter');
const logger = logs.getLogger('task-manager-frontend-logger');

const pageViewCounter = meter.createCounter('frontend_page_views_total', {
  description: 'Total frontend page loads',
});
const clickCounter = meter.createCounter('frontend_clicks_total', {
  description: 'Total UI button clicks',
});
const webVitalHistogram = meter.createHistogram('frontend_web_vital_value', {
  description: 'Core Web Vitals measurements (LCP, INP, CLS)',
});

pageViewCounter.add(1, { page: window.location.pathname });
logger.emit({
  severityNumber: SeverityNumber.INFO,
  severityText: 'INFO',
  body: `Frontend loaded on ${window.location.pathname}`,
});

document.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (btn) {
    clickCounter.add(1, { button_text: btn.innerText.trim() || 'unnamed' });
  }
});

function recordWebVital(metric) {
  webVitalHistogram.record(metric.value, {
    metric_name: metric.name,
    rating: metric.rating,
  });
}
onLCP(recordWebVital);
onINP(recordWebVital);
onCLS(recordWebVital);