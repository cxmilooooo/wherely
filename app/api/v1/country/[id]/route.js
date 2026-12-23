import { doc } from '../../../../../lib/db.js';
import { json } from '../../../../../lib/respond.js';

export const dynamic = 'force-dynamic';
export async function GET(request, { params }) {
  const { id } = await params;
  return json(request, () => doc(`country:${id.toUpperCase()}`));
}
