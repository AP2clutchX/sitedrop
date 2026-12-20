import Link from "next/link";

export default function NotFound() {
  return (
    <div className="sd-wrap sd-section">
      <p className="sd-kicker">SiteDrop</p>
      <h1 className="claim-title">That page is not available</h1>
      <p className="sd-lead">The preview may have moved, or the live site has not been published yet.</p>
      <Link className="sd-btn" href="/">Back to SiteDrop</Link>
    </div>
  );
}
