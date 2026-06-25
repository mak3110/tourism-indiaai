$port = 8000
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()
Write-Host "Server started on http://localhost:$port/"
$basePath = "c:\Users\abc\OneDrive\Desktop\slayy 67667"

while ($listener.IsListening) {
    try {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        $rawUrl = $request.RawUrl
        # Default to index.html
        if ($rawUrl -eq "/" -or $rawUrl -eq "") {
            $urlPath = "/index.html"
        } else {
            $urlPath = $rawUrl
        }

        # Remove query string if any
        $urlPath = $urlPath.Split('?')[0]
        # Unescape URL
        $urlPath = [uri]::UnescapeDataString($urlPath)
        # Combine paths
        $fullPath = [System.IO.Path]::Combine($basePath, $urlPath.TrimStart('/'))

        if (Test-Path $fullPath -PathType Leaf) {
            $ext = [System.IO.Path]::GetExtension($fullPath).ToLower()
            switch ($ext) {
                ".html" { $contentType = "text/html; charset=utf-8" }
                ".css"  { $contentType = "text/css; charset=utf-8" }
                ".js"   { $contentType = "application/javascript; charset=utf-8" }
                ".pptx" { $contentType = "application/vnd.openxmlformats-officedocument.presentationml.presentation" }
                default { $contentType = "application/octet-stream" }
            }
            $response.ContentType = $contentType
            $bytes = [System.IO.File]::ReadAllBytes($fullPath)
            $response.ContentLength64 = $bytes.Length
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            $response.StatusCode = 404
            $response.ContentType = "text/plain"
            $bytes = [System.Text.Encoding]::UTF8.GetBytes("File not found: $urlPath")
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
        }
        $response.Close()
    } catch {
        Write-Host "Error handling request: $_"
    }
}
