while ($true) {
    try {
        $out = (& ssh -o BatchMode=yes -o ConnectTimeout=10 boletea-vps '/usr/local/bin/ea-php83 /home/eladoracom/eladoraprint/artisan qa:reports list --status=pending' 2>$null | Out-String).Trim()
        if ($LASTEXITCODE -eq 0 -and $out -and $out -ne '[]' -and $out.StartsWith('[') -and $out.Contains('"id"')) {
            Write-Output $out
            exit 0
        }
    } catch {
        # ignore network blips
    }
    Start-Sleep -Seconds 20
}
