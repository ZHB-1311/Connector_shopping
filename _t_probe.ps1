foreach ($p in @(8081,8082,8083)) {
    Write-Host "========== PORT $p =========="
    try {
        $html = curl.exe -s "http://127.0.0.1:$p/backend/" 
        if ($html -and $html.Length -gt 0) {
            Write-Host "backend/ OK, len=$($html.Length)"
            if ($html -match 'layui|Login|login') { Write-Host "  contains login/layui markup" }
        } else { Write-Host "backend/ empty/redirect" }

        $cap = curl.exe -s "http://127.0.0.1:$p/admin/login/captcha" | ConvertFrom-Json
        if ($cap.code -eq 0) {
            $key = $cap.data.key
            $body = "username=admin&password=admin123&captcha=1&_skip_cap=1&key=$key"
            $resp = curl.exe -s -X POST "http://127.0.0.1:$p/admin/login/doLogin" -H "Content-Type: application/x-www-form-urlencoded" --data $body
            Write-Host "doLogin(admin/admin123): $resp"
        } else {
            Write-Host "captcha: code=$($cap.code) msg=$($cap.msg)"
        }
    } catch {
        Write-Host "ERR: $_"
    }
}
