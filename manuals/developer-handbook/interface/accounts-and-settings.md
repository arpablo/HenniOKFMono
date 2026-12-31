---
type: Reference
title: Accounts and settings
description: "The components for accounts and for the admin. Signing in and up, the own account, the user management, the header menu, the forms of folders and sources, and the choice and the editor of the style variants."
tags: [components, accounts, settings, admin, reference]
generated: { by: claude-code/2.1.353, at: "2026-12-30T12:25:00Z" }
---

# Forms with server actions

Every component on this page runs in the browser. A form calls a server
action of the application in the shape of `useActionState`. The action
takes the last state and the form data and returns the next state, such
as `AccountAction`, `FolderAction` or `SourceAction`. What the forms show
comes from the server and is read anew after every action.

# Accounts

All of them come from `accounts.tsx` and take `t: Pick<OkfLabels, "accounts">`.

| Component | What it shows | Main props |
| --- | --- | --- |
| `SignInForm` | signing in with username and password, or with a passkey at the main address | `next`, `origin`, `secure`, `signUpHref`, `forgotHref` |
| `SignUpForm` | signing up with name, username, e-mail address and password | `captcha`, `signInHref` |
| `ForgotPasswordForm` | the e-mail address for a forgotten password. The answer is the same whether an account has it or not. | `captcha`, `resetPath`, `signInHref` |
| `ResetPasswordForm` | the new password from the link of the message | `token`, `signInHref` |
| `FirstAdminForm` | the first admin, with the setup token | `action`, `signInHref` |
| `SignOutButton` | signs out and reloads at `to` | `to`, `className`, `label` |
| `AccountMenu` | the account in the header, a link to sign in or the name with its links | `who`, `signInHref`, `accountHref`, `usersHref`, `stylesHref`, `statusHref`, `adminLinks`, `favorites` |
| `AccountManager` | the own account, with password, e-mail address, passkeys and signing out | `origin`, `signOutTo`, `signInAgainHref`, `email`, `locale` |
| `UserManager` | the user management of the admin, with roles, passwords, API keys of agents and the approval of new accounts | `accounts`, `self`, `actions` |

`UserManager` lists the accounts like `SourceManager` lists the sources, with
the same classes. An account takes two lines, a click opens its forms, and a
button below the list opens the form for a new account.

`UserActions` bundles the server actions of the user management,
`create`, `setRole`, `setPassword`, `ban`, `remove`, `createApiKey`,
`revokeApiKey` and `approve`.

**`CaptchaField`** (`captcha.tsx`) draws the widget of Turnstile or
hCaptcha in front of a form. It takes `widget`, `onToken` and
`resetKey`. A new `resetKey` draws a fresh check.

`authClient` (`auth-client.ts`) is the client of Better Auth that these
forms use.

# The header menu

**`HeaderMenu`** (`header-menu.tsx`) is the menu of a header. On a wide
screen its entries stand in the row of the header itself. On a narrow one
a button opens the same entries as a list below the header. Links can be
gathered in a group, which opens as a small list. The menu never
disappears completely. The server decides what the visitor may see, and
the browser marks the current page.

| Prop | What it is |
| --- | --- |
| `items` | the entries, links or groups (`MenuItem`) |
| `info` | the info sign |
| `settings` | the gear, for whoever may change the settings, or null |
| `account` | "Sign in", or the name of the account, or null where no one signs in, as in the desktop app |
| `comments` | the speech bubble of the comment mode, for whoever may comment, or null |
| `labels` | `HeaderMenuLabels` |

# Folders and sources

`folder-manager.tsx` holds the forms with which the admin keeps the
folders of a library. Each sends the id of the folder in the field `id`.

| Component | What it changes | Main props |
| --- | --- | --- |
| `LibraryTitleForm` | the title of the library in the header, on the start page and in the tab | `title`, `fallback`, `maxLength`, `action` |
| `NewFolder` | a new folder under a parent | `choice`, `action` |
| `NameForm` | the name of a folder | `id`, `name`, `action` |
| `DescriptionForm` | the description of a folder, one line | `id`, `description`, `maxLength`, `action` |
| `MoveForm` | the place of a folder | `id`, `parent`, `choice`, `action` |
| `ImageForm` | the cover image of a folder | `id`, `image`, `upload`, `remove` |
| `LayoutForm` | the layout of a folder and its bundles, with the one of a folder above named in `inherited` | `id`, `layout`, `layouts`, `inherited`, `action` |
| `BundlesForm` | the bundles of a folder | `id`, `bundles`, `action` |
| `Orphaned` | a bundle that left the library but still stands in a folder | `id`, `slug`, `action` |
| `DeleteForm` | deleting a folder after a question | `id`, `question`, `action` |

**`SourceManager`** (`source-manager.tsx`) lists the sources of a library
for the admin, two lines for each, with the number of its bundles or a
problem at the end of the first. A click opens the details with the button
to delete the source, and for a Git source and a web service the form to
change it. Two buttons below the list open the form for a new Git source or
a new web service. The hidden field `kind` tells the action
which of the two it is. A token is never
entered here, only the name of its variable. It takes `sources`,
`fileErrors`, `save` and `remove`.

# Style variants

These components choose and edit the style variants
([Style variants](style-variants.md)). They take
`t: Pick<OkfLabels, "styles">`.

| Component | Module | What it shows | Main props |
| --- | --- | --- | --- |
| `StyleChoice` | `style-choice.tsx` | the cards of the variants for the admin, who chooses one for everyone | `start`, `own`, `custom`, `shell`, `shipped`, `locale`, `customizeHref` |
| `PersonalStyleChoice` | `style-choice.tsx` | the same cards for a user with the permission `chooseStyle`, who keeps a choice in a cookie | `everyone`, `own`, `custom`, `shell`, `shipped`, `locale` |
| `StyleSample` | `style-choice.tsx` | a small piece of page in the values of a variant, through `data-style` | `card` |
| `StyleEditor` | `style-editor.tsx` | the editor of a custom variant in tabs, with a preview | `start`, `own`, `custom`, `shell`, `close`, `saved`, `locale` |
| `StyleCustomize` | `style-customize.tsx` | the editor on a page of its own | `start`, `own`, `custom`, `shell`, `shipped`, `backHref`, `locale` |
| `PlaceStyle` | `place-style.tsx` | nothing itself. While it stands on a page, the variant `id` applies, and on leaving `general` again. It is for a place with a variant of its own, such as a folder | `id`, `general`, `shipped`, `custom`, `shell` |
| `StyleDialog` | `style-dialog.tsx` | a dialog over the page on the element `dialog`, which keeps the focus inside and closes with Escape | `open`, `title`, `close`, `children` |

The variant on the page is shared through `style-state.ts`, with
`useStyle`, `showStyle`, `showDraft`, `chooseStyle` and
`choosePersonalStyle`.

# How they look

Each component is shown twice, first in the style variant OKF and then in Playground. The pictures come from the running viewer on the example library. `npm run screenshots:components --workspace=apps/bundle-viewer` takes them anew.

## `SignInForm`

![SignInForm in the style variant OKF](../images/components/sign-in-form.png)

![SignInForm in the style variant Playground](../images/components/sign-in-form-playground.png)

## `FirstAdminForm`

![FirstAdminForm in the style variant OKF](../images/components/first-admin-form.png)

![FirstAdminForm in the style variant Playground](../images/components/first-admin-form-playground.png)

## `AccountMenu`

![AccountMenu in the style variant OKF](../images/components/account-menu.png)

![AccountMenu in the style variant Playground](../images/components/account-menu-playground.png)

## `AccountManager`

![AccountManager in the style variant OKF](../images/components/account-manager.png)

![AccountManager in the style variant Playground](../images/components/account-manager-playground.png)

## `UserManager`

![UserManager in the style variant OKF](../images/components/user-manager.png)

![UserManager in the style variant Playground](../images/components/user-manager-playground.png)

## `HeaderMenu`

![HeaderMenu in the style variant OKF](../images/components/header-menu.png)

![HeaderMenu in the style variant Playground](../images/components/header-menu-playground.png)

## `LibraryTitleForm`

![LibraryTitleForm in the style variant OKF](../images/components/library-title-form.png)

![LibraryTitleForm in the style variant Playground](../images/components/library-title-form-playground.png)

## `NewFolder`

![NewFolder in the style variant OKF](../images/components/new-folder.png)

![NewFolder in the style variant Playground](../images/components/new-folder-playground.png)

## NameForm, DescriptionForm, MoveForm, ImageForm, BundlesForm and DeleteForm

![NameForm, DescriptionForm, MoveForm, ImageForm, BundlesForm and DeleteForm in the style variant OKF](../images/components/folder-forms.png)

![NameForm, DescriptionForm, MoveForm, ImageForm, BundlesForm and DeleteForm in the style variant Playground](../images/components/folder-forms-playground.png)

## `SourceManager`

![SourceManager in the style variant OKF](../images/components/source-manager.png)

![SourceManager in the style variant Playground](../images/components/source-manager-playground.png)

## `StyleChoice`

![StyleChoice in the style variant OKF](../images/components/style-choice.png)

![StyleChoice in the style variant Playground](../images/components/style-choice-playground.png)

## `PersonalStyleChoice`

![PersonalStyleChoice in the style variant OKF](../images/components/personal-style-choice.png)

![PersonalStyleChoice in the style variant Playground](../images/components/personal-style-choice-playground.png)

## `StyleSample`

![StyleSample in the style variant OKF](../images/components/style-sample.png)

![StyleSample in the style variant Playground](../images/components/style-sample-playground.png)

## `StyleEditor`

![StyleEditor in the style variant OKF](../images/components/style-editor.png)

![StyleEditor in the style variant Playground](../images/components/style-editor-playground.png)

`SignUpForm`, `ForgotPasswordForm` and `ResetPasswordForm` need signing up and e-mail delivery, which the example library leaves off. `CaptchaField` needs a captcha service. `Orphaned` needs a bundle that left the library. `StyleDialog` is not used by the OKF Viewer. `SignOutButton` stands in the account manager. These have no picture of their own.
