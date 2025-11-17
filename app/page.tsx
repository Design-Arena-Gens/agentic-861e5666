import Image from "next/image";
import { metadataItems, reportMetadata, sections, references } from "@/lib/content";

export default function Page() {
  return (
    <main>
      <section>
        <h1>{reportMetadata.title}</h1>
        <p>{reportMetadata.description}</p>
        <div className="button-bar">
          <a className="button-primary" href="/api/report" rel="noopener noreferrer">
            تنزيل البحث بصيغة PDF
          </a>
          <a
            className="button-secondary"
            href="https://data.imf.org/?sk=6010EEEF-7EBA-47E9-90E8-6639C8F8A1C9"
            target="_blank"
            rel="noopener noreferrer"
          >
            مصادر بيانات إضافية
          </a>
        </div>
        <div className="meta-grid">
          {metadataItems.map((item) => (
            <div key={item.label} className="meta-card">
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </div>
          ))}
        </div>
      </section>

      {sections.map((section) => (
        <section key={section.id} id={section.id}>
          <h2>{section.title}</h2>
          {section.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
          {section.image ? (
            <figure>
              <div className="figure-image-wrapper">
                <Image
                  src={section.image.src}
                  alt={section.image.alt}
                  fill
                  className="figure-image"
                  sizes="(max-width: 768px) 100vw, 800px"
                />
              </div>
              <figcaption>{section.image.caption}</figcaption>
            </figure>
          ) : null}
        </section>
      ))}

      <section>
        <h2>مراجع مختارة</h2>
        <ul>
          {references.map((reference) => (
            <li key={reference.url}>
              <a href={reference.url} target="_blank" rel="noopener noreferrer">
                {reference.label}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <footer>تم إعداد هذا البحث في {new Date().getFullYear()}.</footer>
    </main>
  );
}
