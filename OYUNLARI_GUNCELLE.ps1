New-Item -ItemType Directory -Force -Path ".\public\roms" | Out-Null

$aliasMap = @{
    "ffight"   = "Haggar: Son Kavga"
    "dino"     = "Cadillacs & Dinosaurs (Mustapha)"
    "captcomm" = "Captain Commando"
    "punisher" = "The Punisher"
    "knights"  = "Knights of the Round"
    "kod"      = "The King of Dragons"
    "wof"      = "Warriors of Fate"
    "goldnaxe" = "Golden Axe"
    "ddragon"  = "Double Dragon"
    "tmnt"     = "Teenage Mutant Ninja Turtles"
    "simpsons" = "The Simpsons Arcade"
    "sf2"      = "Street Fighter II"
    "sf2ce"    = "Street Fighter II: Champion Edition"
    "ssf2"     = "Super Street Fighter II"
    "mk"       = "Mortal Kombat"
    "mk2"      = "Mortal Kombat II"
    "mk3"      = "Mortal Kombat 3"
    "samsho"   = "Samurai Shodown"
    "kof97"    = "The King of Fighters 97"
    "kof98"    = "The King of Fighters 98"
    "ssriders" = "Sunset Riders"
    "mslug"    = "Metal Slug"
    "mslug2"   = "Metal Slug 2"
    "mslugx"   = "Metal Slug X"
    "mslug3"   = "Metal Slug 3"
    "shinobi"  = "Shinobi"
    "ghouls"   = "Ghouls'n Ghosts"
    "contra"   = "Contra"
    "toki"     = "Toki"
    "pang"     = "Pang (Buster Bros)"
    "spang"    = "Super Pang"
    "snowbros" = "Snow Bros"
    "bublbobl" = "Bubble Bobble"
    "pbobble"  = "Puzzle Bobble"
    "arkanoid" = "Arkanoid"
    "pacman"   = "Pac-Man"
    "galaga"   = "Galaga"
    "1942"     = "1942"
    "raiden"   = "Raiden"
    "ssideki"  = "Super Sidekicks"
    "outrun"   = "Out Run"
    "nbajam"   = "NBA Jam"
}

$extensions = @("*.zip", "*.d64", "*.t64", "*.prg", "*.crt", "*.tap", "*.nes", "*.sfc", "*.smc", "*.gen", "*.md", "*.a26")
$romFiles = Get-ChildItem -Path ".\public\roms" -Recurse -Include $extensions | Where-Object { $_.BaseName.ToLower() -ne "neogeo" }

$gameList = @()
foreach ($file in $romFiles) {
    $relPath = "/roms/" + $file.Name
    $ext = $file.Extension.ToLower()
    $rawName = $file.BaseName.ToLower()

    $core = "vice_x64sc"
    $system = "Commodore 64"
    $category = "Commodore 64"

    if ($ext -eq ".zip") {
        $core = "mame2003_plus"
        $system = "Arcade"
        $category = "Arcade"
    } elseif ($ext -eq ".nes") {
        $core = "fceumm"
        $system = "NES"
        $category = "Konsol"
    } elseif ($ext -in @(".sfc", ".smc")) {
        $core = "snes9x"
        $system = "SNES"
        $category = "Konsol"
    } elseif ($ext -in @(".gen", ".md")) {
        $core = "genesis_plus_gx"
        $system = "Sega Mega Drive"
        $category = "Konsol"
    } elseif ($ext -eq ".a26") {
        $core = "stella2014"
        $system = "Atari 2600"
        $category = "Konsol"
    }

    $displayTitle = if ($aliasMap.ContainsKey($rawName)) { $aliasMap[$rawName] } else { $file.BaseName }

    $gameList += [PSCustomObject]@{
        title    = $displayTitle
        system   = $system
        category = $category
        core     = $core
        url      = $relPath
    }
}

ConvertTo-Json -InputObject @($gameList) -Depth 3 | Set-Content -Path ".\public\games.json" -Encoding UTF8

npx wrangler deploy
git add -A
git commit -m "Kategori filtreli atari salonu guncellendi" 2>$null
git push origin main
Write-Host "`n[TAMAM] Tum oyunlar geceleriesen.com uzerinde guncellendi!" -ForegroundColor Green
