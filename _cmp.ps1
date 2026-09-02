$old = 'D:/repos/dzyjzj.com'
$new = 'd:/cs/test.dzyjzj.com/test.dzyjzj.com'
$o = Get-ChildItem $old -Recurse -Include *.php | ForEach-Object { $_.FullName.Substring($old.Length) } | Sort-Object
$n = Get-ChildItem $new -Recurse -Include *.php | ForEach-Object { $_.FullName.Substring($new.Length) } | Sort-Object
Write-Host '=== ONLY IN OLD (potential gaps) ==='
Compare-Object $o $n | Where-Object { $_.SideIndicator -eq '<=' } | ForEach-Object { $_.InputObject }
Write-Host '=== ONLY IN NEW (additions) ==='
Compare-Object $o $n | Where-Object { $_.SideIndicator -eq '=>' } | ForEach-Object { $_.InputObject }
