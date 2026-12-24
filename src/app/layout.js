import "./globals.css";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import Motion from "../components/Motion";
import Editor from "../components/Editor";
import LangProvider from "../components/Lang";
import SiteProvider from "../components/Site";

export const metadata = {
  title: "ปุณณศิลป์ นามวัฒน์ — Portfolio",
  description: "พอร์ตโฟลิโอของปุณณศิลป์ นามวัฒน์ นักเรียน ม.4 สายวิทย์–เทคโนโลยี โรงเรียนสุรวิทยาคาร",
};

export default function RootLayout({ children }) {
  return (
    <html lang="th" className="dark h-full">
      <body className="bg-charcoal antialiased h-full w-full">
        <SiteProvider>
        <LangProvider>
        <div className="flex flex-col min-h-screen pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-0">
          <Nav />
          <div className="relative flex-1">{children}</div>
          <Footer />
          <Motion />
          <Editor />
        </div>
        </LangProvider>
        </SiteProvider>
      </body>
    </html>
  );
}
