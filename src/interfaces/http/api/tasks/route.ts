import { NextRequest, NextResponse } from 'next/server';
import { TasksController } from '../../controllers/TasksController';

const controller = new TasksController();

export async function GET(): Promise<NextResponse> {
  return controller.list();
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  return controller.create(request);
}
