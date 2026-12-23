Extend apps/review-list. An editor wants to check a page before it goes stale, not after.

- A page whose stale_after date lies within the next 30 days joins the list with the reason `due`.
- The command and the website show the date for the pages that are due or stale.
- Everything else stays as it is.

Write the tests first and show me that they fail. Then make the change. At the end tell me which files you changed and why.
Change nothing outside apps/review-list, and do not commit.
