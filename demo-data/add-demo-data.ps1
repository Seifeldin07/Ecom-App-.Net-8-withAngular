# Adds demo categories and products to the LOCAL backend.
$ErrorActionPreference = 'Stop'
$api = 'https://localhost:44350/api'
$images = Join-Path $PSScriptRoot 'images'
$products = @(
  @{ Cat='Phones'; Name='Nova X1'; New=699; Old=849; Slug='nova-x1'; Desc='6.5 inch display, 128GB storage and a dual camera. Demo data.' }
  @{ Cat='Phones'; Name='Nova Mini'; New=449; Old=499; Slug='nova-mini'; Desc='Compact 5.8 inch phone with all day battery. Demo data.' }
  @{ Cat='Phones'; Name='Orbit Pro'; New=999; Old=1199; Slug='orbit-pro'; Desc='6.7 inch display, 256GB storage and a triple camera. Demo data.' }
  @{ Cat='Laptops'; Name='Nova Book 14'; New=899; Old=1099; Slug='nova-book-14'; Desc='14 inch laptop with 16GB RAM and 512GB SSD. Demo data.' }
  @{ Cat='Laptops'; Name='Orbit Studio 16'; New=1699; Old=1899; Slug='orbit-studio-16'; Desc='16 inch laptop for design and development with 32GB RAM. Demo data.' }
  @{ Cat='Tablets'; Name='Nova Tab 11'; New=399; Old=479; Slug='nova-tab-11'; Desc='11 inch tablet for study and video. Demo data.' }
  @{ Cat='Tablets'; Name='Orbit Slate'; New=649; Old=699; Slug='orbit-slate'; Desc='Light 12 inch tablet with pen support. Demo data.' }
  @{ Cat='Headphones'; Name='Nova Buds Max'; New=199; Old=249; Slug='nova-buds-max'; Desc='Wireless over ear headphones with noise cancelling. Demo data.' }
  @{ Cat='Headphones'; Name='Orbit Sound'; New=129; Old=159; Slug='orbit-sound'; Desc='Wireless headphones with 30 hours of battery. Demo data.' }
  @{ Cat='Watches'; Name='Nova Watch 2'; New=249; Old=299; Slug='nova-watch-2'; Desc='Smart watch with heart rate and sleep tracking. Demo data.' }
)

foreach ($c in ($products | ForEach-Object { $_.Cat } | Select-Object -Unique)) {
    $all = Invoke-RestMethod "$api/Categories/get-all"
    if (-not ($all | Where-Object { $_.name -eq $c })) {
        $body = @{ name = $c; description = "$c (demo data)" } | ConvertTo-Json
        Invoke-RestMethod "$api/Categories/Add-Category" -Method Post -ContentType 'application/json' -Body $body | Out-Null
        Write-Host "Category added: $c"
    }
}
$categories = Invoke-RestMethod "$api/Categories/get-all"

foreach ($p in $products) {
    $found = Invoke-RestMethod "$api/Product/get-all?Search=$([uri]::EscapeDataString($p.Name))&pagesize=6"
    if ($found.data | Where-Object { $_.name -eq $p.Name }) { Write-Host "Skipped (already there): $($p.Name)"; continue }
    $id = ($categories | Where-Object { $_.name -eq $p.Cat } | Select-Object -First 1).id
    $code = curl.exe -sk -o NUL -w "%{http_code}" "$api/Product/Add-product" `
        --form-string "Name=$($p.Name)" --form-string "Description=$($p.Desc)" `
        --form-string "NewPrice=$($p.New)" --form-string "OldPrice=$($p.Old)" --form-string "CategoryId=$id" `
        -F "Photo=@$images\$($p.Slug)-1.png" -F "Photo=@$images\$($p.Slug)-2.png"
    if ($code -eq '200') { Write-Host "Added: $($p.Name)" } else { Write-Host "FAILED ($code): $($p.Name)" -ForegroundColor Red }
}
Write-Host 'Done.'
