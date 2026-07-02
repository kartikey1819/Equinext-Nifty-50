import { LeadForm } from "@/components/LeadForm";

export const metadata = {
  title: "Contact",
  description: "Get in touch with the Equinext Strategies team.",
};

export default function ContactPage() {
  return (
    <div className="container-page py-16">
      <div className="grid gap-12 lg:grid-cols-2">
        <div>
          <span className="badge bg-brand-50 text-brand-700 ring-brand-600/20">Get in touch</span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-ink">
            Let&apos;s build your portfolio.
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-gray-600">
            Whether you&apos;re exploring your first basket or looking for a strategy tailored to
            your goals, the Equinext team is here to help. Drop us a note and we&apos;ll get back
            to you within one business day.
          </p>

          <dl className="mt-10 space-y-6">
            <ContactItem label="Email" value="equinextemployees@gmail.com" />
            <ContactItem label="Hours" value="Mon–Fri, 9:30am – 6:00pm IST" />
            <ContactItem label="Based in" value="India" />
          </dl>
        </div>

        <div className="card p-7">
          <h2 className="text-lg font-bold text-ink">Send us a message</h2>
          <p className="mt-1 text-sm text-gray-500">We typically respond within a day.</p>
          <div className="mt-6">
            <LeadForm />
          </div>
        </div>
      </div>
    </div>
  );
}

function ContactItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="stat-label">{label}</dt>
      <dd className="mt-0.5 text-base font-medium text-ink">{value}</dd>
    </div>
  );
}
