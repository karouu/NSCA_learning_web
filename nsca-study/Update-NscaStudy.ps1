[CmdletBinding()]
param(
    [string]$RepoRoot = 'F:\NSCA学习web',
    [string]$BindAddress
)

$ErrorActionPreference = 'Stop'
$port = 2202

function Invoke-ProjectGit {
    & $git -c "safe.directory=$gitPath" -C $RepoRoot @args
    if ($LASTEXITCODE -ne 0) {
        throw "Git $($args[0]) failed (exit code $LASTEXITCODE)."
    }
}

function Get-SiteListener {
    $addressPattern = [regex]::Escape($BindAddress)
    $pattern = "^\s*TCP\s+(?:$addressPattern|0\.0\.0\.0|\[::\]):${port}\s+\S+\s+LISTENING\s+(\d+)\s*$"
    netstat.exe -ano -p tcp | Select-String -Pattern $pattern | ForEach-Object {
        [int]$_.Matches[0].Groups[1].Value
    } | Sort-Object -Unique
}

function Test-RunningSite([int]$ProcessId) {
    $process = Get-Process -Id $ProcessId
    if ($process.ProcessName -notmatch '^python(?:3(?:\.\d+)?)?$') {
        return $false
    }

    $details = Get-CimInstance Win32_Process -Filter "ProcessId = $ProcessId" -ErrorAction SilentlyContinue
    if ($details.CommandLine) {
        $absoluteEntry = [regex]::Escape($serverFile)
        return $details.CommandLine -match "\s(?:`"$absoluteEntry`"|$absoluteEntry|`"?serve\.py`"?)\s" -and
            $details.CommandLine -match "\s--port\s+$port(?:\s|$)"
    }

    # Windows can hide a process command line. Check the live homepage against this project.
    $download = [IO.Path]::GetTempFileName()
    try {
        & $curl --noproxy '*' --fail --silent --max-time 4 --output $download $url
        return ($LASTEXITCODE -eq 0) -and
            ((Get-FileHash -LiteralPath $download).Hash -eq (Get-FileHash -LiteralPath $homeFile).Hash)
    } finally {
        Remove-Item -LiteralPath $download -ErrorAction SilentlyContinue
    }
}

$lock = [Threading.Mutex]::new($false, 'Local\NscaStudyUpdateAndRestart2202')
$locked = $false
try {
    try {
        $locked = $lock.WaitOne(0)
    } catch [Threading.AbandonedMutexException] {
        $locked = $true
    }
    if (-not $locked) { throw 'An NSCA update is already running.' }

    $RepoRoot = (Resolve-Path -LiteralPath $RepoRoot).ProviderPath
    $gitPath = $RepoRoot.Replace('\', '/')
    $git = (Get-Command git.exe).Source
    $python = (Get-Command python.exe).Source
    $curl = (Get-Command curl.exe).Source
    $project = Join-Path $RepoRoot 'nsca-study'
    $serverFile = Join-Path $project 'serve.py'
    $homeFile = Join-Path $project 'dist\index.html'

    if (-not $BindAddress) {
        $adapters = [Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces() | Where-Object {
            $_.OperationalStatus -eq 'Up' -and $_.NetworkInterfaceType -in @('Wireless80211', 'Ethernet')
        } | Sort-Object @{ Expression = { $_.NetworkInterfaceType -ne 'Wireless80211' } }
        $BindAddress = $adapters | ForEach-Object {
            $config = $_.GetIPProperties()
            if ($config.GatewayAddresses.Address.AddressFamily -contains 'InterNetwork') {
                $config.UnicastAddresses.Address | Where-Object { $_.AddressFamily -eq 'InterNetwork' }
            }
        } | Select-Object -First 1 -ExpandProperty IPAddressToString
    }
    $ipv4 = $null
    if (-not [Net.IPAddress]::TryParse($BindAddress, [ref]$ipv4) -or
        $ipv4.AddressFamily -ne 'InterNetwork' -or $ipv4.Equals([Net.IPAddress]::Any)) {
        throw 'No LAN IPv4 address found. Run the script with -BindAddress followed by your LAN IPv4 address.'
    }
    $url = "http://${BindAddress}:${port}/"

    if ((Invoke-ProjectGit branch --show-current) -ne 'main') {
        throw 'Switch the project repository to main before running this script.'
    }
    try {
        Invoke-ProjectGit pull --ff-only origin main
        $revisions = @(Invoke-ProjectGit rev-parse HEAD FETCH_HEAD)
        if ($revisions.Count -ne 2 -or $revisions[0] -ne $revisions[1]) {
            throw 'Local main differs from the GitHub branch.'
        }
    } catch {
        Write-Warning $_.Exception.Message
        [string]$answer = Read-Host 'Sync failed. Restart using the current local files? [y/N]'
        if ($answer.Trim() -ne 'y') {
            Write-Host 'Restart skipped.'
            return
        }
    }
    if (-not (Test-Path -LiteralPath $homeFile -PathType Leaf)) { throw 'The updated homepage is missing.' }
    & $python $serverFile --help | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'The updated server failed its startup check.' }

    $listeners = @(Get-SiteListener)
    if ($listeners.Count -gt 1 -or ($listeners.Count -eq 1 -and -not (Test-RunningSite $listeners[0]))) {
        throw "Port $port is in use by a process that could not be verified as this website."
    }
    if ($listeners.Count -eq 1) {
        $oldServer = Get-Process -Id $listeners[0]
        Stop-Process -InputObject $oldServer
        if (-not $oldServer.WaitForExit(5000)) { throw 'The old server did not exit.' }
    }

    $logBase = Join-Path ([IO.Path]::GetTempPath()) ('nsca-study-2202-' + [guid]::NewGuid().ToString('N'))
    $server = Start-Process -FilePath $python -WorkingDirectory $project -WindowStyle Hidden -PassThru `
        -ArgumentList '-u', ('"{0}"' -f $serverFile), '--bind', $BindAddress, '--port', $port `
        -RedirectStandardOutput "$logBase.out.log" -RedirectStandardError "$logBase.err.log"

    $deadline = [DateTime]::UtcNow.AddSeconds(10)
    do {
        if ($server.HasExited) { break }
        if ((Get-SiteListener) -contains $server.Id) {
            & $curl --noproxy '*' --fail --silent --max-time 2 --output NUL $url
            if ($LASTEXITCODE -eq 0) {
                Write-Host "NSCA Study is running at $url (PID $($server.Id))"
                return
            }
        }
        Start-Sleep -Milliseconds 300
    } while ([DateTime]::UtcNow -lt $deadline)
    throw "The updated website did not respond at $url. See $logBase.err.log"
} finally {
    if ($locked) { $lock.ReleaseMutex() }
    $lock.Dispose()
}
