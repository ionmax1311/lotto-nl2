# Команды для публикации в GitHub (soc-en2)

Выполняйте в терминале из папки проекта `luckyday-nl`.

## 1. Инициализация и первый коммит

```powershell
cd "C:\Users\Maxim\OneDrive\Рабочий стол\CURRENT_TASKS\luckyday-nl"

git init
git add .
git commit -m "Initial commit: Lucky Day loterij site"
```

## 2. Подключение репозитория и отправка

```powershell
git remote add origin https://github.com/ionmax1311/soc-en2.git
git branch -M main
git push -u origin main
```

---

## Если в репозитории уже есть файлы (например README)

Сначала подтяните историю и объедините:

```powershell
git pull origin main --allow-unrelated-histories
# Разрешите конфликты при необходимости, затем:
git add .
git commit -m "Merge with existing repo"
git push -u origin main
```

Либо заменить содержимое репозитория полностью (осторожно — удалит текущие файлы в репо):

```powershell
git push -u origin main --force
```

---

## Включение GitHub Pages

1. На GitHub: **Settings** → **Pages**
2. **Source**: Deploy from a branch
3. **Branch**: `main` → папка `/ (root)` → Save

Сайт будет доступен по адресу:  
**https://ionmax1311.github.io/soc-en2/**

После публикации в **soc-en2** обновите тег `<base href="...">` во всех HTML-файлах на:

```html
<base href="https://ionmax1311.github.io/soc-en2/" />
```
