# Project rules
- Bound completion-photo authentication, uploads, and record writes with the shared request timeout helper so stalled network requests cannot leave the completion form permanently busy.
- Use the completion-photo limit helper at selection and submission, and block overlapping preparation batches so asynchronous compression cannot bypass the photo cap.
- Resolve admin dashboard destinations from the protected user_roles table, independently of profile roles, so admin landing and logo navigation agree without granting privileges from editable profile data.
- Keep post-sign-in navigation in the Auth session effect only, resolving the protected admin role before the default dashboard redirect, to avoid racing a second redirect back to the regular dashboard.