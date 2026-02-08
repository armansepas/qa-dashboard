import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { ulid } from 'ulid';
import * as schema from './schema';

async function main() {
  const client = createClient({ url: 'file:sqlite.db' });
  const db = drizzle(client, { schema });

  console.log('Seeding database...');

  // 1. Create a Topic
  const topicId = ulid();
  await db.insert(schema.topics).values({
    id: topicId,
    title: 'General UI/UX',
    description: 'General feedback about the application look and feel.',
    createdBy: 'System',
  });

  // 2. Create a Thread
  const threadId = ulid();
  await db.insert(schema.threads).values({
    id: threadId,
    topicId: topicId,
    title: 'Button contrast is too low',
    description: 'The primary button contrast ratio is below WCAG guidelines.',
    priority: 'medium',
    status: 'open',
    createdBy: 'QA_Lead',
  });

  // 3. Add a Comment
  await db.insert(schema.comments).values({
    id: ulid(),
    parentType: 'thread',
    parentId: threadId,
    content: 'We should check the brand color palette.',
    createdBy: 'Designer_Bee',
  });

  console.log('Seeding completed!');
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
