import { useState } from "react";
import { sections } from "@/data/questionnaire";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const Index = () => {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const update = (id: string, val: string) => setAnswers((a) => ({ ...a, [id]: val }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const contactSection = sections[0];
    const contact = {
      company: answers[contactSection.questions[0].id] || "",
      contactName: answers[contactSection.questions[1].id] || "",
      contactEmail: answers[contactSection.questions[2].id] || "",
    };

    const payload = {
      ...contact,
      sections: sections.map((s) => ({
        title: s.title,
        answers: s.questions.map((q) => ({
          question: q.label,
          answer: answers[q.id] || "",
        })),
      })),
    };

    try {
      const { error } = await supabase.functions.invoke("send-briefing", { body: payload });
      if (error) throw error;
      setDone(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error(err);
      toast.error("Senden fehlgeschlagen. Bitte später erneut versuchen.");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6">
        <div className="max-w-md text-center animate-fade-in">
          <div className="text-xs tracking-[0.3em] text-muted-foreground mb-6">EGOGROUP</div>
          <h1 className="text-3xl font-light mb-4">Vielen Dank.</h1>
          <p className="text-muted-foreground leading-relaxed">
            Ihre Antworten sind bei uns eingegangen. Wir melden uns innerhalb der nächsten zwei Werktage persönlich bei Ihnen.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container max-w-2xl py-6 flex items-center justify-between">
          <div className="text-xs tracking-[0.3em]">EGOGROUP</div>
          <div className="text-xs text-muted-foreground">Strategie-Briefing</div>
        </div>
      </header>

      {/* Intro */}
      <section className="container max-w-2xl pt-20 pb-16 animate-fade-in">
        <div className="text-xs tracking-[0.3em] text-muted-foreground mb-6">BRIEFING</div>
        <h1 className="text-4xl md:text-5xl font-light leading-[1.1] tracking-tight mb-8">
          Ihre neue Unternehmenspräsenz.
        </h1>
        <div className="space-y-4 text-muted-foreground leading-relaxed">
          <p>Sehr geehrte Kundin, sehr geehrter Kunde,</p>
          <p>
            wir sind <span className="text-foreground font-medium">EGOGROUP</span> – eine Marketing-Agentur, die Unternehmen mit Marketing,
            KI-Automatisierung und Webpräsenzen unterstützt.
          </p>
          <p>
            Um Ihre neue Webseite optimal auf Ihre Bedürfnisse und Zielgruppe auszurichten, haben wir diesen
            Strategie-Fragebogen entwickelt. Je detaillierter Sie antworten, desto präziser können wir Ihr Projekt konzipieren.
          </p>
          <p className="text-sm">Die grauen Beispieltexte sind unverbindliche Vorschläge zur Orientierung.</p>
        </div>
      </section>

      {/* Form */}
      <form onSubmit={handleSubmit} className="container max-w-2xl pb-32">
        {sections.map((section, sIdx) => (
          <section key={section.id} className="py-12 border-t border-border">
            <div className="mb-10">
              <div className="text-xs tracking-[0.2em] text-muted-foreground mb-3">
                {String(sIdx + 1).padStart(2, "0")}
              </div>
              <h2 className="text-2xl font-light mb-2">{section.title}</h2>
              <p className="text-sm text-muted-foreground">{section.subtitle}</p>
            </div>

            <div className="space-y-8">
              {section.questions.map((q, qIdx) => (
                <div key={q.id}>
                  <label htmlFor={q.id} className="block text-sm font-medium mb-2">
                    <span className="text-muted-foreground mr-2">{qIdx + 1}.</span>
                    {q.label}
                  </label>
                  {q.multiline ? (
                    <textarea
                      id={q.id}
                      rows={3}
                      value={answers[q.id] || ""}
                      onChange={(e) => update(q.id, e.target.value)}
                      placeholder={q.placeholder}
                      className="w-full bg-transparent border-0 border-b border-input py-2 px-0 text-sm focus:outline-none focus:border-foreground transition-colors resize-none placeholder:text-muted-foreground/60"
                    />
                  ) : (
                    <input
                      id={q.id}
                      type={q.id === "email" ? "email" : "text"}
                      value={answers[q.id] || ""}
                      onChange={(e) => update(q.id, e.target.value)}
                      placeholder={q.placeholder}
                      className="w-full bg-transparent border-0 border-b border-input py-2 px-0 text-sm focus:outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/60"
                    />
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}

        <div className="pt-12 border-t border-border">
          <button
            type="submit"
            disabled={submitting}
            className="w-full md:w-auto px-10 py-4 bg-primary text-primary-foreground text-sm tracking-wide hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {submitting ? "Wird gesendet …" : "Briefing absenden"}
          </button>
          <p className="text-xs text-muted-foreground mt-4">
            Mit dem Absenden übermitteln Sie Ihre Antworten an EGOGROUP.
          </p>
        </div>
      </form>

      <footer className="border-t border-border">
        <div className="container max-w-2xl py-8 text-xs text-muted-foreground flex justify-between">
          <span>© EGOGROUP</span>
          <span>Marketing · KI-Automatisierung · Webpräsenz</span>
        </div>
      </footer>
    </main>
  );
};

export default Index;
