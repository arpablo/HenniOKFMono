# Inventory: accounts, comments, MCP, plugins and Next.js

## `@okfmono/okf-accounts`

| Module | What | Exports |
| --- | --- | --- |
| `roles.ts` | roles, permissions, who is signed in, limits; pure | `ROLES`, `Role`, `DEFAULT_ROLE`, `isRole`, `Permission`, `GUEST_OPTIONS`, `GuestOption`, `isGuestOption`, `configureGuests`, `guestPermissions`, `can`, `SignedIn`, `API_KEY_PREFIX`, `API_KEY_ROLE`, `emailFor`, `USERNAME`, `LIMITS`, `isPlaceholderEmail`, `SIGN_UP_MODES`, `SignUpMode`, `isSignUpMode`, `PENDING_REASON`, `PENDING_MESSAGE`, `CAPTCHA_PROVIDERS`, `CaptchaProvider`, `CaptchaWidget`, `CAPTCHA_HEADER`, `EMAIL` |
| `http.ts` | constant-time compare, the bearer token | `secretEquals`, `bearerToken` |
| `limits.ts` | request limits per minute, running MCP requests, the answer 429 | `LIMIT_WINDOW_MS`, `LimitName`, `LIMIT_DEFAULTS`, `MCP_CONCURRENT_DEFAULT`, `LimitsConfig`, `configureLimits`, `limitOf`, `clearLimits`, `LimitResult`, `hit`, `enterMcp`, `tooManyRequests` |
| `users.ts` | Better Auth and the rules of accounts, signing up, e-mail | `SECRET_MIN_LENGTH`, `SIGN_IN_LIMIT_DEFAULT`, `SECRET_FILE`, `USERS_FILE`, `AccountsConfig`, `MailKind`, `MailMessage`, `MailValues`, `AccountMail`, `CaptchaConfig`, `signUpMode`, `selfService`, `accountEmail`, `approveAccount`, `AccountsNotConfigured`, `configureAccounts`, `clearAccountsConfig`, `trustedOrigins`, `isTrustedOrigin`, `passkeyHost`, `mainOrigin`, `auth`, `accountsDb`, `setUpUsers`, `closeUsers`, `identify`, `countAccounts`, `REJECTION_CODES`, `RejectionCode`, `AccountRejected`, `createAccount`, `createFirstAdmin`, `Account`, `listAccounts`, `countAdmins`, `AccountChange`, `protectLastAdmin`, `createApiKey`, `deleteApiKey` |

## `@okfmono/okf-comments`

| Module | What | Exports |
| --- | --- | --- |
| `model.ts` | the shape and the checks of a comment, also in the browser | `STATES`, `CommentState`, `isState`, `UNDONE`, `KINDS`, `CommentKind`, `isKind`, `COMMENT_LIMITS`, `ELEMENT`, `CommentReason`, `CommentRejected`, `HistoryEntry`, `Comment`, `CommentList`, `CommentInput`, `CommentChange`, `cleanText`, `checkInput`, `checkChange` |
| `places.ts` | the lasting identity of the place of a comment or rating, through the resolver of the application | `PlaceIdentity`, `PlaceAddress`, `PlaceResolver`, `configurePlaces`, `addressIdentity`, `isAddressIdentity`, `identityOf`, `identitiesOf`, `bundleIdentitiesOf`, `addressOf`, `placeCondition`, `visibleCondition`, `visibleRef`, `addPlaceColumns`, `adoptable` |
| `adopt.ts` | gives earlier comments and ratings their lasting identity | `adoptPlaces` |
| `comments.ts` | the storage of the comments; exports `model` again | `mayRead`, `mayComment`, `answersAll`, `moderates`, `mayAnswer`, `CommentFilter`, `listComments`, `CommentPage`, `pageOfComments`, `countOpenComments`, `CopyComments`, `commentsOnCopies`, `CommentChoices`, `commentChoices`, `getComment`, `createComment`, `changeComment`, `adoptCommentPlaces` |
| `ratings.ts` | the stars of a page and the own ratings | `STARS`, `Stars`, `FAVORITE_FROM`, `Rating`, `RatingSummary`, `PageRating`, `RatingError`, `mayRate`, `minFromAddress`, `summaryOf`, `ratingSummary`, `pageRating`, `rate`, `ownRatings`, `adoptRatingPlaces` |

## `@okfmono/okf-mcp`

| Module | What | Exports |
| --- | --- | --- |
| `server.ts` | the MCP server with tools, resource and skills; the vocabulary in the description of `search` | `OkfMcpOptions`, `MCP_LIMIT`, `VOCABULARY_LIMITS`, `SIBLINGS_LIMIT`, `FINDINGS_LIMIT`, `PAGE_URI_PREFIX`, `NO_INDEX`, `pageUri`, `ServedSkills`, `skillCatalog`, `createOkfMcpServer` |
| `handler.ts` | the fetch handler: gate, modern and 2025 transport, a server per request for its caller and the address it was reached at | `McpCaller`, `OkfMcpHandlerOptions`, `OkfMcpHandler`, `MCP_MAX_BYTES`, `createOkfMcpHandler` |
| `images.ts` | the images the text of a page shows, and one of them as content for a model | `IMAGE_BYTES`, `IMAGE_SIDE`, `SVG_BYTES`, `ShownImage`, `shownImages`, `ImageContent`, `readImage` |
| `comments.ts` | the comment tools over a store of the application | `McpCaller`, `MCP_COMMENT_STATES`, `McpComment`, `McpCommentResult`, `McpCommentStore`, `McpComments`, `MCP_COMMENT_LIMIT`, `MCP_COMMENT_TEXT`, `registerCommentTools` |
| `sections.ts` | the sections of a page as `read_page` and `comment_on_page` name them | `PageSection`, `pageSections`, `sectionNamed`, `noSection` |
| `skill-tool.ts` | the tool `read_skill`: the skills, the ways to them, and one of them | `SkillToolParts`, `SKILL_VOCABULARY`, `registerSkillTool` |
| `skills.ts` | the skill `okf-reading` | `OKF_SKILLS` |
| `agents.ts` | the text of `/agents.md`, the commands that add the server | `AgentInstructionsInput`, `keyVariable`, `claudeAdd`, `codexAdd`, `agentInstructions` |

## `@okfmono/okf-plugins`

| Module | What | Exports |
| --- | --- | --- |
| `releases.ts` | validation of candidates and preparation of both archives | `validVersion`, `reviewReleases`, `ReleaseFinding`, `ReleaseHint`, `ReleaseReview` |
| `plugins.ts` | the plugins of the bundles from the index: one per bundle with skills, one per plugin concept | `PluginPage`, `PluginReference`, `PluginSkill`, `PluginKind`, `Plugin`, `NAME_LENGTH`, `nameOfFile`, `pluginCandidates` |
| `export.ts` | the files of a plugin for Claude Code and Codex, both marketplaces, the commands and the instructions for an agent | `ExportContext`, `MarketplaceInfo`, `DESCRIPTION_LENGTH`, `pluginDescription`, `skillDescription`, `descriptionHint`, `rewriteLinks`, `retrievalNotice`, `pluginFiles`, `sha256`, `ArchiveUrl`, `claudeMarketplace`, `singlePluginMarketplace`, `assembleMarketplace`, `PluginAddresses`, `claudeCommands`, `codexCommands`, `installInstructions` |
| `zip.ts` | a zip file from texts, stored, sorted, without a clock | `ZipFiles`, `ZipRejected`, `isZipPath`, `zipFiles` |

## `@okfmono/okf-next`

| Module | What | Exports |
| --- | --- | --- |
| `paths.ts` | addresses of accounts, of the style variants, of the status, of the favorites and of the comments | `ACCOUNT_PATHS`, `STYLE_PATHS`, `STATUS_PATH`, `FAVORITES_PATH`, `COMMENTS_PATH`, `signInPath`, `safeReturn`, `withNotice`, `PLUGINS_PATH`, `PLUGIN_FILES`, `pluginArchivePath` |
| `instance.ts` | setup from the environment, once per process, with the places of comments and ratings | `identityPlaces`, `ENV`, `USERS_DIRECTORY`, `STYLES_DIRECTORY`, `InstanceOptions`, `InstanceSetup`, `mainUrl`, `extraOrigins`, `limitsFromEnv`, `setupToken`, `syncToken`, `signUpFromEnv`, `captchaFromEnv`, `configureInstance`, `setUpInstance`, `resetInstanceSetup` |
| `bundle-visibility.ts` | which bundles guests and signed-in accounts see, in `visibility.json`, and the scope of a request | `VISIBILITY_FILE`, `VISIBILITY_LEVELS`, `VisibilityLevel`, `isVisibilityLevel`, `visibilityKey`, `configureVisibility`, `readVisibility`, `setVisibility`, `holdBack`, `VisibilityRejected`, `roleSees`, `scopeOf`, `installAudience`, `establishAudience`, `asVisitor`, `asRequest`, `asLibrary`, `scopedRoute` |
| `guest-access.ts` | what guests may beyond reading, in `access.json` of the data directory | `GUEST_ACCESS_FILE`, `configureGuestAccess`, `readGuestAccess`, `GuestAccessRejected`, `setGuestAccess` |
| `personal-style.ts` | the own style variant of a visitor, from its cookie | `personalCookie`, `mayChooseStyle`, `personalStyleFor`, `personalStyleOf`, `currentPersonalStyle` |
| `mail.ts` | e-mail over SMTP from the environment, the texts from the labels | `MAIL_ENV`, `SMTP_PORT_DEFAULT`, `SmtpSettings`, `smtpFromEnv`, `MailLabels`, `composeMail`, `smtpMail` |
| `session.ts` | who calls, and the gate of a page | `currentVisitor`, `pageRequires` |
| `actions.ts` | the work of the forms | `firstAdminAction`, `createAccountAction`, `setRoleAction`, `setPasswordAction`, `banAction`, `approveAction`, `removeAccountAction`, `createApiKeyAction`, `revokeApiKeyAction`, `readNowAction`, `rateAction` |
| `auth-route.ts` | the routes of Better Auth | `authRoute` |
| `mcp-route.ts` | the route of MCP, and the comments for its tools | `McpRouteOptions`, `mcpComments`, `mcpRoute` |
| `mcp-public.ts` | MCP without a key: the setting `OKF_MCP_PUBLIC` and the address of a request | `MCP_PUBLIC_ENV`, `isMcpPublic`, `configureMcpPublic`, `mcpPublic`, `clientAddress` |
| `contract.ts` | descriptions for agents, pure | `baseAddress`, `LlmsTxtLink`, `LlmsTxtSection`, `renderLlmsTxt`, `RouteParameter`, `RouteResponse`, `RouteDefinition`, `toOpenApi`, `SECURITY_DESCRIPTION`, `pathParameter`, `ANSWERS`, `searchParameters`, `graphParameters`, `sharedRoutes` |
| `sync-route.ts` | `POST /sync`, with the state of each source | `SyncRun`, `SyncSourceResult`, `SyncSourceState`, `SyncRouteOptions`, `syncSourceState`, `syncRoute` |
| `contract-route.ts` | `/llms.txt`, `/agents.md`, `/openapi.json` | `ContractOptions`, `llmsTxt`, `contractRoutes` |
| `comments-route.ts` | the routes of the comments | `COMMENT_BODY_LIMIT`, `commentsRoute`, `commentRoute` |
| `styles-route.ts` | the routes of the style variants | `STYLE_BODY_LIMITS`, `styleScriptRoute`, `styleChoiceRoute`, `customStylesRoute`, `customStyleRoute`, `PERSONAL_STYLE_MAX_AGE`, `personalStyleRoute` |
| `plugin-release.ts` | single-plugin descriptor and Markdown | `PluginDescriptor`, `pluginId`, `parseDescriptor`, `describeRelease`, `releaseInstructions` |
| `plugins-route.ts` | the origin, the addresses and the zip answer of the plugin routes | `pluginOrigin`, `pluginAddresses`, `pluginDownload` |
| `version.ts` | the release, the commit and the time of the build | `BUILD_ENV`, `DIRTY`, `BuildInfo`, `buildInfo` |
| `status.tsx` | the rows of `/status` (server) | `instanceRows`, `buildRows` |
| `pages.tsx` | pages as server components | `param`, `accountsMetadata`, `SignInPage`, `SignUpPage`, `ForgotPasswordPage`, `ResetPasswordPage`, `AccountPage`, `UsersPage`, `StylesPage`, `CustomizeStylePage`, `HeaderAccountMenu`, `PageRating`, `PageCommentMode`, `FavoritesPage`, `COMMENTS_PER_PAGE`, `CommentsPage`, `PersonalStylePage` |
