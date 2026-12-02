// a run's task can be a long multi line prompt (inbound signals are). the
// first line is the title, "key: value" lines become tags, and the rest is
// shown as plain text underneath, full width, nothing cropped.

// a short lowercase key (up to 3 words), an optional "(note)", then ": value"
const FIELD = /^([a-z_]+(?: [a-z_]+){0,2})(?:\s*\([^)]*\))?:\s+(.+)$/i;

const TAG_KEYS = new Set(["signal_id", "source", "subject", "kind", "refs", "tenant", "shipment", "file"]);

type Tag = { label: string; value: string };

function parse(task: string) {
  const lines = task.trim().split("\n");
  const head = lines[0] ?? "";
  const tags: Tag[] = [];
  const body: string[] = [];
  for (const raw of lines.slice(1)) {
    const line = raw.trim();
    const m = FIELD.exec(line);
    // only the signal header fields; a transcript line like "Dana: ..." stays in the body
    if (m && line.length < 160 && TAG_KEYS.has(m[1].trim().toLowerCase())) {
      const label = m[1].trim().replace(/_/g, " ");
      // refs hold several ids: one tag each, so they read at a glance
      if (label === "refs") {
        for (const ref of m[2].split(",")) tags.push({ label: "ref", value: ref.trim() });
      } else {
        tags.push({ label, value: m[2].trim() });
      }
    } else {
      body.push(raw);
    }
  }
  return { head, tags, body: body.join("\n").trim() };
}

export function RunTitle({ task }: { task: string }) {
  const { head, tags, body } = parse(task);
  return (
    <span className="block">
      <span className="block text-[28px] leading-[1.15]">{head}</span>
      {tags.length > 0 && (
        <span className="mt-3 flex flex-wrap gap-1.5 font-sans">
          {tags.map((t, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1.5 rounded-md border border-rule bg-white/[0.03] px-2 py-0.5 text-[12px] leading-[1.6]"
            >
              <span className="text-muted-foreground">{t.label}</span>
              <span className="font-mono text-ink-2">{t.value}</span>
            </span>
          ))}
        </span>
      )}
      {body && (
        <span className="mt-3 block whitespace-pre-line break-words font-sans text-[14px] leading-[1.6] text-ink-2">
          {body}
        </span>
      )}
    </span>
  );
}
