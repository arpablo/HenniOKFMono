/**
 * The schema of the index `index/index.sqlite`.
 * It is never updated in place but built anew at every sync and swapped by
 * renaming. Therefore no WAL: `-wal` and `-shm` would stay behind a rename.
 * For the same reason there are no migrations; when the schema changes, the
 * version rises and the next sync rebuilds the index.
 *
 * JSON columns hold the normalized values of `@okfmono/okf/metadata`. The trust
 * tier and the staleness are not stored: they are computed when a page is
 * shown (`@okfmono/okf/trust`).
 */

export const SCHEMA_VERSION = 7;

export const SCHEMA = `
  CREATE TABLE meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  -- One row per bundle. The slug is the address; directory is the name in
  -- its source (for a Git source '<source id>/<name>'), under which findings
  -- name it. source is '' for the directory source, else the id of the Git
  -- source; location is the path below the directory source or below
  -- sources/<id>/; commit_id the fetched commit of a Git source.
  CREATE TABLE bundle (
    slug TEXT PRIMARY KEY,
    directory TEXT NOT NULL UNIQUE,
    source TEXT NOT NULL,
    location TEXT NOT NULL,
    commit_id TEXT,
    position INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    okf_version TEXT,
    okf_version_known INTEGER NOT NULL,
    legacy INTEGER NOT NULL,
    license_raw TEXT,
    license TEXT,
    cover TEXT,
    has_root_index INTEGER NOT NULL,
    start_page TEXT,
    concepts INTEGER NOT NULL,
    other_pages INTEGER NOT NULL,
    uses_trust INTEGER NOT NULL,
    fingerprint TEXT,
    front_matter TEXT,
    errors INTEGER NOT NULL,
    warnings INTEGER NOT NULL,
    infos INTEGER NOT NULL,
    conformance_errors INTEGER NOT NULL,
    state TEXT NOT NULL
  );

  -- Every Markdown file that was read, of every kind. route is the path in
  -- the address /read/<bundle>/<route>.
  CREATE TABLE page (
    bundle TEXT NOT NULL,
    page_id TEXT NOT NULL,
    file TEXT NOT NULL,
    route TEXT NOT NULL,
    kind TEXT NOT NULL,
    title TEXT NOT NULL,
    type TEXT,
    description TEXT,
    resource TEXT,
    tags TEXT NOT NULL,
    last_changed TEXT,
    last_changed_raw TEXT,
    last_changed_from TEXT,
    generated_by TEXT,
    generated_at TEXT,
    generated TEXT,
    verified TEXT NOT NULL,
    status_raw TEXT,
    status_effective TEXT,
    superseded_raw TEXT,
    superseded_page TEXT,
    superseded TEXT,
    stale_after_raw TEXT,
    stale_after TEXT,
    sources TEXT NOT NULL,
    usage_window TEXT,
    contract TEXT,
    citations TEXT NOT NULL,
    extension_keys TEXT NOT NULL,
    has_extensions INTEGER NOT NULL,
    front_matter TEXT,
    fingerprint TEXT NOT NULL,
    size INTEGER NOT NULL,
    body_line INTEGER NOT NULL,
    PRIMARY KEY (bundle, page_id),
    UNIQUE (bundle, route)
  );
  CREATE INDEX page_kind ON page (bundle, kind);

  -- The bundle graph: links between concepts and path fields that
  -- resolve to a concept. kind is 'link' or the name of the path field.
  CREATE TABLE edge (
    bundle TEXT NOT NULL,
    from_page TEXT NOT NULL,
    to_page TEXT NOT NULL,
    kind TEXT NOT NULL
  );
  CREATE INDEX edge_from ON edge (bundle, from_page);
  CREATE INDEX edge_to ON edge (bundle, to_page);

  -- Every link between two pages of a bundle, not only concepts, once per
  -- pair: the links of the graph view.
  CREATE TABLE page_link (
    bundle TEXT NOT NULL,
    from_page TEXT NOT NULL,
    to_page TEXT NOT NULL,
    PRIMARY KEY (bundle, from_page, to_page)
  );

  -- The outline. page_id is NULL for a directory without index.md.
  CREATE TABLE node (
    bundle TEXT NOT NULL,
    id TEXT NOT NULL,
    position INTEGER NOT NULL,
    parent TEXT,
    depth INTEGER NOT NULL,
    title TEXT NOT NULL,
    page_id TEXT,
    PRIMARY KEY (bundle, id)
  );
  CREATE INDEX node_order ON node (bundle, position);

  -- Every asset. type is NULL for a file the media route does not serve.
  CREATE TABLE media (
    bundle TEXT NOT NULL,
    path TEXT NOT NULL,
    type TEXT,
    size INTEGER NOT NULL,
    width INTEGER,
    height INTEGER,
    version TEXT NOT NULL,
    PRIMARY KEY (bundle, path)
  );

  -- The links okf-bundle:<bundle>/<path>.
  -- target_route is the route the link names; for a link whose page is gone
  -- (resolved 0) target_page holds each pageId the page can have had, so that
  -- a removed page of a source still makes the linking page affected.
  CREATE TABLE bundle_link (
    bundle TEXT NOT NULL,
    page_id TEXT NOT NULL,
    target_bundle TEXT NOT NULL,
    target_page TEXT NOT NULL,
    target_route TEXT NOT NULL,
    resolved INTEGER NOT NULL,
    PRIMARY KEY (bundle, page_id, target_bundle, target_page)
  );
  CREATE INDEX bundle_link_target ON bundle_link (target_bundle, target_page);

  -- bundle is NULL for a finding about a source or sources.json; scope then
  -- names it.
  CREATE TABLE finding (
    bundle TEXT,
    scope TEXT NOT NULL,
    file TEXT,
    line INTEGER,
    code TEXT NOT NULL,
    severity TEXT NOT NULL,
    text TEXT NOT NULL
  );
  CREATE INDEX finding_bundle ON finding (bundle);

  -- One search document per page.
  -- location holds the names of the outline nodes from the root to the page,
  -- tags the tags of the front matter, both separated by char(1).
  CREATE VIRTUAL TABLE search USING fts5(
    bundle UNINDEXED,
    page_id UNINDEXED,
    title,
    location,
    tags,
    text,
    tokenize = 'unicode61 remove_diacritics 2'
  );
`;

/** Separates the names of the outline and the tags in a search document. */
export const SEARCH_SEPARATOR = "\u0001";
