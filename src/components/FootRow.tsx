import { site } from "@/lib/content";

export default function FootRow({ hidePyrovue = false }: { hidePyrovue?: boolean }) {
  return (
    <div className="foot__row">
      <span>© 2026 {site.name}</span>
      <div className="foot__links">
        <a href={site.linkedin} target="_blank" rel="noreferrer">
          LinkedIn
        </a>
        <a href={`mailto:${site.email}`}>Email</a>
        {!hidePyrovue && (
          <a href={site.pyrovue} target="_blank" rel="noreferrer">
            Pyrovue
          </a>
        )}
      </div>
    </div>
  );
}
