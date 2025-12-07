// app/layout.js
import "./globals.css";
import MainNavbar from "@/components/MainNavbar";

export const metadata = {
  title: "projectHup",
  description:
    "projectHup – a vibrant university platform to showcase, evaluate and connect student projects with professors and companies.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100">
        {/* الخلفية العامة */}
        <div className="pointer-events-none fixed inset-0 -z-10">
          <div className="absolute -top-32 left-0 h-64 w-64 rounded-full bg-emerald-500/25 blur-3xl animate-pulse" />
          <div className="absolute top-1/3 -right-24 h-72 w-72 rounded-full bg-sky-500/20 blur-3xl" />
          <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />
        </div>

        <div className="min-h-screen flex flex-col">
          {/* NAVBAR */}
          <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
            <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-6">
              {/* Logo */}
              <a href="/" className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-xl bg-gradient-to-br from-emerald-400 via-sky-400 to-violet-500 flex items-center justify-center text-[11px] font-extrabold text-slate-950 shadow-lg shadow-emerald-500/30">
                  pH
                </div>
                <div className="leading-tight">
                  <p className="text-sm font-semibold">
                    <span className="text-emerald-400">project</span>
                    <span className="text-sky-400">Hup</span>
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Projects · Evaluation · Hiring
                  </p>
                </div>
              </a>

              {/* اللينكات + Welcome / Login */}
              <MainNavbar />
            </div>
          </header>

          {/* محتوى الصفحات */}
          <main className="flex-1">{children}</main>

          {/* Footer */}
          <footer className="border-t border-slate-800/80 bg-slate-950/90">
            <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
              <p>© {new Date().getFullYear()} projectHup. All rights reserved.</p>
              <p>
                A platform for{" "}
                <span className="text-emerald-300">
                  students · professors · companies
                </span>
              </p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
