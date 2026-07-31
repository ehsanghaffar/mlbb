export interface BlogPostFrontmatter {
  title: string;
  slug: string;
  excerpt: string;
  author: {
    name: string;
    role: string;
    image: string;
    bio?: string;
  };
  date: string;
  category: string;
  tags: string[];
  image: string;
  featured?: boolean;
  published: boolean;
}

export interface BlogPost extends BlogPostFrontmatter {
  content: string;
  contentHtml: string;
  readingTime: string;
}

export interface BlogPostMetadata extends BlogPostFrontmatter {
  readingTime: string;
}

export interface CategoryCount {
  name: string;
  count: number;
}

export type SearchResult = BlogPostMetadata & {
  matchedFields: string[];
};
