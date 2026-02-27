interface ContentTypeTagProps {
  type: string;
  intent: string;
}

export function ContentTypeTag({ type, intent }: ContentTypeTagProps) {
  const typeLabels: Record<string, string> = {
    tweet: '🐦 Tweet',
    short_post: '📝 Short Post',
    thread: '🧵 Thread',
    thread_starter: '🧵 Thread Starter',
    article: '📄 Article',
  };

  return (
    <div className="flex gap-2">
      <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-100 text-xs font-semibold rounded-full">
        {typeLabels[type] || type}
      </span>
      <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-100 text-xs font-semibold rounded-full">
        {intent}
      </span>
    </div>
  );
}