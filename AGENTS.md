# Project Agent Guide (`ecom-erp`)

## Repositories & Scope

- **Frontend (Active Workspace):** `f:\Project\REACT\ecom-erp`
  - Stack: React 19, Vite, Ant Design v6 (`antd`), Redux Toolkit, React Router v7, `oxlint`.
  - API Base URL: Configured via `VITE_API_BASE_URL` in `.env` (`http://localhost:8000/api`).
- **Backend (Companion Laravel API):** `C:\laragon\www\ecom-new`
  - Structure: Routes in `routes/`, Controllers in `app/Http/Controllers/Backend/`, FormRequests in `app/Http/Requests/Backend/`, Services in `app/Services/`, Models in `app/Models/`, Migrations in `database/migrations/`.
  - **Working Rule:** Read/inspect files in `C:\laragon\www\ecom-new` whenever verifying API contracts, payloads, routes, or validation rules. **Modify files in `C:\laragon\www\ecom-new` only when the user explicitly asks to update the backend.**

## Strict Command Restrictions (NEVER Run)

- **NEVER run `git` commands** of any kind (`git status`, `git diff`, `git add`, `git commit`, `git push`, `git pull`, `git checkout`, `git reset`, etc.).
- **NEVER run `php artisan migrate`** (including `migrate:fresh`, `migrate:refresh`, `migrate:rollback`, `migrate:reset`, `migrate:status`, etc.).
- **NEVER run database seeders** (`php artisan db:seed`, `php artisan migrate --seed`, or any seed command).
- When backend schema or seed changes are requested, create/edit the migration or seeder PHP files and verify PHP syntax with `php -l`, then inform the user so they can run migrations/seeders manually.

## Frontend Conventions

- **API Requests:** Use helpers from `src/services/request.js` (`getDatas`, `getData`, `postData`, `putData`, `patchData`, `deleteData`). For Axios `DELETE` bodies (such as bulk delete), pass `{ data: { ids: ... } }` as the second argument to `deleteData`.
- **Delete Confirmations:** Use the centralized delete alert system instead of inline `Popconfirm` or `Modal.confirm`:
  - Declarative wrapper: `<DeleteAlert>` (`src/components/common/DeleteAlert.jsx`)
  - Imperative hook: `useDeleteAlert()` (`src/hooks/useDeleteAlert.js`)
  - Theme & presets (`default`, `trash`, `permanent`, `bulk`): `src/constants/deleteAlertConfig.js`
  - Global provider: `DeleteAlertProvider` mounted in `src/App.jsx`.
- **Ant Design v6 Props:** Prefer non-deprecated AntD v6 APIs (`destroyOnHidden` instead of `destroyOnClose`, `mask={{ closable }}` instead of `maskClosable`, `styles={{ body, container }}` instead of `bodyStyle`/`content`, and `notification` `title` instead of `message`).
- **Fast Refresh (`oxlint`):** Keep `createContext` instances and non-component constants in separate `.js` files from `.jsx` provider/component files to satisfy `react/only-export-components`.

## Verification Commands

- **Frontend lint:** `npx oxlint <changed-files>` (or `npm run lint`)
- **Frontend build:** `npm run build`
- **Backend PHP syntax check:** `php -l "<path-to-php-file>"` (do **not** run `artisan migrate` or `db:seed`)
