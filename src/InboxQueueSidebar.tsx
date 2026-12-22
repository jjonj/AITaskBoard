import type { Task } from "./types";

export type InboxQueueItem = { path: string; project: string; task: Task; historical?: boolean };
/** Titles are shown as plain text, so drop Markdown bold marks. */
export const plainTitle = (title: string) => title.replace(/\*\*/g, "");
// How a task's column is shown in the Inbox headers.
export const COLUMN_TONE: Record<string, string> = { blocked: "accent", done: "ok", "in-progress": "info" };
export const columnLabel = (column: string) =>
  column === "blocked" ? "Waiting" : column === "ai-ready" ? "AI Ready" : (column[0].toUpperCase() + column.slice(1)).replace(/-/g, " ");
const keyOf = (item: InboxQueueItem) => item.path + "|" + item.task.id;

type Props = {
  items: InboxQueueItem[];
  loading?: boolean;
  selectedKey: string;
  onSelect: (key: string) => void;
  allBoards: boolean;
  showResolved: boolean;
  onAllBoards: (value: boolean) => void;
  onShowResolved: (value: boolean) => void;
  thumbnails: Record<string, string>;
  modes: Record<string, string>;
  counts: Record<string, number>;
};

/** One visual/interaction contract for the compact and expanded Inbox sidebar. */
export function InboxQueueSidebar({
  items, loading, selectedKey, onSelect, allBoards, showResolved, onAllBoards,
  onShowResolved, thumbnails, modes, counts,
}: Props) {
  return <aside className="review-queue">
    <header><strong>Feedback inbox</strong><span className="o-count">{items.length}</span></header>
    <div className="review-queue-filters">
      <label>
        <input className="o-check" type="checkbox" checked={allBoards} onChange={(event) => onAllBoards(event.target.checked)} />
        All boards
      </label>
      <label>
        <input className="o-check" type="checkbox" checked={showResolved} onChange={(event) => onShowResolved(event.target.checked)} />
        Include past decisions
      </label>
    </div>
    <nav className="o-entries" aria-label="Unified human feedback queue">
      {items.map((item) => {
        const key = keyOf(item);
        const mode = modes[key] || (item.task.review_status ? "review" : "response");
        const pastAnswer = item.historical && item.task.question?.answer?.trim();
        return <button key={key} type="button" title={item.task.title}
          aria-current={key === selectedKey ? "true" : undefined}
          className={["o-entry", key === selectedKey && "is-active", item.historical && "is-done"].filter(Boolean).join(" ")}
          onClick={() => onSelect(key)}>
          {thumbnails[key] && <img src={thumbnails[key]} alt="" />}
            <small>{item.project}, {item.task.id}</small>
            <b>{plainTitle(item.task.title)}</b>
            <span>
              <em className="o-badge" data-tone={item.historical ? undefined : "accent"}>{mode[0].toUpperCase() + mode.slice(1)}</em>
              {item.task.attention.includes("priority") && <em className="o-badge" data-tone="warn">Priority</em>}
              {pastAnswer ? `Answered: ${pastAnswer}` :
                item.task.review_status === "awaiting_revision" ? "Rejected, waiting for a new version" :
                item.task.review_status === "resolved" ? "Resolved" :
                item.task.review_round ? "Round " + item.task.review_round : null}
              {(counts[key] ?? 0) > 1 && `, ${counts[key]} candidates`}
            </span>
        </button>;
      })}
    </nav>
    {!items.length && !loading && <p className="o-muted">{showResolved ? "No feedback history found." : "No pending feedback."}</p>}
  </aside>;
}
