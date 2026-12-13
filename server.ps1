# Servidor de sinalização + arquivos estáticos (Windows PowerShell, sem dependências)
# Uso:  powershell -ExecutionPolicy Bypass -File server.ps1 [-Port 3000]
param([int]$Port = 3000)

$root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot 'public'))
$utf8 = New-Object System.Text.UTF8Encoding($false)
$mime = @{
  '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'
  '.css' = 'text/css; charset=utf-8'; '.svg' = 'image/svg+xml'; '.png' = 'image/png'; '.ico' = 'image/x-icon'
}
$rooms = @{}   # sala -> @{ id -> @{ Res = HttpListenerResponse; Name = string } }
$history = @{} # sala -> ArrayList de mensagens (JSON)

function J([string]$s) { ConvertTo-Json $s }

function Read-Query([string]$q) {
  $h = @{}
  foreach ($part in $q.TrimStart('?').Split('&')) {
    if (-not $part) { continue }
    $kv = $part.Split('=', 2)
    $v = if ($kv.Length -gt 1) { $kv[1] } else { '' }
    $h[[Uri]::UnescapeDataString($kv[0])] = [Uri]::UnescapeDataString($v.Replace('+', ' '))
  }
  $h
}

function Send-Raw($res, [string]$text) {
  try {
    $b = $utf8.GetBytes($text)
    $res.OutputStream.Write($b, 0, $b.Length)
    $res.OutputStream.Flush()
    $true
  } catch { $false }
}

function Send-Event($res, [string]$json) { Send-Raw $res "data: $json`n`n" }

function Remove-Peer([string]$room, [string]$id) {
  $r = $rooms[$room]
  if (-not $r -or -not $r.ContainsKey($id)) { return }
  try { $r[$id].Res.Close() } catch {}
  $r.Remove($id)
  if ($r.Count -eq 0) { $rooms.Remove($room); return }
  Send-Broadcast $room ('{"type":"leave","id":' + (J $id) + '}') $null
}

function Send-Broadcast([string]$room, [string]$json, $except) {
  $r = $rooms[$room]
  if (-not $r) { return }
  $dead = @()
  foreach ($id in @($r.Keys)) {
    if ($id -eq $except) { continue }
    if (-not (Send-Event $r[$id].Res $json)) { $dead += $id }
  }
  foreach ($d in $dead) { Remove-Peer $room $d }
}

function Send-Keepalive {
  foreach ($room in @($rooms.Keys)) {
    $r = $rooms[$room]
    if (-not $r) { continue }
    $dead = @()
    foreach ($id in @($r.Keys)) { if (-not (Send-Raw $r[$id].Res ": ping`n`n")) { $dead += $id } }
    foreach ($d in $dead) { Remove-Peer $room $d }
  }
}

function Close-Simple($res, [int]$code, [string]$text) {
  $res.StatusCode = $code
  if ($text) {
    $b = $utf8.GetBytes($text)
    $res.ContentType = 'text/plain; charset=utf-8'
    $res.OutputStream.Write($b, 0, $b.Length)
  }
  $res.Close()
}

function Invoke-Request($ctx) {
  $req = $ctx.Request; $res = $ctx.Response
  $path = $req.Url.AbsolutePath
  $q = Read-Query $req.Url.Query
  $room = [string]$q['room']; $id = [string]$q['id']
  $validRoom = $room -match '^[\w-]{1,64}$'
  $validId = $id -match '^[A-Za-z0-9]{1,32}$'

  if ($path -eq '/events') {
    if (-not ($validRoom -and $validId)) { Close-Simple $res 400 'bad request'; return }
    $name = ([string]$q['name']).Trim()
    if (-not $name) { $name = 'Convidado' }
    if ($name.Length -gt 40) { $name = $name.Substring(0, 40) }
    if (-not $rooms[$room]) { $rooms[$room] = @{} }
    $r = $rooms[$room]
    if ($r.ContainsKey($id)) { try { $r[$id].Res.Close() } catch {}; $r.Remove($id) }  # reconexão

    $res.StatusCode = 200
    $res.ContentType = 'text/event-stream; charset=utf-8'
    $res.Headers.Add('Cache-Control', 'no-cache')
    $res.SendChunked = $true

    $list = @($r.GetEnumerator() | ForEach-Object { '{"id":' + (J $_.Key) + ',"name":' + (J $_.Value.Name) + '}' }) -join ','
    if (-not (Send-Raw $res "retry: 2000`n`n")) { return }
    $hist = if ($history[$room]) { @($history[$room]) -join ',' } else { '' }
    Send-Event $res ('{"type":"welcome","peers":[' + $list + '],"history":[' + $hist + ']}') | Out-Null
    Send-Broadcast $room ('{"type":"join","id":' + (J $id) + ',"name":' + (J $name) + '}') $null
    $r[$id] = @{ Res = $res; Name = $name }
    Write-Host "[$room] + $name ($id)  -  $($r.Count) na sala"
    return
  }

  if ($path -eq '/signal' -and $req.HttpMethod -eq 'POST') {
    $from = [string]$q['from']; $to = [string]$q['to']
    $r = $rooms[$room]
    if (-not ($validRoom -and $from -and $r -and $r.ContainsKey($from))) { Close-Simple $res 403 ''; return }
    $reader = New-Object IO.StreamReader($req.InputStream, $utf8)
    $body = $reader.ReadToEnd(); $reader.Close()
    if ($body.Length -gt 200000 -or -not $body.TrimStart().StartsWith('[')) { Close-Simple $res 400 ''; return }
    $body = $body.Replace("`r", ' ').Replace("`n", ' ')
    $json = '{"type":"signal","from":' + (J $from) + ',"data":' + $body + '}'
    Close-Simple $res 204 ''
    if ($to) {
      if ($r.ContainsKey($to) -and -not (Send-Event $r[$to].Res $json)) { Remove-Peer $room $to }
    } else {
      Send-Broadcast $room $json $from
    }
    return
  }

  if ($path -eq '/chat' -and $req.HttpMethod -eq 'POST') {
    $from = [string]$q['from']
    $r = $rooms[$room]
    if (-not ($validRoom -and $from -and $r -and $r.ContainsKey($from))) { Close-Simple $res 403 ''; return }
    $reader = New-Object IO.StreamReader($req.InputStream, $utf8)
    $body = $reader.ReadToEnd(); $reader.Close()
    try { $o = $body | ConvertFrom-Json } catch { Close-Simple $res 400 ''; return }
    $text = ([string]$o.text).Trim()
    if (-not $text) { Close-Simple $res 400 ''; return }
    if ($text.Length -gt 2000) { $text = $text.Substring(0, 2000) }
    $name = ([string]$o.name).Trim()
    if (-not $name) { $name = $r[$from].Name }
    if ($name.Length -gt 40) { $name = $name.Substring(0, 40) }
    $color = if ([string]$o.color -match '^#[0-9a-fA-F]{6}$') { [string]$o.color } else { '#5b6478' }
    $ts = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
    $mid = [guid]::NewGuid().ToString('N').Substring(0, 12)
    $json = '{"type":"chat","id":' + (J $mid) + ',"from":' + (J $from) + ',"name":' + (J $name) + ',"color":' + (J $color) + ',"text":' + (J $text) + ',"ts":' + $ts + '}'
    if (-not $history[$room]) { $history[$room] = New-Object System.Collections.ArrayList }
    [void]$history[$room].Add($json)
    if ($history[$room].Count -gt 100) { $history[$room].RemoveAt(0) }
    Close-Simple $res 204 ''
    Send-Broadcast $room $json $null
    return
  }

  if ($path -eq '/leave' -and $req.HttpMethod -eq 'POST') {
    Close-Simple $res 204 ''
    if ($validRoom -and $validId) {
      $n = if ($rooms[$room] -and $rooms[$room].ContainsKey($id)) { $rooms[$room][$id].Name } else { $null }
      Remove-Peer $room $id
      if ($n) { Write-Host "[$room] - $n ($id)" }
    }
    return
  }

  # arquivos estáticos
  $rel = if ($path -eq '/') { 'index.html' } else { [Uri]::UnescapeDataString($path.TrimStart('/')) }
  $full = [IO.Path]::GetFullPath((Join-Path $root $rel))
  if (-not $full.StartsWith($root) -or -not (Test-Path $full -PathType Leaf)) { Close-Simple $res 404 'not found'; return }
  $ext = [IO.Path]::GetExtension($full).ToLower()
  $res.ContentType = if ($mime[$ext]) { $mime[$ext] } else { 'application/octet-stream' }
  $bytes = [IO.File]::ReadAllBytes($full)
  $res.OutputStream.Write($bytes, 0, $bytes.Length)
  $res.Close()
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "Chamadas rodando em http://localhost:$Port  (Ctrl+C para parar)"

try {
  while ($listener.IsListening) {
    $task = $listener.GetContextAsync()
    while (-not $task.Wait(15000)) { Send-Keepalive }
    try { Invoke-Request $task.Result } catch { Write-Host "Erro: $($_.Exception.Message)"; try { $task.Result.Response.Close() } catch {} }
  }
} finally {
  $listener.Stop()
}
