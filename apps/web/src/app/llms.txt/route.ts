import { getAllPosts } from '@mlbb/shared/blog'

export const dynamic = 'force-static'
export const revalidate = 3600

const BASE_URL = 'https://mlbbhub.ir'
const MAX_ARTICLE_LINKS = 8

function escapeMarkdownLabel(value: string) {
	return value.replace(/[\\[\]]/g, '\\$&').replace(/\s+/g, ' ').trim()
}

export async function GET() {
	const posts = await getAllPosts({ published: true })
	const articleLinks = posts
		.slice(0, MAX_ARTICLE_LINKS)
		.map(
			(post) =>
				`- [${escapeMarkdownLabel(post.title)}](${BASE_URL}/blog/${encodeURIComponent(post.slug)}): ${escapeMarkdownLabel(post.excerpt)}`,
		)
		.join('\n')

	const content = `# MLBB Hub

> مرجع فارسی موبایل لجندز برای بررسی هیروها، متای پچ، آمار، مقابله‌ها و آماده‌سازی پیش از بازی.

MLBB Hub یک وب‌سایت فارسی درباره Mobile Legends: Bang Bang است. زبان اصلی محتوا فارسی است و نام هیروها، اصطلاحات بازی و برخی داده‌ها ممکن است به انگلیسی نمایش داده شوند.

## راهنمای انتخاب نقطه شروع

- [صفحه اصلی](${BASE_URL}/): نمای کلی متا، آمار شاخص نرخ برد و نرخ انتخاب، آخرین راهنماها و دسترسی سریع به ابزارها.
- [وبلاگ و فهرست راهنماها](${BASE_URL}/blog): فهرست کامل مقاله‌های منتشرشده؛ برای آموزش، استراتژی رنک، بیلد و تحلیل متا.

## هیروها و تحلیل متا

- [رده‌بندی هیروها](${BASE_URL}/hero-tier): tier list از SS تا D با امتیاز، تغییر رده و فیلتر نقش، لاین و رده.
- [فهرست هیروها](${BASE_URL}/heroes): مرور و جست‌وجوی هیروها بر اساس نقش، لاین و وضعیت متا.
- [پروفایل‌های هیرو](${BASE_URL}/heroes): هر پروفایل در مسیر /heroes/{hero_name} قرار دارد و نقش، لاین، ویژگی، مهارت‌ها، آمار پایه، نرخ برد/انتخاب/بن و matchupهای کانتر، ضعف و هم‌افزایی را ارائه می‌کند.

## ابزارهای پیش از بازی

- [کانتر پیک](${BASE_URL}/counter-pick): جست‌وجو و انتخاب هیروی حریف برای دیدن کانترهای ثبت‌شده و مرتب‌شده بر اساس امتیاز matchup.
- [امبلم‌ها](${BASE_URL}/emblem): جست‌وجوی امبلم‌ها و ویژگی‌ها، مقایسه و مشاهده جزئیات امبلم انتخاب‌شده.
- [دستیار MLBB](${BASE_URL}/ai-chat): گفت‌وگوی کوتاه درباره هیرو، کانتر، بیلد، امبلم و استراتژی؛ فقط سوال‌های مرتبط با Mobile Legends.

## راهنماهای منتشرشده

- [همه مقاله‌ها](${BASE_URL}/blog): مرجع کامل و به‌روز مقاله‌ها؛ حداکثر ۸ مقاله منتشرشده تازه‌تر در ادامه فهرست شده‌اند.
${articleLinks || '- در حال حاضر مقاله منتشرشده‌ای در دسترس نیست.'}

## درباره داده‌ها و تفسیر نتایج

آمار و رده‌بندی بر پایه snapshotهای موجود از بازی هستند؛ صفحه‌ها در صورت دسترسی، برچسب پچ و زمان آخرین به‌روزرسانی را نشان می‌دهند. این داده‌ها تضمین‌شده به‌صورت لحظه‌ای نیستند و ممکن است با تغییر پچ یا تأخیر در منبع داده عوض شوند. نرخ‌ها و امتیاز matchup برای مقایسه‌اند، نه تضمین نتیجه بازی. پوشش بعضی جزئیات ممکن است ناقص باشد؛ مسیر بیلد کامل آیتم برای همه هیروها در حال حاضر ارائه نمی‌شود.

## کشف فنی

- [نقشه سایت](${BASE_URL}/sitemap.xml): مسیرهای عمومی ثابت و صفحه‌های پویای هیرو.
- [قوانین خزنده‌ها](${BASE_URL}/robots.txt): سیاست دسترسی خزنده‌ها؛ مسیرهای زیر /api/ برای خزیدن مسدود هستند.

## اختیاری

- [ایمیل تماس](mailto:ghafarweb@gmail.com): ارتباط با گردانندگان سایت.
`
	return new Response(content, {
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
		},
	})
}