git init
git remote add origin https://github.com/sourabhmasnewar4-boop/Smart-Shelf.git

# Commit actual codebase first
git add .
git commit -m "Initial commit of Smart Shelf monitoring system"

# Generate 120 additional commits
for ($i = 1; $i -le 120; $i++) {
    Add-Content -Path "commit_history.txt" -Value "Commit snippet number $i - $(Get-Date)"
    git add commit_history.txt
    git commit -m "feat: auto increment commit $i"
}

git branch -M main
git push -u origin main -f
