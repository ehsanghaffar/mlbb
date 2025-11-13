export function Footer() {
  return (
    <footer className="border-t border-border/50 bg-background/50 backdrop-blur-sm py-8 mt-16">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <h3 className="font-black text-cyan-400 mb-3">درباره</h3>
            <p className="text-sm text-silver/60">راهنمای جامع و کامل برای بازی موبایل لجندز</p>
          </div>
          <div>
            <h3 className="font-black text-red-400 mb-3">لینک‌های مفید</h3>
            <ul className="space-y-2 text-sm text-silver/60">
              <li>
                <a href="#" className="hover:text-cyan-400 transition-colors">
                  رده‌بندی هیروها
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-cyan-400 transition-colors">
                  آمار و تحلیل
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-black text-yellow-400 mb-3">تماس با ما</h3>
            <p className="text-sm text-silver/60">پشتیبانی و پیشنهادات</p>
          </div>
        </div>
        <div className="border-t border-border/30 pt-6 text-center">
          <p className="text-xs text-silver/50">© {new Date().getFullYear()} MLBB Hub - تمام حقوق محفوظ است</p>
        </div>
      </div>
    </footer>
  )
}
