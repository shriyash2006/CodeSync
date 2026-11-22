# LeetCode API & Architecture Considerations

### Network Interception Strategy
LeetCode does not provide an official public webhook or submission notification API for third-party extensions. To capture submissions accurately without modifying user cookies:

1. **Primary Layer (Main-World Network Interceptor):**
   - Injected at `document_start` in the main execution world (`world: "MAIN"`).
   - Observes outgoing `POST /problems/<slug>/submit/` calls to record the exact submitted code and language.
   - Observes polling `GET /submissions/detail/<id>/check/` responses to verify the `Accepted` status (`status_code: 10`).
   - Dispatches a custom DOM event (`codesync:submission_accepted`) to the extension's isolated content script.

2. **Secondary Fallback (Authenticated GraphQL):**
   - If network interception is blocked by future LeetCode script modifications, the content script queries LeetCode's `submissionDetails` GraphQL query using ambient browser session cookies (`credentials: 'include'`).

3. **Tertiary Fallback (DOM Inspection):**
   - Problem metadata (problem number, difficulty, and title slug) can be resolved directly from the URL and page elements if GraphQL endpoints encounter schema updates.
