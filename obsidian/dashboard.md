# Дашборд

Нужен плагин **Dataview**. Если он не установлен, блоки ниже просто не отрисуются — это нормально.

## Курсы

```dataview
TABLE file.mtime AS "Изменён"
FROM "courses"
WHERE file.name = "README"
SORT file.path ASC
```

## Все квизы

```dataview
LIST
FROM "courses"
WHERE contains(file.path, "/quizzes/") AND file.name != "README"
SORT file.path ASC
LIMIT 30
```

## Проекты портфеля

```dataview
TABLE WITHOUT ID file.link AS "Проект", file.mtime AS "Изменён"
FROM "portfolio/projects"
SORT file.name ASC
```

## Экзамены

```dataview
TABLE WITHOUT ID file.link AS "Экзамен", file.mtime AS "Изменён"
FROM "assessments/exams"
SORT file.name ASC
```

## Незакрытые задачи

```dataview
TASK
FROM "courses" OR "portfolio" OR "capstone"
WHERE !completed
LIMIT 50
```

## Мои заметки

Создавай личные заметки в `notes/` (папку можно создать) и связывай их с уроками через `[[...]]`. Дашборд покажет их, если добавить запрос:

```dataview
LIST
FROM "notes"
SORT file.mtime DESC
```
