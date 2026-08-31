# Требования по разработке фронтенда

## Файловая структура (Feature-Sliced Design)

Проект следует методологии [Feature-Sliced Design](https://feature-sliced.design/). Код организован по слоям, каждый слой имеет свою зону ответственности.

### Слои

```
src/
├── app/            # Инициализация приложения: провайдеры, роутинг, layout, глобальные стили
├── pages/          # Композиция страниц из виджетов и фич
├── widgets/        # Самостоятельные блоки UI, составленные из фич и сущностей
├── features/       # Пользовательские сценарии (создаётся по мере необходимости)
├── entities/       # Бизнес-сущности (создаётся по мере необходимости)
└── shared/         # Переиспользуемый код без бизнес-логики
```

Слои `features/` и `entities/` создаются по мере появления соответствующей логики — не заранее.

### Правило импортов

Слой может импортировать только из слоёв ниже себя:

```
app → pages → widgets → features → entities → shared
```

Импорт «вверх» или на тот же уровень запрещён.

### Слой `app/`

Точка входа приложения: провайдеры, роутер, layout.

```
src/app/
├── App.tsx             # Корневой компонент (провайдеры, роутер)
├── router.tsx          # Конфигурация роутов
└── layouts/
    ├── AppLayout.tsx
    ├── navItems.ts
    └── components/
        ├── Sidebar/
        │   ├── index.ts
        │   ├── Sidebar.tsx
        │   └── Sidebar.stories.tsx
        └── TabBar/
            ├── index.ts
            ├── TabBar.tsx
            └── TabBar.stories.tsx
```

### Слой `pages/`

Каждая страница — слайс. Все страницы доступны без авторизации (приложение offline-first). Формы входа и регистрации — модалки, доступны только неавторизованным пользователям.

```
src/pages/
├── tasks/
│   ├── index.ts          # public API: export { TasksPage } from './TasksPage'
│   ├── TasksPage.tsx
│   ├── components/       # компоненты, специфичные только для этой страницы
│   ├── hooks/            # хуки, специфичные только для этой страницы
│   └── utils/            # утилиты, специфичные только для этой страницы
├── notes/
├── finance/
└── profile/
```

Поддиректории (`components/`, `hooks/`, `utils/`) создаются по мере необходимости — не заранее.

### Слой `widgets/`

Самостоятельные составные блоки интерфейса, которые используются на страницах. Например, виджет списка задач, виджет финансовой сводки.

```
src/widgets/
└── task-list/
    ├── index.ts
    ├── TaskList.tsx
    ├── components/
    └── hooks/
```

### Слои `features/` и `entities/`

Создаются по мере необходимости. Структура слайса аналогична:

```
src/features/<feature-name>/
├── index.ts          # public API
├── components/
├── hooks/
└── utils/
```

```
src/entities/<entity-name>/
├── index.ts          # public API
├── services/         # LocalService (IndexedDB CRUD), SyncService (push/pull с сервером)
├── store/            # Zustand-стор для реактивного состояния сущности
├── components/
├── hooks/
└── utils/
```

### Слой `shared/`

Переиспользуемый код без привязки к бизнес-логике:

```
src/shared/
├── routing/
│   ├── AppRoute.ts       # константы путей страниц
│   └── ApiRoute.ts       # константы путей API-эндпоинтов
├── components/           # переиспользуемые UI-компоненты (кнопки, инпуты и т.д.)
├── hooks/                # переиспользуемые хуки
└── utils/
    ├── cn.ts             # clsx + tailwind-merge
    ├── date/             # утилиты для работы с датами
    ├── format/           # форматирование (числа, валюта, строки)
    └── ...               # другие категории по смыслу
```

### Public API (index.ts)

Каждый слайс обязан иметь `index.ts`, который реэкспортирует публичный API. Импорт из слайса допускается только через `index.ts`:

```ts
// ✅ Правильно
import { TasksPage } from '@/pages/tasks';

// ❌ Неправильно
import { TasksPage } from '@/pages/tasks/TasksPage';
```

Исключение: `shared/` — допускается прямой импорт по пути файла, без обязательного `index.ts`.

### Соглашения по именованию

- **Слайсы** именуются в `kebab-case`: `task-list`, `finance-summary`.
- **Файлы** именуются по экспортируемой сущности: `TaskList.tsx`, `useTaskFilter.ts`, `formatCurrency.ts`.
- **1 сущность = 1 файл**: каждый компонент, хук или утилита живёт в отдельном файле.

### Структура директории компонента

Каждый компонент живёт в отдельной директории и экспортируется через `index.ts`. Все файлы, относящиеся к компоненту, располагаются рядом в той же директории:

```
components/
├── Sidebar/
│   ├── index.ts              # реэкспорт: export { Sidebar } from './Sidebar'
│   ├── Sidebar.tsx
│   ├── Sidebar.stories.tsx   # stories (при наличии)
│   ├── Sidebar.module.css    # стили (при необходимости)
│   └── utils/                # утилиты, специфичные для компонента
│       ├── formatLabel.ts
│       └── formatLabel.test.ts
└── TabBar/
    ├── index.ts
    ├── TabBar.tsx
    └── TabBar.stories.tsx
```

Правило распространяется на все компоненты проекта, включая `shared/components/ui/`.

### Экспорты и объявление компонентов

- **Только именованные экспорты** — `export default` не используется нигде в проекте.
- **Все компоненты и страницы — стрелочные функции**, типизированные как `React.FC`:
  ```tsx
  export const TasksPage: React.FC = () => {
    return <div />;
  };
  ```
- **Исключение**: компоненты, которым нужен `forwardRef` (например, UI-примитивы из shadcn/ui), используют `React.forwardRef` + `displayName`. Это допустимо, когда ref-проброс необходим для корректной работы.
- **Один `return` на компонент**: в теле компонента ровно одна точка возврата JSX. Ранние guard-returns (`if (loading) return <Loader />`) не используются — проверки условий вкладываются в основной JSX через тернарники и `&&`:

  ```tsx
  // ❌ Неправильно
  export const TaskList: React.FC<Props> = ({ tasks }) => {
    if (tasks.length === 0) return <Empty />;

    return (
      <ul>
        {tasks.map((t) => (
          <li key={t.id}>{t.title}</li>
        ))}
      </ul>
    );
  };

  // ✅ Правильно
  export const TaskList: React.FC<Props> = ({ tasks }) => {
    return (
      <>
        {tasks.length === 0 && <Empty />}
        {tasks.length > 0 && (
          <ul>
            {tasks.map((t) => (
              <li key={t.id}>{t.title}</li>
            ))}
          </ul>
        )}
      </>
    );
  };
  ```

### Декомпозиция компонентов

- **Вынос подкомпонентов**: как только в большом компоненте можно выделить самостоятельные части UI, делающие код чище и читаемее, выносим их в `components/` рядом с компонентом. Каждый вынесенный подкомпонент живёт в своей директории с `index.ts` по правилам структуры компонента.

  ```tsx
  // ❌ Неправильно — вся разметка в одном компоненте
  export const TaskList: React.FC = () => {
    return (
      <div>
        <header>
          <h1>Задачи</h1>
          <button>Фильтр</button>
        </header>
        <ul>{/* длинный список */}</ul>
        <footer>{/* пагинация */}</footer>
      </div>
    );
  };

  // ✅ Правильно — части UI вынесены в components/
  export const TaskList: React.FC = () => {
    return (
      <div>
        <TaskListHeader />
        <TaskListBody />
        <TaskListFooter />
      </div>
    );
  };
  ```

- **Вынос логики в хук**: как только логику компонента можно выделить в пользовательский хук, чтобы сделать код чище и читаемее, выносим её в `hooks/` рядом с компонентом (или в `shared/hooks/`, если хук переиспользуемый). Хук инкапсулирует состояние и обработчики, оставляя компоненту только рендер.

  ```tsx
  // ❌ Неправильно — логика и рендер смешаны
  export const TaskList: React.FC = () => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [filter, setFilter] = useState('all');
    useEffect(() => {
      fetchTasks(filter).then(setTasks);
    }, [filter]);

    return <ul>{/* ... */}</ul>;
  };

  // ✅ Правильно — логика в хуке
  export const TaskList: React.FC = () => {
    const { tasks, filter, setFilter } = useTaskList();
    return <ul>{/* ... */}</ul>;
  };
  ```

### Правило перемещения

Код начинает жизнь на уровне страницы. Как только он понадобился в другом слайсе на том же или вышестоящем уровне — перемещается в соответствующий нижний слой.

## Навигация

- Хардкодные строки роутов запрещены. Все пути определяются как константные объекты-перечисления с функциями:
  - **Страницы** — `src/shared/routing/AppRoute.ts`:
    ```ts
    export const AppRoute = {
      Tasks: () => '/tasks',
      Login: () => '/auth/login',
    } as const;
    ```
  - **API-эндпоинты** — `src/shared/routing/ApiRoute.ts` (префикс `/api` вынесен в `baseURL` axios-клиента):
    ```ts
    export const ApiRoute = {
      Login: () => '/auth/login',
      Tasks: () => '/tasks',
    } as const;
    ```
- Везде в коде используется `AppRoute.RouteName()` / `ApiRoute.RouteName()` вместо строковых литералов.

## Написание стилей

### clsx и cn

- Если набор классов содержит менее 2 групп, или ни одна группа не содержит 3+ свойств — используем обычную строку без обёртки:
  ```tsx
  <div className="flex items-center gap-2" />
  ```
- Если набор классов содержит 2 и более групп, и хотя бы одна группа содержит 3+ свойств — оборачиваем в `clsx()` и разбиваем на группы по смыслу, каждая группа на отдельной строке:
  ```tsx
  <div
    className={clsx(
      'absolute top-0 left-0 z-10',
      'flex items-center gap-2',
      'w-full px-4 py-2',
      'text-sm font-medium',
      'bg-neutral-800 text-neutral-100',
    )}
  />
  ```
- `cn()` (clsx + tailwind-merge) используем только когда компонент принимает внешние классы, которые могут переопределять внутренние:
  ```tsx
  <div className={cn('bg-neutral-800 px-4 py-2', className)} />
  ```

### Порядок групп классов

1. Позиционирование (`position`, `top/right/bottom/left`, `z-index`)
2. Дисплей и раскладка (`display`, `flex`, `grid`, `gap`, `align`, `justify`)
3. Блочная модель (`width`, `height`, `margin`, `padding`, `border`, `overflow`)
4. Визуальные свойства (`background`, `color`, `opacity`, `shadow`, `ring`)
5. Типографика (`font`, `text`, `leading`, `tracking`, `whitespace`)
6. Анимации и переходы (`transition`, `animate`, `duration`, `ease`)
7. Прочее

### Произвольные значения

Arbitrary-значения (`[1600px]`, `[24rem]`) не используются, если существует стандартный класс Tailwind или кастомный `@theme`-токен. Например, `gap-2` вместо `gap-[8px]`, `max-w-content` вместо `max-w-[1600px]`. Значения, имеющие семантический смысл (max-width контента, брейкпоинты), выносятся в `@theme` как кастомные токены. Произвольные значения допустимы только когда значение не попадает ни в стандартную шкалу, ни в кастомные токены.

### Сортировка

Используем `prettier-plugin-tailwindcss` — он автоматически сортирует классы внутри каждой строки в соответствии с порядком выше.

## Автотесты

- Тестами покрываем только чистые функции: вычисления, форматирование, преобразования данных и т.д.
- Компоненты, хуки и роутинг тестами не покрываются.
