import { NextRequest, NextResponse } from 'next/server';
import { HabitsController } from '../../controllers/HabitsController';

const controller = new HabitsController();

export async function POST(request: NextRequest): Promise<NextResponse> {
  return controller.create(request);
}
