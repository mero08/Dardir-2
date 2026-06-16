# How to Edit the Project

This guide explains how to safely modify the Dardir Pharmacy VIP Platform, including where to add pages, API routes, database fields, and new features.

## 1. General editing workflow

1. Understand the existing architecture in `PROJECT_STRUCTURE.md`.
2. Identify whether the change belongs to frontend, backend, or database.
3. Make the smallest safe change that meets the requirement.
4. Run local builds and tests after editing.
5. Update documentation if feature behavior or API shape changes.

## 2. Adding a new frontend page

### Steps

1. Create a new file in `client/src/pages/`, for example `NewFeaturePage.tsx`.
2. Add the page component using React.
3. Update `client/src/App.tsx` with a new route:

```tsx
<Route
  path="/new-feature"
  element={
    <ProtectedRoute roles={["OWNER", "STAFF"]}>
      <NewFeaturePage />
    </ProtectedRoute>
  }
/>
```

4. Import the new component at the top of `App.tsx`.
5. Add navigation or UI links in `Layout.tsx` or the relevant component.
6. Run `npm run dev` in `client` and verify the page loads.

## 3. Adding a new API endpoint

### Steps

1. Identify the route group: `auth`, `products`, `orders`, or `users`.
2. Add the controller function in `server/src/controllers/`.
3. Add validation logic in `server/src/utils/validators.ts` if needed.
4. Add the route definition in `server/src/routes/<group>.ts`.
5. Protect the route with `authenticate` and `authorize` if required.
6. Update API documentation in `API_DOCUMENTATION.md`.
7. Run `npm run dev` in `server` and test the endpoint with Postman or curl.

### Example

To add `GET /api/reports`:

- create `server/src/controllers/reportController.ts`
- add `router.get("/reports", authenticate, authorize("OWNER"), getReports);`
- export the route from `server/src/routes/index` if necessary

## 4. Adding a new database field

### Steps

1. Edit `server/prisma/schema.prisma` and add the new field.
2. Run migrations:

```bash
cd server
npm run prisma:migrate
npm run prisma:generate
```

3. Update backend models and controllers to include the new field.
4. Update frontend types in `client/src/types.d.ts`.
5. Update frontend forms and UI components to display and submit the new field.
6. Run both backend and frontend builds.

## 5. Adding a new role

### Steps

1. Add the role to `server/prisma/schema.prisma` in the `Role` enum.
2. Run Prisma migration and generate.
3. Update authorization checks in `server/src/middleware/auth.ts` and route definitions.
4. Update frontend protected routes in `client/src/App.tsx` or role-specific UI logic.
5. Update user creation flows to allow the new role if appropriate.
6. Add documentation to `AUTH_SYSTEM_GUIDE.md`.

## 6. Changing the design

### Steps

1. Update Tailwind utility classes or CSS in `client/src/index.css`.
2. Use reusable components in `client/src/components/`.
3. Keep styling changes isolated to one component at a time.
4. Run `npm run dev` to preview live updates.
5. Confirm mobile and desktop layouts remain usable.

## 7. Adding a dashboard section

### Steps

1. Add a new component or page under `client/src/pages/`.
2. Add the section to the appropriate dashboard page.
3. Fetch required data from the backend API.
4. Update the admin dashboard UI and any related state.
5. Document the new section in `ADMIN_PANEL_GUIDE.md`.

## 8. Extending the cart and checkout flow

### Steps

1. Modify `client/src/context/CartContext.tsx` if the cart structure changes.
2. Update `VipPortal.tsx` to handle new checkout behavior.
3. Adjust the order payload in `server/src/controllers/orderController.ts`.
4. Add validation in `server/src/utils/validators.ts`.
5. Test the full checkout process end to end.

## 9. Adding backend services or utilities

### Steps

1. Place shared helpers in `server/src/utils/`.
2. Use clear naming and keep concerns separated.
3. Avoid business logic in route definitions.
4. Keep controllers responsible for orchestration and response formatting.

## 10. Version control and team workflow

- create feature branches for each change
- write meaningful commit messages
- review changes before merging
- update documentation with functional changes
- test in both development and production-like environments

## 11. Testing changes

### Frontend

- run `npm run dev` in `client`
- verify new pages and interactive flows

### Backend

- run `npm run dev` in `server`
- use Postman or curl to confirm endpoints
- verify database writes and role checks

### Build validation

- run `cd server && npm run build`
- run `cd client && npm run build`

## 12. Deployment guidance after edits

- rebuild the backend after code changes
- rebuild the frontend after UI changes
- redeploy both services if the API contract changes
- update environment variables only when necessary

## 13. Documentation updates

For any change, update the relevant guide:

- new API endpoint → `API_DOCUMENTATION.md`
- auth change → `AUTH_SYSTEM_GUIDE.md`
- admin behavior → `ADMIN_PANEL_GUIDE.md`
- database schema change → `DATABASE_GUIDE.md`
- setup changes → `FULL_SETUP_GUIDE.md`

## 14. Final note

Always make small, isolated edits. Keep the system architecture clear. Use the documentation as your guide to maintain a stable and scalable platform.
