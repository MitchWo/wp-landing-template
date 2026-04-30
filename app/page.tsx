import { ClientEffects } from "@/components/ClientEffects";

// When this env var is set, the page renders without SiteHeader/SiteFooter
// (WP theme's header.php + footer.php wrap us) and the ContactForm is
// swapped for a placeholder that gets turned into a Gravity Forms shortcode
// during export. See CLAUDE.md for details.
const isExport = process.env.EXPORT_MODE === "1";

export default function Home() {
  return (
    <>
      {/* {!isExport && <SiteHeader />} */}
      <main>
        {/* ============================================================
            Add your section components here. The /build command will
            create them in components/sections/ and compose them here.

            Example:
              <Hero />
              <Features />
              <Testimonials />
              {isExport ? <ContactFormPlaceholder /> : <ContactForm />}
            ============================================================ */}

        <section className="flex items-center justify-center min-h-screen">
          <div className="text-center space-y-6">
            <h1 className="text-hero font-extrabold text-[color:var(--color-ink)]">
              Landing Page
            </h1>
            <p className="text-lead text-[color:var(--color-gray-muted)] max-w-xl mx-auto">
              Run <code className="bg-gray-100 px-2 py-1 rounded text-sm">/build</code> in
              Claude Code to start building from your Figma design.
            </p>
          </div>
        </section>

        {isExport && <ContactFormPlaceholder />}
      </main>
      {/* {!isExport && <SiteFooter />} */}
      <ClientEffects />
    </>
  );
}

/**
 * WP-export placeholder for the contact form section. Renders an empty
 * #contact anchor that the wp-export script replaces with Gravity Forms
 * shortcode + handoff instructions.
 */
function ContactFormPlaceholder() {
  return (
    <section
      id="contact"
      data-gform-placeholder
      aria-hidden="true"
      style={{ minHeight: 1 }}
    />
  );
}
