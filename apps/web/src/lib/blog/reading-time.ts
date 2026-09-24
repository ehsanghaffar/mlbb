export function calculateReadingTime(content: string): string {
  // Remove markdown syntax for accurate word count
  const plainText = content
    .replace(/#{1,6}\s+/g, "") // Remove headings
    .replace(/\*\*|__|~~|`/g, "") // Remove emphasis markers
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, "$1") // Extract link text
    .replace(/!\[([^\]]*)\]\([^\)]+\)/g, "") // Remove image syntax
    .replace(/^[-*>]\s+/gm, ""); // Remove list/quote markers

  const wordCount = plainText
    .split(/\s+/)
    .filter((word) => word.length > 0).length;

  // Assume 200 words per minute for reading
  const minutesRead = Math.ceil(wordCount / 200);

  // Format with Persian digits for RTL support
  return convertToPersianNumbers(`${minutesRead} دقیقه`);
}

function convertToPersianNumbers(text: string): string {
  const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return text.replace(/\d/g, (digit) => persianDigits[Number(digit)] ?? digit);
}
