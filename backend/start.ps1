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
$env:OTEL_LOGS_EXPORTER="otlp"
$env:OTEL_METRIC_EXPORT_INTERVAL="5000"
$env:OTEL_PYTHON_DISABLED_INSTRUMENTATIONS="click"

$envFile = Join-Path $PSScriptRoot ".env"
if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
        $line = $_.Trim()
        if ($line -and -not $line.StartsWith("#") -and $line.Contains("=")) {
            $name, $value = $line.Split("=", 2)
            $cleanName = $name.Trim()
            $cleanValue = $value.Trim().Trim('"').Trim("'")
            if ($cleanName -eq "OTEL_EXPORTER_OTLP_HEADERS") {
                if ($cleanValue -notmatch '^Authorization=') {
                    $cleanValue = "Authorization=$cleanValue"
                }
                $cleanValue = $cleanValue -replace '^(Authorization=)(?!Basic\b)', '${1}Basic '
                $cleanValue = $cleanValue -replace ' ', '%20'
            }
            [System.Environment]::SetEnvironmentVariable($cleanName, $cleanValue, "Process")
        }
    }
}

Write-Host "OTLP Endpoint: $env:OTEL_EXPORTER_OTLP_ENDPOINT | Auth header set: $([bool]$env:OTEL_EXPORTER_OTLP_HEADERS)"

try {
    opentelemetry-instrument uvicorn main:app --port 8000
}
finally {
    Free-Port8000
}