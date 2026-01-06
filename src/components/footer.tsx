import { Github, Linkedin, Mail } from "lucide-react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border/50 bg-background/50 backdrop-blur-sm py-8 mt-16 ">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <h3 className="font-black text-cyan-400 mb-3">درباره MLBB Hub</h3>
            <p className="text-sm text-silver/60">
              MLBB Hub یک منبع جامع برای بازیکنان Mobile Legends: Bang Bang است که اطلاعات، راهنماها و اخبار به‌روز را ارائه می‌دهد.
            </p>
          </div>
          <div>
            <h3 className="font-black text-red-400 mb-3">بخش‌ها</h3>
            <ul className="space-y-2 text-sm text-silver/60">
              <li>
                <Link href="/hero-tier" className="hover:text-cyan-400 transition-colors">
                  رده‌بندی هیروها
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-cyan-400 transition-colors">
                وبلاگ
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-black text-yellow-400 mb-3">تماس با ما</h3>
            <div className="flex gap-4">
              <a href="mailto:ghafarweb@gmail.com" className=" hover:text-yellow-400 transition-colors">
                <Mail className="inline-block me-1 mb-1" size={20} />
              </a>
              <a href="https://github.com/ehsanghaffar" className=" hover:text-yellow-400 transition-colors" target="_blank" rel="noopener noreferrer">
                <Github className="inline-block me-1 mb-1" size={20} />
              </a>
              <a href="https://www.linkedin.com/in/ehsanghaffar" target="_blank" rel="noopener noreferrer" className="flex gap-2 hover:text-yellow-400 transition-colors">
                <Linkedin className="inline-block me-1 mb-1 hover:text-yellow-400 transition-colors" size={20} />
              </a>
            </div>
          </div>
        </div>
        <div className="border-t border-border/30 pt-6 text-center">
          <p className="text-xs text-silver/50">© {new Date().getFullYear()} MLBB Hub - تمام حقوق محفوظ است</p>
        </div>
      </div>
    </footer>
  )
}
