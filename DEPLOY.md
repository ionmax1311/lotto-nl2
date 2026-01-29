# Публикация в GitHub: lotto-nl2

**Репозиторий:** https://github.com/ionmax1311/lotto-nl2  
**Сайт после публикации:** https://ionmax1311.github.io/lotto-nl2/

Выполняйте команды в терминале из папки проекта.

---

## Вариант 1: Скрипт (PowerShell)

```powershell
.\push-to-lotto-nl2.ps1
```

---

## Вариант 2: Команды вручную

### Первый раз (ещё нет Git в проекте)

```powershell
git init
git add .
git commit -m "Initial commit: Lucky Day loterij site"

git remote add origin https://github.com/ionmax1311/lotto-nl2.git
git branch -M main
git push -u origin main
```

### Если в репозитории уже есть README

Сначала объединить с существующей историей:

```powershell
git pull origin main --allow-unrelated-histories
git add .
git commit -m "Merge with repo"
git push -u origin main
```

Или полностью заменить содержимое репозитория (удалит текущие файлы в репо):

```powershell
git push -u origin main --force
```

### Обновление (репозиторий уже подключён)

```powershell
git add .
git commit -m "Update site"
git push origin main
```

---

## GitHub Pages

1. На GitHub: **Settings** → **Pages**
2. **Source:** Deploy from a branch
3. **Branch:** `main` → папка **/ (root)** → Save

Сайт будет доступен по адресу: **https://ionmax1311.github.io/lotto-nl2/**
