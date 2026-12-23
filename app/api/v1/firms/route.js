import { firms, parse } from '../../../../lib/firms.js';
import { json } from '../../../../lib/respond.js';

export const dynamic = 'force-dynamic';
export const GET = (request) => json(request, () => firms(parse(new URL(request.url).searchParams)));
