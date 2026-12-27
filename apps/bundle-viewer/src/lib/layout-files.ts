// Written by `npm run layouts` from the folders under `layouts/`. Do not edit.
import type { StaticImageData } from "next/image";
import okf0 from "../../layouts/okf/layout.json";
import okf0AgentsWebp from "../../layouts/okf/images/agents.webp";
import okf0BundleWebp from "../../layouts/okf/images/bundle.webp";
import okf0EndWebp from "../../layouts/okf/images/end.webp";
import okf0FolderWebp from "../../layouts/okf/images/folder.webp";
import okf0FoldersWebp from "../../layouts/okf/images/folders.webp";
import okf0LibraryHeadWebp from "../../layouts/okf/images/library-head.webp";
import okf0MarkSvg from "../../layouts/okf/images/mark.svg";
import okf0PluginsWebp from "../../layouts/okf/images/plugins.webp";
import okf0ReadWebp from "../../layouts/okf/images/read.webp";
import okf0SignInWebp from "../../layouts/okf/images/sign-in.webp";
import okf0SourcesWebp from "../../layouts/okf/images/sources.webp";
import okf0StatusWebp from "../../layouts/okf/images/status.webp";
import okf0StylesWebp from "../../layouts/okf/images/styles.webp";
import okf0TrustWebp from "../../layouts/okf/images/trust.webp";
import okf0UsersWebp from "../../layouts/okf/images/users.webp";
import okf0VisibilityWebp from "../../layouts/okf/images/visibility.webp";
import cortex1 from "../../layouts/cortex/layout.json";
import cortex1AccessWebp from "../../layouts/cortex/images/access.webp";
import cortex1AgentsWebp from "../../layouts/cortex/images/agents.webp";
import cortex1BundleEmptyWebp from "../../layouts/cortex/images/bundle-empty.webp";
import cortex1BundleWebp from "../../layouts/cortex/images/bundle.webp";
import cortex1EmptyWebp from "../../layouts/cortex/images/empty.webp";
import cortex1EndWebp from "../../layouts/cortex/images/end.webp";
import cortex1ExtensionsWebp from "../../layouts/cortex/images/extensions.webp";
import cortex1FindWebp from "../../layouts/cortex/images/find.webp";
import cortex1FolderHeadWebp from "../../layouts/cortex/images/folder-head.webp";
import cortex1FolderWebp from "../../layouts/cortex/images/folder.webp";
import cortex1FoldersWebp from "../../layouts/cortex/images/folders.webp";
import cortex1LibraryHeadWebp from "../../layouts/cortex/images/library-head.webp";
import cortex1MarkWebp from "../../layouts/cortex/images/mark.webp";
import cortex1NotFoundWebp from "../../layouts/cortex/images/not-found.webp";
import cortex1PluginsWebp from "../../layouts/cortex/images/plugins.webp";
import cortex1ReadWebp from "../../layouts/cortex/images/read.webp";
import cortex1SearchNoneWebp from "../../layouts/cortex/images/search-none.webp";
import cortex1SignInWebp from "../../layouts/cortex/images/sign-in.webp";
import cortex1SourcesWebp from "../../layouts/cortex/images/sources.webp";
import cortex1StartWebp from "../../layouts/cortex/images/start.webp";
import cortex1StatusWebp from "../../layouts/cortex/images/status.webp";
import cortex1StylesWebp from "../../layouts/cortex/images/styles.webp";
import cortex1TrustWebp from "../../layouts/cortex/images/trust.webp";
import cortex1UsersWebp from "../../layouts/cortex/images/users.webp";
import cortex1VisibilityWebp from "../../layouts/cortex/images/visibility.webp";
import playful2 from "../../layouts/playful/layout.json";
import playful2BundleWebp from "../../layouts/playful/images/bundle.webp";
import playful2EmptyWebp from "../../layouts/playful/images/empty.webp";
import playful2FolderHeadWebp from "../../layouts/playful/images/folder-head.webp";
import playful2LibraryHeadWebp from "../../layouts/playful/images/library-head.webp";
import playful2NotFoundWebp from "../../layouts/playful/images/not-found.webp";
import playful2SearchNoneWebp from "../../layouts/playful/images/search-none.webp";
import playful2SignInWebp from "../../layouts/playful/images/sign-in.webp";
import rhino3 from "../../layouts/rhino/layout.json";
import rhino3AccessWebp from "../../layouts/rhino/images/access.webp";
import rhino3AgentsWebp from "../../layouts/rhino/images/agents.webp";
import rhino3BundleTileWebp from "../../layouts/rhino/images/bundle-tile.webp";
import rhino3BundleWebp from "../../layouts/rhino/images/bundle.webp";
import rhino3EmptyWebp from "../../layouts/rhino/images/empty.webp";
import rhino3EndWebp from "../../layouts/rhino/images/end.webp";
import rhino3ExtensionsWebp from "../../layouts/rhino/images/extensions.webp";
import rhino3FolderHeadWebp from "../../layouts/rhino/images/folder-head.webp";
import rhino3FolderTileWebp from "../../layouts/rhino/images/folder-tile.webp";
import rhino3FoldersWebp from "../../layouts/rhino/images/folders.webp";
import rhino3LibraryHeadWebp from "../../layouts/rhino/images/library-head.webp";
import rhino3LibraryWebp from "../../layouts/rhino/images/library.webp";
import rhino3MarkWebp from "../../layouts/rhino/images/mark.webp";
import rhino3NotFoundWebp from "../../layouts/rhino/images/not-found.webp";
import rhino3PluginsWebp from "../../layouts/rhino/images/plugins.webp";
import rhino3SearchNoneWebp from "../../layouts/rhino/images/search-none.webp";
import rhino3SignInWebp from "../../layouts/rhino/images/sign-in.webp";
import rhino3SourcesWebp from "../../layouts/rhino/images/sources.webp";
import rhino3StartWebp from "../../layouts/rhino/images/start.webp";
import rhino3StatusWebp from "../../layouts/rhino/images/status.webp";
import rhino3StylesWebp from "../../layouts/rhino/images/styles.webp";
import rhino3TrustWebp from "../../layouts/rhino/images/trust.webp";
import rhino3UsersWebp from "../../layouts/rhino/images/users.webp";
import rhino3VisibilityWebp from "../../layouts/rhino/images/visibility.webp";

/** Every layout by its identifier: its manifest and its pictures by the names of their files. */
export const LAYOUT_FILES: Record<
  string,
  { manifest: unknown; pictures: Record<string, StaticImageData> }
> = {
  okf: {
    manifest: okf0,
    pictures: {
      "agents.webp": okf0AgentsWebp,
      "bundle.webp": okf0BundleWebp,
      "end.webp": okf0EndWebp,
      "folder.webp": okf0FolderWebp,
      "folders.webp": okf0FoldersWebp,
      "library-head.webp": okf0LibraryHeadWebp,
      "mark.svg": okf0MarkSvg,
      "plugins.webp": okf0PluginsWebp,
      "read.webp": okf0ReadWebp,
      "sign-in.webp": okf0SignInWebp,
      "sources.webp": okf0SourcesWebp,
      "status.webp": okf0StatusWebp,
      "styles.webp": okf0StylesWebp,
      "trust.webp": okf0TrustWebp,
      "users.webp": okf0UsersWebp,
      "visibility.webp": okf0VisibilityWebp,
    },
  },
  cortex: {
    manifest: cortex1,
    pictures: {
      "access.webp": cortex1AccessWebp,
      "agents.webp": cortex1AgentsWebp,
      "bundle-empty.webp": cortex1BundleEmptyWebp,
      "bundle.webp": cortex1BundleWebp,
      "empty.webp": cortex1EmptyWebp,
      "end.webp": cortex1EndWebp,
      "extensions.webp": cortex1ExtensionsWebp,
      "find.webp": cortex1FindWebp,
      "folder-head.webp": cortex1FolderHeadWebp,
      "folder.webp": cortex1FolderWebp,
      "folders.webp": cortex1FoldersWebp,
      "library-head.webp": cortex1LibraryHeadWebp,
      "mark.webp": cortex1MarkWebp,
      "not-found.webp": cortex1NotFoundWebp,
      "plugins.webp": cortex1PluginsWebp,
      "read.webp": cortex1ReadWebp,
      "search-none.webp": cortex1SearchNoneWebp,
      "sign-in.webp": cortex1SignInWebp,
      "sources.webp": cortex1SourcesWebp,
      "start.webp": cortex1StartWebp,
      "status.webp": cortex1StatusWebp,
      "styles.webp": cortex1StylesWebp,
      "trust.webp": cortex1TrustWebp,
      "users.webp": cortex1UsersWebp,
      "visibility.webp": cortex1VisibilityWebp,
    },
  },
  playful: {
    manifest: playful2,
    pictures: {
      "bundle.webp": playful2BundleWebp,
      "empty.webp": playful2EmptyWebp,
      "folder-head.webp": playful2FolderHeadWebp,
      "library-head.webp": playful2LibraryHeadWebp,
      "not-found.webp": playful2NotFoundWebp,
      "search-none.webp": playful2SearchNoneWebp,
      "sign-in.webp": playful2SignInWebp,
    },
  },
  rhino: {
    manifest: rhino3,
    pictures: {
      "access.webp": rhino3AccessWebp,
      "agents.webp": rhino3AgentsWebp,
      "bundle-tile.webp": rhino3BundleTileWebp,
      "bundle.webp": rhino3BundleWebp,
      "empty.webp": rhino3EmptyWebp,
      "end.webp": rhino3EndWebp,
      "extensions.webp": rhino3ExtensionsWebp,
      "folder-head.webp": rhino3FolderHeadWebp,
      "folder-tile.webp": rhino3FolderTileWebp,
      "folders.webp": rhino3FoldersWebp,
      "library-head.webp": rhino3LibraryHeadWebp,
      "library.webp": rhino3LibraryWebp,
      "mark.webp": rhino3MarkWebp,
      "not-found.webp": rhino3NotFoundWebp,
      "plugins.webp": rhino3PluginsWebp,
      "search-none.webp": rhino3SearchNoneWebp,
      "sign-in.webp": rhino3SignInWebp,
      "sources.webp": rhino3SourcesWebp,
      "start.webp": rhino3StartWebp,
      "status.webp": rhino3StatusWebp,
      "styles.webp": rhino3StylesWebp,
      "trust.webp": rhino3TrustWebp,
      "users.webp": rhino3UsersWebp,
      "visibility.webp": rhino3VisibilityWebp,
    },
  },
};
