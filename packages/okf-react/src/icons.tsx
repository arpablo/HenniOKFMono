/**
 * Line icons of the trust display and of the tools of a bundle (graph, tags,
 * types, findings). They are decoration next to a text that says the same, so each is
 * hidden from assistive technology. The stroke takes the colour of the text.
 */

type Props = { className?: string };

function Svg({ className, children }: Props & { children: React.ReactNode }) {
  return (
    <svg
      className={className ? `okf-icon ${className}` : "okf-icon"}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
    >
      {children}
    </svg>
  );
}

export function PersonIcon(p: Props) {
  return (
    <Svg {...p}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
    </Svg>
  );
}

export function GroupIcon(p: Props) {
  return (
    <Svg {...p}>
      <circle cx="9" cy="8" r="3.5" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5" />
      <path d="M16 14.5c3 0 6 1.5 6 4.5" />
    </Svg>
  );
}

export function GearIcon(p: Props) {
  return (
    <Svg {...p}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" />
    </Svg>
  );
}

export function ToolIcon(p: Props) {
  return (
    <Svg {...p}>
      <path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.4-.6-.6-2.4z" />
    </Svg>
  );
}

/** Human-reviewed: a check in a circle. */
export function ReviewedIcon(p: Props) {
  return (
    <Svg {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 3 3 5-6" />
    </Svg>
  );
}

/** Machine-confirmed: a check in a square, like a process. */
export function ConfirmedIcon(p: Props) {
  return (
    <Svg {...p}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="2" />
      <path d="m8 12 3 3 5-6" />
    </Svg>
  );
}

/** Unverified: an empty dashed circle. */
export function UnverifiedIcon(p: Props) {
  return (
    <Svg {...p}>
      <circle cx="12" cy="12" r="9" strokeDasharray="3 3" />
    </Svg>
  );
}

/** Due for review: a clock. */
export function ClockIcon(p: Props) {
  return (
    <Svg {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </Svg>
  );
}

/** Deprecated: an archive box. */
export function ArchiveIcon(p: Props) {
  return (
    <Svg {...p}>
      <rect x="3" y="4" width="18" height="5" rx="1" />
      <path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4" />
    </Svg>
  );
}

/** Draft or another status: a pencil. */
export function DraftIcon(p: Props) {
  return (
    <Svg {...p}>
      <path d="M4 20h4L19 9l-4-4L4 16z" />
    </Svg>
  );
}

/** A cross, for the button that closes a dialog; the button carries the name. */
/** The speech bubble of a place with comments. */
export function SpeechIcon(p: Props) {
  return (
    <Svg {...p}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </Svg>
  );
}

/** Points down: there is more to unfold. */
export function ChevronIcon(p: Props) {
  return (
    <Svg {...p}>
      <path d="m6 9 6 6 6-6" />
    </Svg>
  );
}

export function CloseIcon(p: Props) {
  return (
    <Svg {...p}>
      <path d="M6 6l12 12M18 6L6 18" />
    </Svg>
  );
}

/** Three nodes joined by edges: the graph of a bundle. */
export function GraphIcon(p: Props) {
  return (
    <Svg {...p}>
      <circle cx="6" cy="6" r="2.5" />
      <circle cx="18" cy="9" r="2.5" />
      <circle cx="9" cy="18" r="2.5" />
      <path d="M8.4 6.8 15.6 8.3M7.3 8.3l1.2 7.2M16.3 11l-5.4 5.3" />
    </Svg>
  );
}

/** A label with a hole: the tags of a bundle or a page. */
export function TagIcon(p: Props) {
  return (
    <Svg {...p}>
      <path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9z" />
      <circle cx="8" cy="8" r="1.5" />
    </Svg>
  );
}

/** Stacked squares: the types of the concepts. */
export function TypeIcon(p: Props) {
  return (
    <Svg {...p}>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </Svg>
  );
}

/** An exclamation mark in a circle: the findings of a bundle. */
export function FindingIcon(p: Props) {
  return (
    <Svg {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5M12 16.5v.01" />
    </Svg>
  );
}

/** A warning triangle: the hazards of a bundle. */
export function HazardIcon(p: Props) {
  return (
    <Svg {...p}>
      <path d="M12 3.5 21.5 20h-19zM12 10v4.5M12 17.2v.01" />
    </Svg>
  );
}

/** A plug: the plugins made from the skills of a bundle. */
export function PluginIcon(p: Props) {
  return (
    <Svg {...p}>
      <path d="M9 3v5M15 3v5M6.5 8h11v4a5.5 5.5 0 0 1-11 0zM12 17.5V21" />
    </Svg>
  );
}

/** A house: the start page of a bundle, or the bundle featured on the home page. */
export function HomeIcon(p: Props) {
  return (
    <Svg {...p}>
      <path d="M3 11l9-8 9 8" />
      <path d="M5 10v10h14V10" />
    </Svg>
  );
}

/** A folder of the library, in a path that says where a bundle stands. */
export function FolderIcon(p: Props) {
  return (
    <Svg {...p}>
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    </Svg>
  );
}

export function PaletteIcon(p: Props) {
  return (
    <Svg {...p}>
      <path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.7-1.7H16a5 5 0 0 0 5-5c0-4-4-7.2-9-7.2z" />
      <circle cx="7.5" cy="11" r="1" />
      <circle cx="10" cy="7" r="1" />
      <circle cx="15" cy="7.5" r="1" />
    </Svg>
  );
}

export function PinIcon(p: Props) {
  return (
    <Svg {...p}>
      <path d="M7 3h10M9 3v6l-4 5v1h14v-1l-4-5V3M12 15v6" />
    </Svg>
  );
}
export function LanguagesIcon(p: Props) {
  return (
    <Svg {...p}>
      <path d="M2 5h12M8 2v3M12 5c-1 6-5 10-10 12M5 8c1 3 3 5 6 7M12 21l5-12 5 12M14 17h6" />
    </Svg>
  );
}
export function BookIcon(p: Props) {
  return (
    <Svg {...p}>
      <path d="M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15" />
    </Svg>
  );
}
