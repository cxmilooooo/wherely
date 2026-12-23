import { doc } from '../../../../lib/db.js';
import { json } from '../../../../lib/respond.js';

export const dynamic = 'force-dynamic';
export const GET = (request) => json(request, () => doc('meta'));
