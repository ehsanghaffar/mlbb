export function FeaturedItems() {
  return (
    <section className="text-center mb-8">
      <h2 className="text-xl font-bold mb-6 text-teal glow-text-teal">محبوب‌ترین قهرمانان</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="bg-charcoal/80 backdrop-blur-sm rounded-xl p-8 hover:glow-border-teal transition-all duration-300 border border-teal/10 hover:border-teal/30 transform hover:-translate-y-1 hover:shadow-xl shadow-lg cursor-pointer"
          >
            <div className="text-silver/60 text-sm">قهرمان {item}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
