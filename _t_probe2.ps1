foreach ($p in @(8081,8082,8083)) {
    Write-Host "========== PORT $p /backend/ =========="
    $html = curl.exe -sL "http://127.0.0.1:$p/backend/"
    if ($html -and $html.Length -gt 0) {
        Write-Host "len=$($html.Length)"
        if ($html -match 'id="app"') { Write-Host "  HAS <div id=app> (Vue mount OK)" }
        if ($html -match 'app\.[0-9a-f]+\.js') { Write-Host "  HAS app.<hash>.js reference (framework loaded)" }
        if ($html -match 'layui') { Write-Host "  HAS layui" }
        # print first 200 chars
        Write-Host "  HEAD: $($html.Substring(0,[Math]::Min(200,$html.Length)))"
    } else {
        Write-Host "  empty"
    }
}
