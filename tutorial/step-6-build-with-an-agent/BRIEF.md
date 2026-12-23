Build an application in apps/review-list. It shows an editor which pages of our bundles need attention.

- The bundles are those in examples/.
- A page needs attention when it is stale, a draft or deprecated.
- `node app.ts sync` reads the bundles. `node app.ts list` prints the pages with their reasons.
- A website shows the same list on its start page. A click on a title opens the page with its images and links.
- After a new sync the website shows the new state without a restart.

Write tests for all of it. At the end run the commands and the website as an editor would, and tell me what you checked.
Change nothing outside apps/review-list except package-lock.json, and do not commit.
