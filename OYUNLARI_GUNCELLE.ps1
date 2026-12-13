npx wrangler deploy
git add -A
git commit -m "Site guncellendi" 2>$null
git push origin main
Write-Host "`n[TAMAM] Cloudflare ve GitHub guncellendi!" -ForegroundColor Green
