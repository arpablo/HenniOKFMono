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
import playful1 from "../../layouts/playful/layout.json";
import playful1BundleWebp from "../../layouts/playful/images/bundle.webp";
import playful1EmptyWebp from "../../layouts/playful/images/empty.webp";
import playful1FolderHeadWebp from "../../layouts/playful/images/folder-head.webp";
import playful1LibraryHeadWebp from "../../layouts/playful/images/library-head.webp";
import playful1NotFoundWebp from "../../layouts/playful/images/not-found.webp";
import playful1SearchNoneWebp from "../../layouts/playful/images/search-none.webp";
import playful1SignInWebp from "../../layouts/playful/images/sign-in.webp";
import rhino2 from "../../layouts/rhino/layout.json";
import rhino2AccessWebp from "../../layouts/rhino/images/access.webp";
import rhino2AgentsWebp from "../../layouts/rhino/images/agents.webp";
import rhino2BundleTileWebp from "../../layouts/rhino/images/bundle-tile.webp";
import rhino2BundleWebp from "../../layouts/rhino/images/bundle.webp";
import rhino2EmptyWebp from "../../layouts/rhino/images/empty.webp";
import rhino2EndWebp from "../../layouts/rhino/images/end.webp";
import rhino2ExtensionsWebp from "../../layouts/rhino/images/extensions.webp";
import rhino2FolderHeadWebp from "../../layouts/rhino/images/folder-head.webp";
import rhino2FolderTileWebp from "../../layouts/rhino/images/folder-tile.webp";
import rhino2FoldersWebp from "../../layouts/rhino/images/folders.webp";
import rhino2LibraryHeadWebp from "../../layouts/rhino/images/library-head.webp";
import rhino2LibraryWebp from "../../layouts/rhino/images/library.webp";
import rhino2MarkWebp from "../../layouts/rhino/images/mark.webp";
import rhino2NotFoundWebp from "../../layouts/rhino/images/not-found.webp";
import rhino2PluginsWebp from "../../layouts/rhino/images/plugins.webp";
import rhino2SearchNoneWebp from "../../layouts/rhino/images/search-none.webp";
import rhino2SignInWebp from "../../layouts/rhino/images/sign-in.webp";
import rhino2SourcesWebp from "../../layouts/rhino/images/sources.webp";
import rhino2StartWebp from "../../layouts/rhino/images/start.webp";
import rhino2StatusWebp from "../../layouts/rhino/images/status.webp";
import rhino2StylesWebp from "../../layouts/rhino/images/styles.webp";
import rhino2TrustWebp from "../../layouts/rhino/images/trust.webp";
import rhino2UsersWebp from "../../layouts/rhino/images/users.webp";
import rhino2VisibilityWebp from "../../layouts/rhino/images/visibility.webp";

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
  playful: {
    manifest: playful1,
    pictures: {
      "bundle.webp": playful1BundleWebp,
      "empty.webp": playful1EmptyWebp,
      "folder-head.webp": playful1FolderHeadWebp,
      "library-head.webp": playful1LibraryHeadWebp,
      "not-found.webp": playful1NotFoundWebp,
      "search-none.webp": playful1SearchNoneWebp,
      "sign-in.webp": playful1SignInWebp,
    },
  },
  rhino: {
    manifest: rhino2,
    pictures: {
      "access.webp": rhino2AccessWebp,
      "agents.webp": rhino2AgentsWebp,
      "bundle-tile.webp": rhino2BundleTileWebp,
      "bundle.webp": rhino2BundleWebp,
      "empty.webp": rhino2EmptyWebp,
      "end.webp": rhino2EndWebp,
      "extensions.webp": rhino2ExtensionsWebp,
      "folder-head.webp": rhino2FolderHeadWebp,
      "folder-tile.webp": rhino2FolderTileWebp,
      "folders.webp": rhino2FoldersWebp,
      "library-head.webp": rhino2LibraryHeadWebp,
      "library.webp": rhino2LibraryWebp,
      "mark.webp": rhino2MarkWebp,
      "not-found.webp": rhino2NotFoundWebp,
      "plugins.webp": rhino2PluginsWebp,
      "search-none.webp": rhino2SearchNoneWebp,
      "sign-in.webp": rhino2SignInWebp,
      "sources.webp": rhino2SourcesWebp,
      "start.webp": rhino2StartWebp,
      "status.webp": rhino2StatusWebp,
      "styles.webp": rhino2StylesWebp,
      "trust.webp": rhino2TrustWebp,
      "users.webp": rhino2UsersWebp,
      "visibility.webp": rhino2VisibilityWebp,
    },
  },
};
