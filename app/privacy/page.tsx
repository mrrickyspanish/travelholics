import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Breadcrumb } from "@/components/breadcrumb";

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-[#FAF9F6] pt-32 pb-20">
        <section className="mx-auto max-w-3xl px-6">
          <Breadcrumb crumbs={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]} />
          <h1 className="mt-4 text-4xl font-extrabold text-[#1e3a8a] mb-6">Privacy Policy</h1>
          <p className="text-lg text-slate-700 leading-relaxed mb-4">
            Travelholics collects contact information you submit through forms so we can respond to your
            inquiry and provide travel planning support.
          </p>
          <p className="text-lg text-slate-700 leading-relaxed mb-4">
            We do not sell your personal information. Form submissions may be processed by trusted providers
            like Supabase (data storage) and Resend (email delivery).
          </p>
          <h2 className="mt-8 mb-3 text-2xl font-extrabold text-[#1e3a8a]">Analytics</h2>
          <p className="text-lg text-slate-700 leading-relaxed mb-4">
            We use Google Analytics to see how visitors use this site, like which pages get read and which buttons
            get tapped. It sets cookies and receives your device&apos;s IP address, which Google uses to estimate a
            general location. We never send Google your name, your email or anything you type into a form. To opt
            out, use Google&apos;s free browser add-on at{" "}
            <a
              href="https://tools.google.com/dlpage/gaoptout"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#1e3a8a] underline underline-offset-4"
            >
              tools.google.com/dlpage/gaoptout
            </a>
            .
          </p>
          <p className="text-lg text-slate-700 leading-relaxed">
            If you want your information updated or removed, contact us at yo@travelholics.com.
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
