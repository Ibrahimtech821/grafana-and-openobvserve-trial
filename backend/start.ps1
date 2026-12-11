function Free-Port8000 {
    $conns = Get-NetTCPConnection -LocalPort 8000 -State Listen -ErrorAction SilentlyContinue
    foreach ($c in $conns) {
        Stop-Process -Id $c.OwningProcess -Force -ErrorAction SilentlyContinue
    }
}

Free-Port8000


$env:OTEL_SERVICE_NAME="task-manager-api"
$env:OTEL_EXPORTER_OTLP_ENDPOINT="http://localhost:4318"
$env:OTEL_EXPORTER_OTLP_PROTOCOL="http/protobuf"
$env:OTEL_PYTHON_LOG_CORRELATION="true"
$env:OTEL_LOGS_EXPORTER="console,otlp"

try {
    opentelemetry-instrument uvicorn main:app --port 8000
}
finally {
    Free-Port8000
}