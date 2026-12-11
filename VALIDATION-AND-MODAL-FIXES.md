# StockWise UI validation and modal close update

This update adds reusable field-level validation to the existing frontend.

- Errors appear under the field that needs correction while typing, on change, and on leaving the field.
- Errors disappear as soon as the field becomes valid.
- No green "valid" text, icons, or success validation states are shown.
- Form submission is blocked when any field is invalid, and focus moves to the first invalid field.
- Native browser validation popups are disabled in favour of inline messages.
- Modal X and Cancel controls are explicit `type="button"` controls and close the modal without submitting or triggering required-field validation.
- Closing the modal clears the active edit state.

The existing server-side validations remain authoritative. Do not remove backend checks.

## Apply
1. Stop the running server with Ctrl+C.
2. Back up your current project folder.
3. Extract this ZIP to a new folder, or copy the `StockWise` folder contents over your existing project.
4. Preserve your existing `.env` and `node_modules` folders; do not overwrite `.env`.
5. Run `npm install` if needed, then `npm run dev`.
6. Hard-refresh the browser with Ctrl+F5.

This archive is based on the previously shared `StockWise-Full-Project-with-PnL.zip`. The existing P&L migration and setup instructions are retained.

## Follow-up correction included in this build
- Fixed the browser `maxLength` default (`-1`) being treated as a real limit. Fields without an explicit `maxlength` no longer show the incorrect “cannot exceed -1 characters” error.
- Modal server-side failures are shown inside the form instead of as a generic toast. Insufficient-stock errors are attached to the Quantity field.
- Modal Save is locked while a request is running to prevent duplicate submissions.
- Closing a changed modal asks before discarding; a successful save closes without a discard prompt.
- Closing a modal resets its fields and inline validation state.
