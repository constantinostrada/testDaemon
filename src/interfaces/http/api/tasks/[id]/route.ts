import { NextRequest, NextResponse } from 'next/server';
import { TasksController } from '../../../controllers/TasksController';

const controller = new TasksController();

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  return controller.get(params.id);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  return controller.update(params.id, request);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  return controller.delete(params.id);
}
